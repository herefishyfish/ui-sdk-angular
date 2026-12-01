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
import { NativeScriptOverlayHost, type NativeScriptOverlaySurface } from '../ui/overlay-host';

export interface DialogOpenChange {
  readonly value: boolean;
  readonly reason: string;
  readonly returnValue?: unknown;
  defaultPrevented: boolean;
  preventDefault(): void;
}

export interface DialogPayloadChange {
  readonly value: unknown;
  defaultPrevented: boolean;
  preventDefault(): void;
}

export interface NativeDialogOwner {
  readonly isOpen: () => boolean;
  openDialog(payload?: unknown): void;
  closeDialog(returnValue?: unknown, reason?: string): void;
  registerContent(template: TemplateRef<unknown>, vcr: ViewContainerRef, panelClass: readonly string[]): void;
}

export const NATIVE_DIALOG_OWNER = new InjectionToken<NativeDialogOwner>('NATIVE_DIALOG_OWNER');

export function createDialogController<TPayload = unknown, TReturn = unknown>() {
  let owner: NativeDialogOwner | null = null;
  return {
    _attach(next: NativeDialogOwner | null) {
      owner = next;
    },
    open(payload?: TPayload) {
      owner?.openDialog(payload);
    },
    close(returnValue?: TReturn) {
      owner?.closeDialog(returnValue, 'imperative');
    },
    isOpen: () => owner?.isOpen() ?? false,
  };
}

@Directive({
  selector: '[uiDialog]',
  exportAs: 'uiDialog',
  providers: [{ provide: NATIVE_DIALOG_OWNER, useExisting: Dialog }],
})
export class Dialog implements NativeDialogOwner {
  protected readonly overlay = inject(NativeScriptOverlayHost);
  protected readonly role: 'dialog' | 'alertdialog' = 'dialog';

  readonly open = input<boolean | undefined, unknown>(undefined, {
    transform: (v) => (v === undefined ? undefined : booleanAttribute(v)),
  });
  readonly defaultOpen = input(false, { transform: booleanAttribute });
  readonly modal = input<boolean | 'trap-focus' | undefined>(true);
  readonly closeOnOutsidePress = input(true, { transform: booleanAttribute });
  readonly dismissible = input(true, { transform: booleanAttribute });
  readonly persistentElements = input<unknown>(undefined);
  readonly pendingAnnouncement = input<string | undefined>(undefined);
  readonly presentation = input<'dialog' | 'auto' | 'sheet' | undefined>('dialog');
  readonly controller = input<ReturnType<typeof createDialogController> | undefined>(undefined);
  readonly debug = input(false, { transform: booleanAttribute });
  readonly container = input<unknown>(undefined);

  readonly openChange = output<boolean>();
  readonly beforeOpenChange = output<DialogOpenChange>();
  readonly openChangeComplete = output<boolean>();
  readonly payloadChange = output<unknown>();
  readonly beforePayloadChange = output<DialogPayloadChange>();
  readonly dismissAttempt = output<{ reason: string }>();

  private readonly _internalOpen = signal(false);
  private readonly _payload = signal<unknown>(undefined);
  private _content: { template: TemplateRef<unknown>; vcr: ViewContainerRef; panelClass: readonly string[] } | null =
    null;
  private _surface: NativeScriptOverlaySurface | null = null;

  readonly isOpen = computed(() => this.open() ?? this._internalOpen());
  readonly state = computed(() => ({ open: this.isOpen(), payload: this._payload() }));
  readonly api = {
    open: (payload?: unknown) => this.openDialog(payload),
    close: (returnValue?: unknown) => this.closeDialog(returnValue, 'imperative'),
    toggle: () => (this.isOpen() ? this.closeDialog(undefined, 'imperative') : this.openDialog()),
  };

