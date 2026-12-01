import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  effect,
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
  type UiOverlayEdge,
} from '../ui/overlay-host';
import { type DialogOpenChange, type DialogPayloadChange } from './ui-dialog';

export type DrawerOpenChange = DialogOpenChange;
export type DrawerPayloadChange = DialogPayloadChange;

export const sheetPhysics = {};

interface NativeDrawerOwner {
  readonly isOpen: () => boolean;
  openDrawer(payload?: unknown): void;
  closeDrawer(returnValue?: unknown, reason?: string): void;
  registerContent(template: TemplateRef<unknown>, vcr: ViewContainerRef): void;
}

const NATIVE_DRAWER_OWNER = new InjectionToken<NativeDrawerOwner>('NATIVE_DRAWER_OWNER');

export function createDrawerController<TPayload = unknown, TReturn = unknown>() {
  let owner: NativeDrawerOwner | null = null;
  return {
    _attach(next: NativeDrawerOwner | null) {
      owner = next;
    },
    open(payload?: TPayload) {
      owner?.openDrawer(payload);
    },
    close(returnValue?: TReturn) {
      owner?.closeDrawer(returnValue, 'imperative');
    },
    isOpen: () => owner?.isOpen() ?? false,
  };
}

@Directive({
  selector: '[uiDrawer]',
  exportAs: 'uiDrawer',
  providers: [{ provide: NATIVE_DRAWER_OWNER, useExisting: Drawer }],
})
export class Drawer implements NativeDrawerOwner {
  private readonly overlay = inject(NativeScriptOverlayHost);

  readonly debug = input(false, { transform: booleanAttribute });
  readonly open = input<boolean | undefined, unknown>(undefined, {
    transform: (v) => (v === undefined ? undefined : booleanAttribute(v)),
  });
  readonly defaultOpen = input(false, { transform: booleanAttribute });
  readonly side = input<UiOverlayEdge>('bottom');
  readonly closeOnOutsidePress = input(true, { transform: booleanAttribute });
  readonly dismissible = input(true, { transform: booleanAttribute });
  readonly modal = input<boolean | 'trap-focus' | undefined>(true);
  readonly snapPoints = input<unknown>(undefined);
  readonly activeSnapPoint = input<unknown>(undefined);
  readonly controller = input<ReturnType<typeof createDrawerController> | undefined>(undefined);
  readonly container = input<unknown>(undefined);

  readonly openChange = output<boolean>();
  readonly beforeOpenChange = output<DrawerOpenChange>();
  readonly openChangeComplete = output<boolean>();
  readonly payloadChange = output<unknown>();
  readonly beforePayloadChange = output<DrawerPayloadChange>();
  readonly dismissAttempt = output<{ reason: string }>();
  readonly activeSnapPointChange = output<unknown>();

  private readonly _internalOpen = signal(false);
  private readonly _payload = signal<unknown>(undefined);
  private _content: { template: TemplateRef<unknown>; vcr: ViewContainerRef } | null = null;
  private _surface: NativeScriptOverlaySurface | null = null;

  readonly isOpen = computed(() => this.open() ?? this._internalOpen());
  readonly state = computed(() => ({ open: this.isOpen(), side: this.side(), payload: this._payload() }));
  readonly api = {
    open: (payload?: unknown) => this.openDrawer(payload),
    close: (returnValue?: unknown) => this.closeDrawer(returnValue, 'imperative'),
    toggle: () => (this.isOpen() ? this.closeDrawer(undefined, 'imperative') : this.openDrawer()),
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
    let initializedDefault = false;
    effect(() => {
      if (initializedDefault) return;
      initializedDefault = true;
      if (this.defaultOpen() && this.open() === undefined) {
        queueMicrotask(() => this.openDrawer());
      }
    });
    inject(DestroyRef).onDestroy(() => {
      this.controller()?._attach(null);
      this._teardownSurface();
    });
  }

  registerContent(template: TemplateRef<unknown>, vcr: ViewContainerRef): void {
    this._content = { template, vcr };
    if (this.isOpen() && !this._surface) this._mountSurface();
  }

  openDrawer(payload?: unknown): void {
    if (this.isOpen()) return;
    if (payload !== undefined) {
      this._payload.set(payload);
      this.payloadChange.emit(payload);
    }
    const ev = makeDrawerChange(true, 'trigger-press');
    this.beforeOpenChange.emit(ev);
    if (ev.defaultPrevented) return;
    if (this.open() === undefined) this._internalOpen.set(true);
    this._mountSurface();
    this.openChange.emit(true);
    this.openChangeComplete.emit(true);
  }

  closeDrawer(returnValue?: unknown, reason = 'close-press'): void {
    if (!this.isOpen() && !this._surface) return;
    const ev = makeDrawerChange(false, reason, returnValue);
    this.beforeOpenChange.emit(ev);
    if (ev.defaultPrevented) {
      this.dismissAttempt.emit({ reason });
      return;
    }
    if (this.open() === undefined) this._internalOpen.set(false);
    this._teardownSurface();
    this.openChange.emit(false);
    this.openChangeComplete.emit(false);
  }

