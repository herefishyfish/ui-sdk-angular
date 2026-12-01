import {
  ApplicationRef,
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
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

interface MenuCollector {
  pendingSeparator: boolean;
  pendingGroupLabel: string | undefined;
  readonly entries: { readonly get: () => NativeMenuOption }[];
}

const NATIVE_MENU_COLLECTOR = new InjectionToken<MenuCollector>('NATIVE_MENU_COLLECTOR');

interface NativeMenuOwner {
  readonly isOpen: () => boolean;
  setAnchor(anchor: ElementRef<unknown>): void;
  openMenu(): void;
  closeMenu(): void;
  registerContent(
    template: TemplateRef<unknown>,
    vcr: ViewContainerRef,
    opts: { side?: 'top' | 'bottom' | 'left' | 'right'; align?: 'start' | 'center' | 'end' },
  ): void;
}

const NATIVE_MENU_OWNER = new InjectionToken<NativeMenuOwner>('NATIVE_MENU_OWNER');

export function createMenuController() {
  let owner: NativeMenuOwner | null = null;
  return {
    _attach(next: NativeMenuOwner | null) {
      owner = next;
    },
    open() {
      owner?.openMenu();
    },
    close() {
      owner?.closeMenu();
    },
    isOpen: () => owner?.isOpen() ?? false,
  };
}

@Directive({
  selector: '[uiMenu]',
  exportAs: 'uiMenu',
  providers: [{ provide: NATIVE_MENU_OWNER, useExisting: Menu }],
})
export class Menu implements NativeMenuOwner {
  private readonly host = inject(NativeScriptMenuHost);
  private readonly appRef = inject(ApplicationRef);

  readonly debug = input(false, { transform: booleanAttribute });
  readonly open = input<boolean | undefined, unknown>(undefined, {
    transform: (v) => (v === undefined ? undefined : booleanAttribute(v)),
  });
  readonly defaultOpen = input(false, { transform: booleanAttribute });
  readonly controller = input<ReturnType<typeof createMenuController> | undefined>(undefined);
  readonly container = input<unknown>(undefined);

  readonly openChange = output<boolean>();
  readonly beforeOpenChange = output<unknown>();
  readonly openChangeComplete = output<boolean>();

  private readonly _open = signal(false);
  private _anchor: ElementRef<unknown> | null = null;
  private _content: {
    template: TemplateRef<unknown>;
    vcr: ViewContainerRef;
    side?: 'top' | 'bottom' | 'left' | 'right';
    align?: 'start' | 'center' | 'end';
  } | null = null;

  readonly isOpen = computed(() => this.open() ?? this._open());
  readonly state = computed(() => ({ open: this.isOpen() }));
  readonly api = {
    open: () => this.openMenu(),
    close: () => this.closeMenu(),
  };

  constructor() {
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

  closeMenu(): void {
    this._open.set(false);
    this.openChange.emit(false);
  }

  openMenu(): void {
    if (!this._content || !this._anchor) return;
    const anchor = this._anchor.nativeElement as View;
    const { template, vcr, side, align } = this._content;
    const collector: MenuCollector = { pendingSeparator: false, pendingGroupLabel: undefined, entries: [] };
    const injector = Injector.create({
      parent: vcr.injector,
      providers: [{ provide: NATIVE_MENU_COLLECTOR, useValue: collector }],
    });
    const view = template.createEmbeddedView({ $implicit: { open: true } }, injector);
    this.appRef.attachView(view);
    view.detectChanges();

    const items = collector.entries.map((entry) => entry.get()).filter((item) => item.label.length > 0);
    if (items.length === 0) {
      this.appRef.detachView(view);
      view.destroy();
      return;
    }

    this._open.set(true);
    this.openChange.emit(true);
    void this.host
      .open({ anchor, side, align, items })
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

@Directive({ selector: '[uiMenuSub]', exportAs: 'uiMenuSub' })
export class MenuSub {
  readonly open = input<boolean | undefined>(undefined);
  readonly defaultOpen = input(false, { transform: booleanAttribute });
  readonly openChange = output<boolean>();
  readonly state = signal({ open: false }).asReadonly();
}

@Directive({
  selector: '[uiMenuTrigger]',
  exportAs: 'uiMenuTrigger',
  host: {
    '(tap)': 'onPress()',
    '(click)': 'onPress()',
  },
})
export class MenuTrigger {
  private readonly owner = inject(NATIVE_MENU_OWNER, { optional: true });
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
    this.owner?.openMenu();
  }
}

@Directive({
  selector: '[uiMenuContextTrigger]',
  exportAs: 'uiMenuContextTrigger',
  host: { '(longPress)': 'onPress()' },
})
export class MenuContextTrigger {
  private readonly owner = inject(NATIVE_MENU_OWNER, { optional: true });
  private readonly el = inject(ElementRef);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly state = signal({}).asReadonly();

  constructor() {
    this.owner?.setAnchor(this.el);
  }

  protected onPress(): void {
    if (!this.disabled()) this.owner?.openMenu();
  }
}

@Directive({ selector: '[uiMenuSubTrigger]', exportAs: 'uiMenuSubTrigger' })
export class MenuSubTrigger {
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiMenuContent], [uiMenuSubContent]', exportAs: 'uiMenuContent' })
export class MenuContent {
  private readonly owner = inject(NATIVE_MENU_OWNER, { optional: true });
  private readonly template = inject(TemplateRef, { optional: true });
  private readonly vcr = inject(ViewContainerRef);

  readonly side = input<'top' | 'bottom' | 'left' | 'right' | undefined>(undefined);
  readonly align = input<'start' | 'center' | 'end' | undefined>(undefined);
  readonly sideOffset = input<number | undefined>(undefined);
  readonly alignOffset = input<number | undefined>(undefined);
  readonly uiMenuContent = input<unknown>(undefined);
  readonly state = computed(() => ({ open: this.owner?.isOpen() ?? false }));

  constructor() {
    if (this.template && this.owner) {
      this.owner.registerContent(this.template, this.vcr, { side: this.side(), align: this.align() });
    }
  }
}

@Directive({ selector: '[uiMenuItem]', exportAs: 'uiMenuItem', host: { 'data-slot': 'menu-item' } })
export class MenuItem {
  private readonly collector = inject(NATIVE_MENU_COLLECTOR, { optional: true });
  private readonly el = inject(ElementRef);

  readonly value = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly shortcut = input<string | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly destructive = input(false, { transform: booleanAttribute });
  readonly closeOnSelect = input(true, { transform: booleanAttribute });
  readonly select = output<unknown>();
  readonly state = signal({}).asReadonly();

  constructor() {
    if (!this.collector) return;
    const startsSection = this.collector.pendingSeparator;
    const sectionLabel = this.collector.pendingGroupLabel;
    this.collector.pendingSeparator = false;
    this.collector.pendingGroupLabel = undefined;
    this.collector.entries.push({
      get: () => ({
        label: this.label() ?? (this.el.nativeElement instanceof ViewBase ? textOf(this.el.nativeElement) : ''),
        shortcut: this.shortcut(),
        disabled: this.disabled(),
        destructive: this.destructive(),
        startsSection,
        sectionLabel,
        select: () => this.select.emit(this.value()),
      }),
    });
  }
}

@Directive({ selector: '[uiMenuCheckboxItem]', exportAs: 'uiMenuCheckboxItem', host: { 'data-slot': 'menu-checkbox-item' } })
export class MenuCheckboxItem {
  private readonly collector = inject(NATIVE_MENU_COLLECTOR, { optional: true });
  private readonly el = inject(ElementRef);

  readonly value = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly shortcut = input<string | undefined>(undefined);
  readonly checked = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly closeOnSelect = input(false, { transform: booleanAttribute });
  readonly checkedChange = output<boolean>();
  readonly select = output<unknown>();
  readonly state = computed(() => ({ checked: this.checked() }));

  constructor() {
    if (!this.collector) return;
    const startsSection = this.collector.pendingSeparator;
    const sectionLabel = this.collector.pendingGroupLabel;
    this.collector.pendingSeparator = false;
    this.collector.pendingGroupLabel = undefined;
    this.collector.entries.push({
      get: () => ({
        label: this.label() ?? (this.el.nativeElement instanceof ViewBase ? textOf(this.el.nativeElement) : ''),
        shortcut: this.shortcut(),
        disabled: this.disabled(),
        checked: this.checked(),
        startsSection,
        sectionLabel,
        select: () => {
          const next = !this.checked();
          this.checkedChange.emit(next);
          this.select.emit(this.value());
        },
      }),
    });
  }
}

@Directive({ selector: '[uiMenuRadioGroup]', exportAs: 'uiMenuRadioGroup' })
export class MenuRadioGroup {
  readonly value = input<unknown>(undefined);
  readonly defaultValue = input<unknown>(undefined);
  readonly valueChange = output<unknown>();
  readonly state = computed(() => ({ value: this.value() }));
}

@Directive({ selector: '[uiMenuRadioItem]', exportAs: 'uiMenuRadioItem', host: { 'data-slot': 'menu-radio-item' } })
export class MenuRadioItem {
  private readonly collector = inject(NATIVE_MENU_COLLECTOR, { optional: true });
  private readonly group = inject(MenuRadioGroup, { optional: true });
  private readonly el = inject(ElementRef);

  readonly value = input<unknown>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly select = output<unknown>();
  readonly state = computed(() => ({ checked: this.group?.value() === this.value() }));

  constructor() {
    if (!this.collector) return;
    const startsSection = this.collector.pendingSeparator;
    const sectionLabel = this.collector.pendingGroupLabel;
    this.collector.pendingSeparator = false;
    this.collector.pendingGroupLabel = undefined;
    this.collector.entries.push({
      get: () => ({
        label: this.label() ?? (this.el.nativeElement instanceof ViewBase ? textOf(this.el.nativeElement) : ''),
        disabled: this.disabled(),
        checked: this.group ? this.group.value() === this.value() : false,
        startsSection,
        sectionLabel,
        select: () => {
          this.group?.valueChange.emit(this.value());
          this.select.emit(this.value());
        },
      }),
    });
  }
}

@Directive({ selector: '[uiMenuItemIndicator]', exportAs: 'uiMenuItemIndicator' })
export class MenuItemIndicator {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiMenuItemIcon]', exportAs: 'uiMenuItemIcon' })
export class MenuItemIcon {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiMenuGroup]', exportAs: 'uiMenuGroup' })
export class MenuGroup {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiMenuGroupLabel]', exportAs: 'uiMenuGroupLabel' })
export class MenuGroupLabel {
  private readonly collector = inject(NATIVE_MENU_COLLECTOR, { optional: true });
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

@Directive({ selector: '[uiMenuSeparator]', exportAs: 'uiMenuSeparator' })
export class MenuSeparator {
  readonly state = signal({}).asReadonly();
  constructor() {
    const collector = inject(NATIVE_MENU_COLLECTOR, { optional: true });
    if (collector && collector.entries.length > 0) collector.pendingSeparator = true;
  }
}

@Directive({ selector: '[uiMenuShortcut]', exportAs: 'uiMenuShortcut' })
export class MenuShortcut {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiMenuItems]', exportAs: 'uiMenuItems' })
export class MenuItems {
  readonly state = signal({}).asReadonly();
}