  constructor() {
    effect(() => {
      const ctrl = this.controller();
      ctrl?._attach(this);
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
        queueMicrotask(() => this.openDialog());
      }
    });
    inject(DestroyRef).onDestroy(() => {
      this.controller()?._attach(null);
      this._teardownSurface();
    });
  }

  registerContent(template: TemplateRef<unknown>, vcr: ViewContainerRef, panelClass: readonly string[]): void {
    this._content = { template, vcr, panelClass };
    if (this.isOpen() && !this._surface) this._mountSurface();
  }

  openDialog(payload?: unknown): void {
    if (this.isOpen()) return;
    if (payload !== undefined) {
      this._payload.set(payload);
      this.payloadChange.emit(payload);
    }
    const ev = makeOpenChange(true, 'trigger-press');
    this.beforeOpenChange.emit(ev);
    if (ev.defaultPrevented) return;
    if (this.open() === undefined) this._internalOpen.set(true);
    this._mountSurface();
    this.openChange.emit(true);
    this.openChangeComplete.emit(true);
  }

  closeDialog(returnValue?: unknown, reason = 'close-press'): void {
    if (!this.isOpen() && !this._surface) return;
    const ev = makeOpenChange(false, reason, returnValue);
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
    const { template, vcr, panelClass } = this._content;
    const allowOutside = this.closeOnOutsidePress() && this.dismissible();
    const surface = this.overlay.open({
      content: template,
      placement: { kind: 'center' },
      role: this.role,
      context: { open: true, payload: this._payload() },
      viewContainerRef: vcr,
      closeOnOutsidePress: allowOutside,
      closeOnEscape: this.dismissible(),
      panelClass,
    });
    this._surface = surface;
    surface.dismissals.subscribe((reason) => {
      if (reason === 'backdrop' && !allowOutside) {
        this.dismissAttempt.emit({ reason });
        return;
      }
      this.closeDialog(undefined, reason);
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

function makeOpenChange(value: boolean, reason: string, returnValue?: unknown): DialogOpenChange {
  const ev: DialogOpenChange = {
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
  selector: '[uiDialogTrigger]',
  exportAs: 'uiDialogTrigger',
  host: {
    '(tap)': 'onPress()',
    '(click)': 'onPress()',
  },
})
export class DialogTrigger {
  private readonly owner = inject(NATIVE_DIALOG_OWNER, { optional: true });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly payload = input<unknown>(undefined);
  readonly controller = input<ReturnType<typeof createDialogController> | undefined>(undefined);
  readonly state = computed(() => ({ open: this.owner?.isOpen() ?? false }));
  private _lastTap = 0;

  protected onPress(): void {
    if (this.disabled()) return;
    const now = Date.now();
    if (now - this._lastTap < 80) return;
    this._lastTap = now;
    const ctrl = this.controller();
    if (ctrl) ctrl.open(this.payload());
    else this.owner?.openDialog(this.payload());
  }
}

@Directive({
  selector: '[uiDialogBackdrop]',
  exportAs: 'uiDialogBackdrop',
})
export class DialogBackdrop {
  readonly state = signal({ open: false }).asReadonly();
}

@Directive({
  selector: '[uiDialogContent]',
  exportAs: 'uiDialogContent',
})
export class DialogContent {
  private readonly owner = inject(NATIVE_DIALOG_OWNER, { optional: true });
  private readonly template = inject(TemplateRef, { optional: true });
  private readonly vcr = inject(ViewContainerRef);

  readonly initialFocus = input<unknown>(undefined);
  readonly finalFocus = input<unknown>(undefined);
  readonly keepMounted = input(false, { transform: booleanAttribute });
  readonly uiDialogContent = input<unknown>(undefined);
  readonly state = computed(() => ({ open: this.owner?.isOpen() ?? false }));

  constructor() {
    if (this.template && this.owner) {
      this.owner.registerContent(this.template, this.vcr, ['ui-slot-dialog-content']);
    }
  }
}

@Directive({
  selector: '[uiDialogTitle]',
  exportAs: 'uiDialogTitle',
  host: { 'data-slot': 'dialog-title' },
})
export class DialogTitle {
  readonly state = signal({}).asReadonly();
}

@Directive({
  selector: '[uiDialogDescription]',
  exportAs: 'uiDialogDescription',
  host: { 'data-slot': 'dialog-description' },
})
export class DialogDescription {
  readonly state = signal({}).asReadonly();
}

@Directive({
  selector: '[uiDialogClose]',
  exportAs: 'uiDialogClose',
  host: {
    '(tap)': 'onPress()',
    '(click)': 'onPress()',
  },
})
export class DialogClose {
  private readonly owner = inject(NATIVE_DIALOG_OWNER, { optional: true });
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
    this.owner?.closeDialog(this.value(), 'close-press');
  }
}

@Directive({
  selector: '[uiDialogShortcut]',
  exportAs: 'uiDialogShortcut',
  host: { 'data-slot': 'dialog-shortcut' },
})
export class DialogShortcut {
  readonly shortcut = input<string | undefined>(undefined);
  readonly state = signal({}).asReadonly();
}
