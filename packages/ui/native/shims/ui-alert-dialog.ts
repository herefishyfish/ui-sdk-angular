import { booleanAttribute, computed, Directive, inject, input, output, signal, TemplateRef, ViewContainerRef } from '@angular/core';
import { confirm as nativeConfirm } from '@nativescript-community/ui-dialogs';
import {
  createDialogController,
  Dialog,
  type DialogOpenChange,
  type DialogPayloadChange,
  NATIVE_DIALOG_OWNER,
} from './ui-dialog';

export type AlertDialogOpenChange = DialogOpenChange;
export type AlertDialogPayloadChange = DialogPayloadChange;

export const createAlertDialogController = createDialogController;

export async function confirm(options?: string | { title?: string; message?: string; okButtonText?: string; cancelButtonText?: string }): Promise<boolean> {
  if (typeof options === 'string') return Boolean(await nativeConfirm({ message: options }));
  return Boolean(await nativeConfirm(options ?? {}));
}

export function createConfirm() {
  return { confirm };
}

@Directive({
  selector: '[uiAlertDialog]',
  exportAs: 'uiAlertDialog',
  providers: [{ provide: NATIVE_DIALOG_OWNER, useExisting: AlertDialog }],
})
export class AlertDialog extends Dialog {
  protected override readonly role: 'dialog' | 'alertdialog' = 'alertdialog';
  override readonly closeOnOutsidePress = input(false, { transform: booleanAttribute });
}

@Directive({
  selector: '[uiAlertDialogTrigger]',
  exportAs: 'uiAlertDialogTrigger',
  host: {
    '(tap)': 'onPress()',
    '(click)': 'onPress()',
  },
})
export class AlertDialogTrigger {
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
  selector: '[uiAlertDialogBackdrop]',
  exportAs: 'uiAlertDialogBackdrop',
})
export class AlertDialogBackdrop {
  readonly state = signal({ open: false }).asReadonly();
}

@Directive({
  selector: '[uiAlertDialogContent]',
  exportAs: 'uiAlertDialogContent',
})
export class AlertDialogContent {
  private readonly owner = inject(NATIVE_DIALOG_OWNER, { optional: true });
  private readonly template = inject(TemplateRef, { optional: true });
  private readonly vcr = inject(ViewContainerRef);

  readonly initialFocus = input<unknown>(undefined);
  readonly finalFocus = input<unknown>(undefined);
  readonly keepMounted = input(false, { transform: booleanAttribute });
  readonly uiAlertDialogContent = input<unknown>(undefined);
  readonly state = computed(() => ({ open: this.owner?.isOpen() ?? false }));

  constructor() {
    if (this.template && this.owner) {
      this.owner.registerContent(this.template, this.vcr, ['ui-slot-alert-dialog-content']);
    }
  }
}

@Directive({
  selector: '[uiAlertDialogTitle]',
  exportAs: 'uiAlertDialogTitle',
  host: { 'data-slot': 'alert-dialog-title' },
})
export class AlertDialogTitle {
  readonly state = signal({}).asReadonly();
}

@Directive({
  selector: '[uiAlertDialogDescription]',
  exportAs: 'uiAlertDialogDescription',
  host: { 'data-slot': 'alert-dialog-description' },
})
export class AlertDialogDescription {
  readonly state = signal({}).asReadonly();
}

@Directive({
  selector: '[uiAlertDialogClose]',
  exportAs: 'uiAlertDialogClose',
  host: {
    '(tap)': 'onPress()',
    '(click)': 'onPress()',
  },
})
export class AlertDialogClose {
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
  selector: '[uiAlertDialogShortcut]',
  exportAs: 'uiAlertDialogShortcut',
  host: { 'data-slot': 'alert-dialog-shortcut' },
})
export class AlertDialogShortcut {
  readonly shortcut = input<string | undefined>(undefined);
  readonly state = signal({}).asReadonly();
}
