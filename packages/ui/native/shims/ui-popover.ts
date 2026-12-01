import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  InjectionToken,
  input,
  output,
  signal,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import {
  NativeScriptOverlayHost,
  type NativeScriptOverlaySurface,
  type UiOverlayAlign,
} from '../ui/overlay-host';
import { type DialogOpenChange, type DialogPayloadChange } from './ui-dialog';

export type PopoverOpenChange = DialogOpenChange;
export type PopoverPayloadChange = DialogPayloadChange;

interface NativePopoverOwner {
  readonly isOpen: () => boolean;
  setAnchor(anchor: ElementRef<unknown>): void;
  openPopover(payload?: unknown): void;
  closePopover(reason?: string): void;
  togglePopover(payload?: unknown): void;
  registerContent(
    template: TemplateRef<unknown>,
    vcr: ViewContainerRef,
    opts: { side?: 'top' | 'bottom' | 'left' | 'right'; align?: UiOverlayAlign },
  ): void;
}

const NATIVE_POPOVER_OWNER = new InjectionToken<NativePopoverOwner>('NATIVE_POPOVER_OWNER');

export function createPopoverController<TPayload = unknown>() {
  let owner: NativePopoverOwner | null = null;
  return {
    _attach(next: NativePopoverOwner | null) {
      owner = next;
    },
    open(payload?: TPayload) {
      owner?.openPopover(payload);
    },
    close() {
      owner?.closePopover('imperative');
    },
    isOpen: () => owner?.isOpen() ?? false,
  };
}

@Directive({
  selector: '[uiPopover]',
  exportAs: 'uiPopover',
  providers: [{ provide: NATIVE_POPOVER_OWNER, useExisting: Popover }],
})
export class Popover implements NativePopoverOwner {
  private readonly overlay = inject(NativeScriptOverlayHost);

  readonly debug = input(false, { transform: booleanAttribute });
  readonly open = input<boolean | undefined, unknown>(undefined, {
    transform: (v) => (v === undefined ? undefined : booleanAttribute(v)),
  });
  readonly defaultOpen = input(false, { transform: booleanAttribute });
  readonly modal = input(false, { transform: booleanAttribute });
  readonly closeOnOutsidePress = input(true, { transform: booleanAttribute });
  readonly controller = input<ReturnType<typeof createPopoverController> | undefined>(undefined);
  readonly container = input<unknown>(undefined);

  readonly openChange = output<boolean>();
  readonly beforeOpenChange = output<PopoverOpenChange>();
  readonly openChangeComplete = output<boolean>();
  readonly payloadChange = output<unknown>();
  readonly beforePayloadChange = output<PopoverPayloadChange>();

  private readonly _internalOpen = signal(false);
  private readonly _payload = signal<unknown>(undefined);
  private _anchor: ElementRef<unknown> | null = null;
  private _content: {
    template: TemplateRef<unknown>;
    vcr: ViewContainerRef;
    side?: 'top' | 'bottom' | 'left' | 'right';
    align?: UiOverlayAlign;
  } | null = null;
  private _surface: NativeScriptOverlaySurface | null = null;

  readonly isOpen = computed(() => this.open() ?? this._internalOpen());
  readonly state = computed(() => ({ open: this.isOpen(), payload: this._payload() }));
  readonly api = {
    open: (payload?: unknown) => this.openPopover(payload),
    close: () => this.closePopover('imperative'),
    toggle: () => this.togglePopover(),
  };

  constructor() {
    effect(() => {
      this.controller()?._attach(this);
    });
    effect(() => {
      const controlled = this.open();
      if (controlled === true && !this._surface) this._mountSurface();
      else if (controlled === false && this._surface) this._teardownSurface();
    });
    inject(DestroyRef).onDestroy(() => {
      this.controller()?._attach(null);
      this._teardownSurface();
    });
  }

  setAnchor(anchor: ElementRef<unknown>): void {
    this._anchor = anchor;
  }

  registerContent(
    template: TemplateRef<unknown>,
    vcr: ViewContainerRef,
    opts: { side?: 'top' | 'bottom' | 'left' | 'right'; align?: UiOverlayAlign },
  ): void {
    this._content = { template, vcr, ...opts };
    if (this.isOpen() && !this._surface) this._mountSurface();
  }

  openPopover(payload?: unknown): void {
    if (this.isOpen()) return;
    if (payload !== undefined) {
      this._payload.set(payload);
      this.payloadChange.emit(payload);
    }
    if (this.open() === undefined) this._internalOpen.set(true);
    this._mountSurface();
    this.openChange.emit(true);
    this.openChangeComplete.emit(true);
  }

  closePopover(_reason = 'close-press'): void {
    if (!this.isOpen() && !this._surface) return;
    if (this.open() === undefined) this._internalOpen.set(false);
    this._teardownSurface();
    this.openChange.emit(false);
    this.openChangeComplete.emit(false);
  }