  private _mountSurface(): void {
    if (this._surface || !this._content) return;
    const { template, vcr } = this._content;
    const allowOutside = this.closeOnOutsidePress() && this.dismissible();
    const surface = this.overlay.open({
      content: template,
      placement: { kind: 'edge', side: this.side() },
      context: { open: true, side: this.side(), payload: this._payload() },
      viewContainerRef: vcr,
      closeOnOutsidePress: allowOutside,
      closeOnEscape: this.dismissible(),
      panelClass: ['ui-slot-drawer-content', 'bg-popover', 'text-popover-foreground', 'flex', 'flex-col', 'gap-4', 'p-5'],
    });
    this._surface = surface;
    surface.dismissals.subscribe((reason) => {
      if (reason === 'backdrop' && !allowOutside) {
        this.dismissAttempt.emit({ reason });
        return;
      }
      this.closeDrawer(undefined, reason);
    });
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

function makeDrawerChange(value: boolean, reason: string, returnValue?: unknown): DrawerOpenChange {
  const ev: DrawerOpenChange = {
    value,
    reason,
    returnValue,
    defaultPrevented: false,
    preventDefault() {
      ev.defaultPrevented = true;
    },
  };
  return ev;
}

@Directive({
  selector: '[uiDrawerTrigger]',
  exportAs: 'uiDrawerTrigger',
  host: {
    '(tap)': 'onPress()',
    '(click)': 'onPress()',
  },
})
export class DrawerTrigger {
  private readonly owner = inject(NATIVE_DRAWER_OWNER, { optional: true });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly payload = input<unknown>(undefined);
  readonly controller = input<ReturnType<typeof createDrawerController> | undefined>(undefined);
  readonly state = computed(() => ({ open: this.owner?.isOpen() ?? false }));
  private _lastTap = 0;

  protected onPress(): void {
    if (this.disabled()) return;
    const now = Date.now();
    if (now - this._lastTap < 80) return;
    this._lastTap = now;
    const ctrl = this.controller();
    if (ctrl) ctrl.open(this.payload());
    else this.owner?.openDrawer(this.payload());
  }
}

@Directive({ selector: '[uiDrawerBackdrop]', exportAs: 'uiDrawerBackdrop' })
export class DrawerBackdrop {
  readonly state = signal({ open: false }).asReadonly();
}

@Directive({ selector: '[uiDrawerContent]', exportAs: 'uiDrawerContent' })
export class DrawerContent {
  private readonly owner = inject(NATIVE_DRAWER_OWNER, { optional: true });
  private readonly template = inject(TemplateRef, { optional: true });
  private readonly vcr = inject(ViewContainerRef);

  readonly initialFocus = input<unknown>(undefined);
  readonly finalFocus = input<unknown>(undefined);
  readonly keepMounted = input(false, { transform: booleanAttribute });
  readonly uiDrawerContent = input<unknown>(undefined);
  readonly state = computed(() => ({ open: this.owner?.isOpen() ?? false }));

  constructor() {
    if (this.template && this.owner) {
      this.owner.registerContent(this.template, this.vcr);
    }
  }
}

@Directive({ selector: '[uiDrawerTitle]', exportAs: 'uiDrawerTitle', host: { 'data-slot': 'drawer-title' } })
export class DrawerTitle {
  readonly state = signal({}).asReadonly();
}

@Directive({
  selector: '[uiDrawerDescription]',
  exportAs: 'uiDrawerDescription',
  host: { 'data-slot': 'drawer-description' },
})
export class DrawerDescription {
  readonly state = signal({}).asReadonly();
}

@Directive({
  selector: '[uiDrawerClose]',
  exportAs: 'uiDrawerClose',
  host: {
    '(tap)': 'onPress()',
    '(click)': 'onPress()',
  },
})
export class DrawerClose {
  private readonly owner = inject(NATIVE_DRAWER_OWNER, { optional: true });
  readonly value = input<unknown>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly action = output<unknown>();
  readonly state = signal({}).asReadonly();
  private _lastTap = 0;

  protected onPress(): void {
    if (this.disabled()) return;
    const now = Date.now();
    if (now - this._lastTap < 80) return;
    this._lastTap = now;
    this.action.emit(this.value());
    this.owner?.closeDrawer(this.value(), 'close-press');
  }
}

@Directive({ selector: '[uiDrawerHandle]', exportAs: 'uiDrawerHandle', host: { 'data-slot': 'drawer-handle' } })
export class DrawerHandle {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiDrawerOutlet]', exportAs: 'uiDrawerOutlet' })
export class DrawerOutlet {
  readonly keyframes = input<unknown>(undefined);
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiDrawerShortcut]', exportAs: 'uiDrawerShortcut', host: { 'data-slot': 'drawer-shortcut' } })
export class DrawerShortcut {
  readonly shortcut = input<string | undefined>(undefined);
  readonly state = signal({}).asReadonly();
}
