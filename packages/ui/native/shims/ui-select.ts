import {
  ApplicationRef,
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  InjectionToken,
  Injector,
  input,
  output,
  signal,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { type View, ViewBase } from '@nativescript/core';
import { type NativeMenuOption, NativeScriptMenuHost } from '../ui/menu-host';
import { textOf } from '../ui/overlay-host';

interface SelectCollector {
  pendingSeparator: boolean;
  pendingGroupLabel: string | undefined;
  readonly entries: { readonly get: () => { value: unknown; label: string; option: NativeMenuOption } }[];
}

const NATIVE_SELECT_COLLECTOR = new InjectionToken<SelectCollector>('NATIVE_SELECT_COLLECTOR');

interface NativeSelectOwner {
  readonly isOpen: () => boolean;
  readonly currentValue: () => unknown;
  readonly displayText: () => string;
  readonly placeholderText: () => string;
  setAnchor(anchor: ElementRef<unknown>): void;
  openSelect(): void;
  closeSelect(): void;
  choose(value: unknown, label: string): void;
  isSelected(value: unknown): boolean;
  registerContent(
    template: TemplateRef<unknown>,
    vcr: ViewContainerRef,
    opts: { side?: 'top' | 'bottom' | 'left' | 'right'; align?: 'start' | 'center' | 'end' },
  ): void;
}

const NATIVE_SELECT_OWNER = new InjectionToken<NativeSelectOwner>('NATIVE_SELECT_OWNER');

export function createSelectController() {
  let owner: NativeSelectOwner | null = null;
  return {
    _attach(next: NativeSelectOwner | null) {
      owner = next;
    },
    open() {
      owner?.openSelect();
    },
    close() {
      owner?.closeSelect();
    },
    isOpen: () => owner?.isOpen() ?? false,
  };
}

@Directive({
  selector: '[uiSelect]',
  exportAs: 'uiSelect',
  providers: [{ provide: NATIVE_SELECT_OWNER, useExisting: Select }],
})
export class Select implements NativeSelectOwner {
  private readonly host = inject(NativeScriptMenuHost);
  private readonly appRef = inject(ApplicationRef);

  readonly debug = input(false, { transform: booleanAttribute });
  readonly value = input<unknown>(undefined);
  readonly defaultValue = input<unknown>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly open = input<boolean | undefined, unknown>(undefined, {
    transform: (v) => (v === undefined ? undefined : booleanAttribute(v)),
  });
  readonly defaultOpen = input(false, { transform: booleanAttribute });
  readonly controller = input<ReturnType<typeof createSelectController> | undefined>(undefined);
  readonly container = input<unknown>(undefined);

  readonly valueChange = output<unknown>();
  readonly openChange = output<boolean>();
  readonly beforeOpenChange = output<unknown>();
  readonly openChangeComplete = output<boolean>();

  private readonly _internalValue = signal<unknown>(undefined);
  private readonly _labels = signal<Record<string, string>>({});
  private readonly _open = signal(false);
  private _anchor: ElementRef<unknown> | null = null;
  private _content: {
    template: TemplateRef<unknown>;
    vcr: ViewContainerRef;
    side?: 'top' | 'bottom' | 'left' | 'right';
    align?: 'start' | 'center' | 'end';
  } | null = null;

  readonly isOpen = computed(() => this.open() ?? this._open());
  readonly currentValue = computed(() => (this.value() !== undefined ? this.value() : this._internalValue()));
  readonly placeholderText = computed(() => this.placeholder() ?? '');
  readonly displayText = computed(() => {
    const val = this.currentValue();
    const map = this._labels();
    if (Array.isArray(val)) {
      return val.map((v) => map[String(v)] ?? String(v)).join(', ');
    }
    if (val === undefined || val === null || val === '') return '';
    return map[String(val)] ?? String(val);
  });
  readonly state = computed(() => ({
    open: this.isOpen(),
    value: this.currentValue(),
    placeholder: this.placeholderText(),
    label: this.displayText(),
  }));

  constructor() {
    let initialized = false;
    effect(() => {
      if (initialized) return;
      const def = this.defaultValue();
      if (def !== undefined) {
        initialized = true;
        this._internalValue.set(def);
      }
    });
    inject(DestroyRef).onDestroy(() => this.controller()?._attach(null));
  }

  setAnchor(anchor: ElementRef<unknown>): void {
    this._anchor = anchor;
  }

  registerContent(
    template: TemplateRef<unknown>,
    vcr: ViewContainerRef,
    opts: { side?: 'top' | 'bottom' | 'left' | 'right'; align?: 'start' | 'center' | 'end' },
  ): void {
    this._content = { template, vcr, ...opts };
  }

  isSelected(value: unknown): boolean {
    const cur = this.currentValue();
    return Array.isArray(cur) ? cur.includes(value) : cur === value;
  }

  choose(value: unknown, label: string): void {
    this._labels.update((m) => ({ ...m, [String(value)]: label }));
    let next: unknown = value;
    if (this.multiple()) {
      const cur = Array.isArray(this.currentValue()) ? [...(this.currentValue() as unknown[])] : [];
      const idx = cur.indexOf(value);
      if (idx >= 0) cur.splice(idx, 1);
      else cur.push(value);
      next = cur;
    }
    if (this.value() === undefined) this._internalValue.set(next);
    this.valueChange.emit(next);
    this.appRef.tick();
  }

  closeSelect(): void {
    this._open.set(false);
    this.openChange.emit(false);
  }

  openSelect(): void {
    if (this.disabled() || !this._content || !this._anchor) return;
    const anchor = this._anchor.nativeElement as View;
    const { template, vcr, side, align } = this._content;
    const collector: SelectCollector = { pendingSeparator: false, pendingGroupLabel: undefined, entries: [] };
    const injector = Injector.create({
      parent: vcr.injector,
      providers: [{ provide: NATIVE_SELECT_COLLECTOR, useValue: collector }],
    });
    const view = template.createEmbeddedView({ $implicit: { open: true } }, injector);
    this.appRef.attachView(view);
    view.detectChanges();

    const collected = collector.entries.map((entry) => entry.get()).filter((e) => e.label.length > 0);
    if (collected.length === 0) {
      this.appRef.detachView(view);
      view.destroy();
      return;
    }

    this._open.set(true);
    this.openChange.emit(true);
    void this.host
      .open({ anchor, side, align, items: collected.map((c) => c.option) })
      .catch(() => undefined)
      .finally(() => {
        this._open.set(false);
        this.openChange.emit(false);
        this.openChangeComplete.emit(false);
        this.appRef.detachView(view);
        view.destroy();
      });
  }
}

@Directive({ selector: '[uiSelectLabel]', exportAs: 'uiSelectLabel', host: { 'data-slot': 'select-label' } })
export class SelectLabel {
  readonly state = signal({}).asReadonly();
}

@Directive({
  selector: '[uiSelectTrigger]',
  exportAs: 'uiSelectTrigger',
  host: {
    'data-slot': 'select-trigger',
    '(tap)': 'onPress()',
    '(click)': 'onPress()',
  },
})
export class SelectTrigger {
  private readonly owner = inject(NATIVE_SELECT_OWNER, { optional: true });
  private readonly el = inject(ElementRef);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly state = computed(() => ({ open: this.owner?.isOpen() ?? false }));
  private _lastTap = 0;

  constructor() {
    this.owner?.setAnchor(this.el);
  }

  protected onPress(): void {
    if (this.disabled()) return;
    const now = Date.now();
    if (now - this._lastTap < 80) return;
    this._lastTap = now;
    this.owner?.openSelect();
  }
}

@Directive({ selector: '[uiSelectValue]', exportAs: 'uiSelectValue' })
export class SelectValue {
  private readonly owner = inject(NATIVE_SELECT_OWNER, { optional: true });
  private readonly el = inject(ElementRef);
  readonly placeholder = input<string | undefined>(undefined);
  readonly state = computed(() => ({
    label: this.owner?.displayText() || this.placeholder() || this.owner?.placeholderText() || '',
  }));

  constructor() {
    effect(() => {
      const label = this.state().label;
      const node = this.el.nativeElement as Record<string, unknown>;
      if (node) node['textContent'] = label;
    });
  }
}

@Directive({ selector: '[uiSelectContent]', exportAs: 'uiSelectContent' })
export class SelectContent {
  private readonly owner = inject(NATIVE_SELECT_OWNER, { optional: true });
  private readonly template = inject(TemplateRef, { optional: true });
  private readonly vcr = inject(ViewContainerRef);
  readonly side = input<'top' | 'bottom' | 'left' | 'right' | undefined>(undefined);
  readonly align = input<'start' | 'center' | 'end' | undefined>(undefined);
  readonly uiSelectContent = input<unknown>(undefined);
  readonly state = computed(() => ({ open: this.owner?.isOpen() ?? false }));

  constructor() {
    if (this.template && this.owner) {
      this.owner.registerContent(this.template, this.vcr, { side: this.side(), align: this.align() });
    }
  }
}

@Directive({ selector: '[uiSelectItem]', exportAs: 'uiSelectItem', host: { 'data-slot': 'select-item' } })
export class SelectItem {
  private readonly collector = inject(NATIVE_SELECT_COLLECTOR, { optional: true });
  private readonly owner = inject(NATIVE_SELECT_OWNER, { optional: true });
  private readonly el = inject(ElementRef);

  readonly value = input<unknown>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly state = computed(() => ({ selected: this.owner?.isSelected(this.value()) ?? false }));

  constructor() {
    if (!this.collector) return;
    const startsSection = this.collector.pendingSeparator;
    const sectionLabel = this.collector.pendingGroupLabel;
    this.collector.pendingSeparator = false;
    this.collector.pendingGroupLabel = undefined;
    this.collector.entries.push({
      get: () => {
        const label =
          this.label() ??
          (this.el.nativeElement instanceof ViewBase ? textOf(this.el.nativeElement).replace(/✓/g, '').trim() : '') ??
          String(this.value() ?? '');
        const val = this.value();
        return {
          value: val,
          label,
          option: {
            label,
            disabled: this.disabled(),
            checked: this.owner?.isSelected(val) ?? false,
            startsSection,
            sectionLabel,
            select: () => this.owner?.choose(val, label),
          },
        };
      },
    });
  }
}

@Directive({ selector: '[uiSelectGroupLabel]', exportAs: 'uiSelectGroupLabel' })
export class SelectGroupLabel {
  private readonly collector = inject(NATIVE_SELECT_COLLECTOR, { optional: true });
  private readonly el = inject(ElementRef);
  readonly state = signal({}).asReadonly();

  constructor() {
    if (this.collector) {
      queueMicrotask(() => {
        if (this.el.nativeElement instanceof ViewBase) {
          this.collector!.pendingGroupLabel = textOf(this.el.nativeElement) || undefined;
        }
      });
    }
  }
}

@Directive({ selector: '[uiSelectSeparator]', exportAs: 'uiSelectSeparator' })
export class SelectSeparator {
  readonly state = signal({}).asReadonly();
  constructor() {
    const collector = inject(NATIVE_SELECT_COLLECTOR, { optional: true });
    if (collector && collector.entries.length > 0) collector.pendingSeparator = true;
  }
}

@Directive({ selector: '[uiSelectClear]', exportAs: 'uiSelectClear', host: { '(tap)': 'onClear()', '(click)': 'onClear()' } })
export class SelectClear {
  private readonly owner = inject(NATIVE_SELECT_OWNER, { optional: true });
  readonly keepMounted = input(false, { transform: booleanAttribute });
  readonly state = signal({}).asReadonly();
  protected onClear(): void {
    this.owner?.choose(null, '');
  }
}

@Directive({ selector: '[uiSelectList]', exportAs: 'uiSelectList' })
export class SelectList {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSelectInput]', exportAs: 'uiSelectInput' })
export class SelectInput {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSelectItemText]', exportAs: 'uiSelectItemText' })
export class SelectItemText {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSelectItemIndicator]', exportAs: 'uiSelectItemIndicator' })
export class SelectItemIndicator {
  readonly keepMounted = input(false, { transform: booleanAttribute });
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSelectItemIcon]', exportAs: 'uiSelectItemIcon' })
export class SelectItemIcon {
  readonly mirror = input(false, { transform: booleanAttribute });
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSelectGroup]', exportAs: 'uiSelectGroup' })
export class SelectGroup {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSelectEmpty]', exportAs: 'uiSelectEmpty' })
export class SelectEmpty {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSelectSelectAll]', exportAs: 'uiSelectSelectAll' })
export class SelectSelectAll {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSelectItems]', exportAs: 'uiSelectItems' })
export class SelectItems {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSelectStatus]', exportAs: 'uiSelectStatus' })
export class SelectStatus {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSelectArrow]', exportAs: 'uiSelectArrow' })
export class SelectArrow {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSelectValueIcon]', exportAs: 'uiSelectValueIcon' })
export class SelectValueIcon {
  readonly state = signal({}).asReadonly();
}
