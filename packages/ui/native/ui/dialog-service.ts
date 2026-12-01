import { inject, Injectable, Injector, type Type } from '@angular/core';
import {
  UI_DIALOG_CONTEXT,
  type UiDialogOpenOptions,
  type UiDialogRef,
  type UiDialogService,
} from '@ui-sdk-angular/ui';
import { Subject } from 'rxjs';
import { NativeScriptOverlayHost } from './overlay-host';

/** NativeScript implementation of UiDialogService backed by NativeScriptOverlayHost. */
@Injectable({ providedIn: 'root' })
export class NativeScriptDialogService implements Pick<UiDialogService, 'open'> {
  private readonly _overlay = inject(NativeScriptOverlayHost);
  private readonly _injector = inject(Injector);

  open<TResult = unknown, TContext extends Record<string, unknown> = Record<string, unknown>>(
    component: Type<unknown>,
    options: UiDialogOpenOptions<TContext> = {},
  ): UiDialogRef<TResult> {
    const closed = new Subject<TResult | undefined>();
    let finished = false;
    let surface: ReturnType<NativeScriptOverlayHost['open']> | undefined;

    const finish = (result?: TResult) => {
      if (finished) return;
      finished = true;
      surface?.dispose();
      closed.next(result);
      closed.complete();
    };

    const contextValue = {
      ...(options.context ?? {}),
      close: (result?: TResult) => finish(result),
    };

    const injector = Injector.create({
      parent: this._injector,
      providers: [{ provide: UI_DIALOG_CONTEXT, useValue: contextValue }],
    });

    surface = this._overlay.open({
      content: component,
      placement: { kind: 'center' },
      role: 'dialog',
      injector,
      panelClass: [
        'ui-slot-dialog-content',
        ...(options.hostClass ? options.hostClass.split(/\s+/).filter(Boolean) : []),
      ],
    });
    surface.dismissals.subscribe(() => finish(undefined));
    surface.detached.subscribe(() => finish(undefined));

    return {
      closed$: closed.asObservable(),
      close: (result?: TResult) => finish(result),
    };
  }
}
