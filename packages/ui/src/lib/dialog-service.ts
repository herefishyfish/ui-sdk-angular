import { NgComponentOutlet } from '@angular/common';
import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  Injectable,
  InjectionToken,
  Injector,
  type Type,
  createComponent,
  inject,
  signal,
} from '@angular/core';
import { Dialog, DialogBackdrop, DialogContent } from '@ui-sdk/angular/dialog';
import { Observable, Subject } from 'rxjs';

export const UI_DIALOG_CONTEXT = new InjectionToken<unknown>('UI_DIALOG_CONTEXT');

export interface UiDialogRef<TResult = unknown> {
  readonly closed$: Observable<TResult | undefined>;
  close(result?: TResult): void;
}

export interface UiDialogOpenOptions<TContext = unknown> {
  readonly context?: TContext;
  readonly hostClass?: string;
}

export function injectUiDialogContext<TContext = unknown>(): TContext {
  return inject(UI_DIALOG_CONTEXT) as TContext;
}

@Component({
  selector: 'ui-dialog-host',
  imports: [NgComponentOutlet, Dialog, DialogBackdrop, DialogContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container uiDialog [open]="open()" (openChange)="onOpenChange($event)">
      <div *uiDialogBackdrop></div>
      <div *uiDialogContent [class]="hostClass()">
        @if (component(); as cmp) {
          <ng-container *ngComponentOutlet="cmp; injector: contentInjector()" />
        }
      </div>
    </ng-container>
  `,
})
class UiDialogHost {
  readonly open = signal(true);
  readonly component = signal<Type<unknown> | null>(null);
  readonly contentInjector = signal<Injector | undefined>(undefined);
  readonly hostClass = signal('');
  onDismiss: (() => void) | undefined;

  protected onOpenChange(next: boolean): void {
    this.open.set(next);
    if (!next) this.onDismiss?.();
  }
}

/** Programmatic dialog opener backed by @ui-sdk/angular/dialog. */
@Injectable({ providedIn: 'root' })
export class UiDialogService {
  private readonly appRef = inject(ApplicationRef);
  private readonly envInjector = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);

  open<TResult = unknown, TContext extends Record<string, unknown> = Record<string, unknown>>(
    component: Type<unknown>,
    options: UiDialogOpenOptions<TContext> = {},
  ): UiDialogRef<TResult> {
    const closed = new Subject<TResult | undefined>();
    let finished = false;
    let hostElement: HTMLElement | null = null;
    const hostRef = createComponent(UiDialogHost, {
      environmentInjector: this.envInjector,
      elementInjector: this.injector,
    });

    const cleanup = (result?: TResult) => {
      if (finished) return;
      finished = true;
      hostRef.instance.open.set(false);
      this.appRef.detachView(hostRef.hostView);
      hostRef.destroy();
      hostElement?.remove();
      closed.next(result);
      closed.complete();
    };

    const ref: UiDialogRef<TResult> = {
      closed$: closed.asObservable(),
      close: (result?: TResult) => cleanup(result),
    };

    const contextValue = {
      ...(options.context ?? {}),
      close: (result?: TResult) => cleanup(result),
    };

    const contentInjector = Injector.create({
      parent: this.injector,
      providers: [{ provide: UI_DIALOG_CONTEXT, useValue: contextValue }],
    });

    hostRef.instance.component.set(component);
    hostRef.instance.contentInjector.set(contentInjector);
    hostRef.instance.hostClass.set(options.hostClass ?? '');
    hostRef.instance.onDismiss = () => cleanup(undefined);

    if (typeof document !== 'undefined' && document.body) {
      hostElement = hostRef.location.nativeElement as HTMLElement;
      document.body.appendChild(hostElement);
    }
    this.appRef.attachView(hostRef.hostView);
    hostRef.changeDetectorRef.detectChanges();

    return ref;
  }
}
