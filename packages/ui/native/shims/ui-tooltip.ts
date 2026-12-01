import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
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

interface NativeTooltipOwner {
  readonly isOpen: () => boolean;
  setAnchor(anchor: ElementRef<unknown>): void;
  toggleTooltip(): void;
  closeTooltip(): void;
  registerContent(
    template: TemplateRef<unknown>,
    vcr: ViewContainerRef,
    opts: { side?: 'top' | 'bottom' | 'left' | 'right'; align?: UiOverlayAlign },
  ): void;
}

const NATIVE_TOOLTIP_OWNER = new InjectionToken<NativeTooltipOwner>('NATIVE_TOOLTIP_OWNER');

export function createTooltipController() {
  return {};
}

@Directive({
  selector: '[uiTooltip]',
  exportAs: 'uiTooltip',
  providers: [{ provide: NATIVE_TOOLTIP_OWNER, useExisting: Tooltip }],
})
export class Tooltip implements NativeTooltipOwner {
  private readonly overlay = inject(NativeScriptOverlayHost);
  readonly debug = input(false, { transform: booleanAttribute });
  readonly open = input<boolean | undefined, unknown>(undefined, {
    transform: (v) => (v === undefined ? undefined : booleanAttribute(v)),
  });
  readonly defaultOpen = input(false, { transform: booleanAttribute });
  readonly delay = input<number | undefined>(undefined);
  readonly closeDelay = input<number | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly controller = input<unknown>(undefined);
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
    align?: UiOverlayAlign;
  } | null = null;
  private _surface: NativeScriptOverlaySurface | null = null;

  readonly isOpen = computed(() => this.open() ?? this._open());
  readonly state = computed(() => ({ open: this.isOpen() }));

  constructor() {
    inject(DestroyRef).onDestroy(() => this.closeTooltip());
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
  }

  toggleTooltip(): void {
    if (this.disabled()) return;
    if (this._surface) {
      this.closeTooltip();
      return;
    }
    if (!this._content) return;
    const { template, vcr, side, align } = this._content;
    const surface = this.overlay.open({
      content: template,
      placement: { kind: 'anchored', anchor: this._anchor, side: side ?? 'top', align },
      context: { open: true },
      viewContainerRef: vcr,
      closeOnOutsidePress: true,
      panelClass: ['ui-slot-tooltip-content'],
    });
    this._surface = surface;
    this._open.set(true);
    this.openChange.emit(true);
    surface.detached.subscribe(() => {
      if (this._surface !== surface) return;
      this._surface = null;
      this._open.set(false);
      this.openChange.emit(false);
    });
  }

  closeTooltip(): void {
    const current = this._surface;
    this._surface = null;
    current?.dispose();
    if (this._open()) {
      this._open.set(false);
      this.openChange.emit(false);
    }
  }
}

@Directive({
  selector: '[uiTooltipTrigger]',
  exportAs: 'uiTooltipTrigger',
  host: { '(tap)': 'onPress()', '(longPress)': 'onPress()' },
})
export class TooltipTrigger {
  private readonly owner = inject(NATIVE_TOOLTIP_OWNER, { optional: true });
  private readonly el = inject(ElementRef);
  readonly payload = input<unknown>(undefined);
  readonly controller = input<unknown>(undefined);
  readonly state = computed(() => ({ open: this.owner?.isOpen() ?? false }));
  private _lastTap = 0;

  constructor() {
    this.owner?.setAnchor(this.el);
  }

  protected onPress(): void {
    const now = Date.now();
    if (now - this._lastTap < 80) return;
    this._lastTap = now;
    this.owner?.toggleTooltip();
  }
}

@Directive({ selector: '[uiTooltipContent]', exportAs: 'uiTooltipContent' })
export class TooltipContent {
  private readonly owner = inject(NATIVE_TOOLTIP_OWNER, { optional: true });
  private readonly template = inject(TemplateRef, { optional: true });
  private readonly vcr = inject(ViewContainerRef);
  readonly side = input<'top' | 'bottom' | 'left' | 'right' | undefined>(undefined);
  readonly align = input<UiOverlayAlign | undefined>(undefined);
  readonly sideOffset = input<number | undefined>(undefined);
  readonly alignOffset = input<number | undefined>(undefined);
  readonly uiTooltipContent = input<unknown>(undefined);
  readonly state = computed(() => ({ open: this.owner?.isOpen() ?? false }));

  constructor() {
    if (this.template && this.owner) {
      this.owner.registerContent(this.template, this.vcr, { side: this.side(), align: this.align() });
    }
  }
}

@Directive({ selector: '[uiTooltipArrow]', exportAs: 'uiTooltipArrow' })
export class TooltipArrow {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiTooltipShortcut]', exportAs: 'uiTooltipShortcut' })
export class TooltipShortcut {
  readonly shortcut = input<string | undefined>(undefined);
  readonly state = signal({}).asReadonly();
}
