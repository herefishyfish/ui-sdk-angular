import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  Directive,
  effect,
  inject,
  input,
  NO_ERRORS_SCHEMA,
  numberAttribute,
  signal,
} from '@angular/core';

export type ToastType = 'default' | 'success' | 'info' | 'warning' | 'error' | 'loading';

export interface ToastActionOptions {
  readonly label: string;
  readonly onAction?: () => void;
}

export interface ToastOptions {
  readonly id?: string | number;
  readonly description?: string;
  readonly type?: ToastType;
  readonly duration?: number;
  readonly action?: ToastActionOptions;
  readonly dismissible?: boolean;
}

interface ToastEntry {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly type: ToastType;
  readonly duration: number;
  readonly action?: ToastActionOptions;
  readonly dismissible: boolean;
}

let nextToastId = 1;
const toastList = signal<readonly ToastEntry[]>([]);
const regions = signal<readonly ToastRegion[]>([]);

function addToast(title: string, options: ToastOptions = {}, typeOverride?: ToastType): string {
  const id = String(options.id ?? `toast-${nextToastId++}`);
  const type = typeOverride ?? options.type ?? 'default';
  const entry: ToastEntry = {
    id,
    title,
    description: options.description,
    type,
    duration: options.duration ?? (type === 'loading' ? Infinity : 4000),
    action: options.action,
    dismissible: options.dismissible !== false,
  };
  toastList.update((all) => [...all.filter((t) => t.id !== id), entry]);
  return id;
}

function dismissToast(id?: string | number): void {
  if (id === undefined) {
    toastList.set([]);
    return;
  }
  const key = String(id);
  toastList.update((all) => all.filter((t) => t.id !== key));
}

export interface ToastFn {
  (title: string, options?: ToastOptions): string;
  success(title: string, options?: ToastOptions): string;
  info(title: string, options?: ToastOptions): string;
  warning(title: string, options?: ToastOptions): string;
  error(title: string, options?: ToastOptions): string;
  loading(title: string, options?: ToastOptions): string;
  dismiss(id?: string | number): void;
}

export const toast: ToastFn = Object.assign(
  (title: string, options?: ToastOptions) => addToast(title, options),
  {
    success: (title: string, options?: ToastOptions) => addToast(title, options, 'success'),
    info: (title: string, options?: ToastOptions) => addToast(title, options, 'info'),
    warning: (title: string, options?: ToastOptions) => addToast(title, options, 'warning'),
    error: (title: string, options?: ToastOptions) => addToast(title, options, 'error'),
    loading: (title: string, options?: ToastOptions) => addToast(title, options, 'loading'),
    dismiss: (id?: string | number) => dismissToast(id),
  },
);

export function createToaster() {
  return toast;
}

/** Native toast stack for `<section uiToastRegion>`; renders Meridian-styled cards without DOM positioning. */
@Component({
  selector: '[uiToastRegion]',
  exportAs: 'uiToastRegion',
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'toast-region', class: 'flex flex-col' },
  template: `
    @if (visible().length) {
      <div class="flex flex-col gap-2 pt-3">
        @for (item of visible(); track item.id) {
          <div
            data-slot="toast"
            class="flex w-full flex-row items-center gap-3 rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-sm"
            (tap)="onTap(item)"
          >
            <div class="flex flex-1 flex-col gap-0.5">
              <span class="text-sm font-semibold text-popover-foreground">{{ item.title }}</span>
              @if (item.description) {
                <span class="text-xs text-muted-foreground">{{ item.description }}</span>
              }
            </div>
            @if (item.action; as act) {
              <button
                type="button"
                class="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                (tap)="onAction(item, act)"
              >
                {{ act.label }}
              </button>
            }
          </div>
        }
      </div>
    }
  `,
})
export class ToastRegion {
  readonly toaster = input<unknown>(undefined);
  readonly limit = input(3, { transform: numberAttribute });
  readonly placement = input<string | undefined>('bottom-right');
  readonly state = computed(() => ({ toasts: toastList() }));

  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly active = computed(() => regions()[0] === this);
  protected readonly visible = computed(() => (this.active() ? toastList().slice(-this.limit()) : []));

  constructor() {
    regions.update((all) => [...all, this]);
    effect(() => this.schedule(this.visible()));
    inject(DestroyRef).onDestroy(() => {
      this.timers.forEach((t) => clearTimeout(t));
      this.timers.clear();
      regions.update((all) => all.filter((r) => r !== this));
    });
  }

  protected onTap(item: ToastEntry): void {
    if (item.dismissible) dismissToast(item.id);
  }

  protected onAction(item: ToastEntry, act: ToastActionOptions): void {
    act.onAction?.();
    dismissToast(item.id);
  }

  private schedule(entries: readonly ToastEntry[]): void {
    const ids = new Set(entries.map((e) => e.id));
    for (const [id, timer] of this.timers) {
      if (!ids.has(id)) {
        clearTimeout(timer);
        this.timers.delete(id);
      }
    }
    for (const entry of entries) {
      if (this.timers.has(entry.id) || !Number.isFinite(entry.duration)) continue;
      this.timers.set(
        entry.id,
        setTimeout(() => {
          this.timers.delete(entry.id);
          dismissToast(entry.id);
        }, entry.duration),
      );
    }
  }
}

@Directive({ selector: '[uiToast]', exportAs: 'uiToast', host: { 'data-slot': 'toast' } })
export class Toast {
  readonly toast = input<unknown>(undefined);
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiToastTitle]', exportAs: 'uiToastTitle', host: { 'data-slot': 'toast-title' } })
export class ToastTitle {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiToastDescription]', exportAs: 'uiToastDescription', host: { 'data-slot': 'toast-description' } })
export class ToastDescription {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiToastAction]', exportAs: 'uiToastAction', host: { 'data-slot': 'toast-action' } })
export class ToastAction {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiToastClose]', exportAs: 'uiToastClose', host: { 'data-slot': 'toast-close' } })
export class ToastClose {
  readonly state = signal({}).asReadonly();
}