  togglePopover(payload?: unknown): void {
    if (this.isOpen()) this.closePopover('trigger-press');
    else this.openPopover(payload);
  }

  private _mountSurface(): void {
    if (this._surface || !this._content) return;
    const { template, vcr, side, align } = this._content;
    const surface = this.overlay.open({
      content: template,
      placement: { kind: 'anchored', anchor: this._anchor, side, align },
      context: { open: true, payload: this._payload() },
      viewContainerRef: vcr,
      closeOnOutsidePress: this.closeOnOutsidePress(),
      closeOnEscape: true,
      panelClass: ['ui-slot-popover-content'],
    });
    this._surface = surface;
    surface.dismissals.subscribe(() => this.closePopover('outside'));
    surface.detached.subscribe(() => {
      if (this._surface !== surface) return;
      this._surface = null;
      if (this.isOpen()) {
        if (this.open() === undefined) this._internalOpen.set(false);
        this.openChange.emit(false);
        this.openChangeComplete.emit(false);
      }
    });
  }

  private _teardownSurface(): void {
    const current = this._surface;
    this._surface = null;
    current?.dispose();
  }
}

@Directive({
  selector: '[uiPopoverTrigger]',
  exportAs: 'uiPopoverTrigger',
  host: {
    '(tap)': 'onPress($event)',
    '(click)': 'onPress($event)',
  },
})
export class PopoverTrigger {
  private readonly owner = inject(NATIVE_POPOVER_OWNER, { optional: true });
  private readonly el = inject(ElementRef);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly payload = input<unknown>(undefined);
  readonly controller = input<ReturnType<typeof createPopoverController> | undefined>(undefined);
  readonly state = computed(() => ({ open: this.owner?.isOpen() ?? false }));
  private _lastTap = 0;

  constructor() {
    this.owner?.setAnchor(this.el);
  }

  protected onPress(event?: { defaultPrevented?: boolean }): void {
    if (this.disabled() || event?.defaultPrevented) return;
    const now = Date.now();
    if (now - this._lastTap < 80) return;
    this._lastTap = now;
    const ctrl = this.controller();
    if (ctrl) ctrl.open(this.payload());
    else this.owner?.togglePopover(this.payload());
  }
}

@Directive({ selector: '[uiPopoverContent]', exportAs: 'uiPopoverContent' })
export class PopoverContent {
  private readonly owner = inject(NATIVE_POPOVER_OWNER, { optional: true });
  private readonly template = inject(TemplateRef, { optional: true });
  private readonly vcr = inject(ViewContainerRef);

  readonly side = input<'top' | 'bottom' | 'left' | 'right' | undefined>(undefined);
  readonly align = input<UiOverlayAlign | undefined>(undefined);
  readonly sideOffset = input<number | undefined>(undefined);
  readonly alignOffset = input<number | undefined>(undefined);
  readonly collisionPadding = input<number | undefined>(undefined);
  readonly arrowPadding = input<number | undefined>(undefined);
  readonly anchor = input<unknown>(undefined);
  readonly keepMounted = input(false, { transform: booleanAttribute });
  readonly container = input<unknown>(undefined);
  readonly uiPopoverContent = input<unknown>(undefined);
  readonly state = computed(() => ({ open: this.owner?.isOpen() ?? false }));

  constructor() {
    if (this.template && this.owner) {
      this.owner.registerContent(this.template, this.vcr, { side: this.side(), align: this.align() });
    }
  }
}

@Directive({ selector: '[uiPopoverTitle]', exportAs: 'uiPopoverTitle', host: { 'data-slot': 'popover-title' } })
export class PopoverTitle {
  readonly state = signal({}).asReadonly();
}

@Directive({
  selector: '[uiPopoverDescription]',
  exportAs: 'uiPopoverDescription',
  host: { 'data-slot': 'popover-description' },
})
export class PopoverDescription {
  readonly state = signal({}).asReadonly();
}

@Directive({
  selector: '[uiPopoverClose]',
  exportAs: 'uiPopoverClose',
  host: {
    '(tap)': 'onPress()',
    '(click)': 'onPress()',
  },
})
export class PopoverClose {
  private readonly owner = inject(NATIVE_POPOVER_OWNER, { optional: true });
  readonly state = signal({}).asReadonly();
  private _lastTap = 0;

  protected onPress(): void {
    const now = Date.now();
    if (now - this._lastTap < 80) return;
    this._lastTap = now;
    this.owner?.closePopover('close-press');
  }
}

@Directive({ selector: '[uiPopoverArrow]', exportAs: 'uiPopoverArrow' })
export class PopoverArrow {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiPopoverShortcut]', exportAs: 'uiPopoverShortcut' })
export class PopoverShortcut {
  readonly shortcut = input<string | undefined>(undefined);
  readonly state = signal({}).asReadonly();
}
