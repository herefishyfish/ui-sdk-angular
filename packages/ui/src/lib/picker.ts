import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  Injectable,
  InjectionToken,
  input,
  linkedSignal,
  output,
  signal,
  ViewContainerRef,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideChevronDown, lucidePlus, lucideSearch, lucideX } from '@ng-icons/lucide';
import { Popover, PopoverContent, PopoverTrigger } from '@ui-sdk/angular/popover';
import { UiButtonImports, UiInputImports } from './primitives';

export interface UiPickerOption {
  readonly value: string;
  readonly label: string;
}

export type UiPickerValue = string | string[] | null;

export interface UiPickerRequest {
  readonly title: string;
  readonly options: readonly UiPickerOption[];
  readonly selected: readonly string[];
  readonly multiple: boolean;
  readonly allowAdd: boolean;
  readonly preserveOrder: boolean;
}

export type UiPickerResult =
  | { readonly kind: 'select'; readonly values: readonly string[] }
  | { readonly kind: 'add'; readonly label: string };

export interface UiPickerPanelRef {
  readonly request: UiPickerRequest;
  close(result?: UiPickerResult): void;
}

export const UI_PICKER_PANEL_REF = new InjectionToken<UiPickerPanelRef>('UI_PICKER_PANEL_REF');

/** Platform hook for presenting a full-screen picker on native; web uses @ui-sdk/angular/popover inline. */
@Injectable({ providedIn: 'root' })
export class UiPickerHost {
  open(_request: UiPickerRequest, _viewContainerRef: ViewContainerRef): Promise<UiPickerResult | undefined> | null {
    return null;
  }
}

@Component({
  selector: 'ui-picker-panel',
  imports: [NgIcon, UiButtonImports, UiInputImports],
  providers: [provideIcons({ lucideCheck, lucidePlus, lucideSearch, lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3 w-full' },
  template: `
    <div class="flex items-center justify-between gap-2">
      <span class="text-sm font-semibold text-foreground">{{ ref.request.title }}</span>
      @if (fullscreen()) {
        <div class="flex items-center gap-2">
          <button uiButton variant="ghost" size="sm" type="button" (click)="ref.close()">Cancel</button>
          @if (ref.request.multiple) {
            <button uiButton size="sm" type="button" (click)="commit()">Done</button>
          }
        </div>
      }
    </div>
    <div class="flex items-center gap-2 rounded-md border border-input bg-background px-2.5">
      <ng-icon name="lucideSearch" size="14" class="text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        class="h-8 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        [placeholder]="'Search ' + ref.request.title.toLowerCase()"
        [value]="query()"
        (input)="query.set(valueOf($event))"
      />
    </div>
    <div class="flex max-h-60 flex-col gap-0.5 overflow-y-auto" role="listbox" [attr.aria-label]="ref.request.title">
      @for (option of filtered(); track option.value) {
        <button
          type="button"
          role="option"
          [attr.aria-selected]="selectedSet().has(option.value)"
          class="flex w-full cursor-pointer items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-sm text-foreground hover:bg-accent hover:text-accent-foreground"
          (click)="choose(option.value)"
        >
          <span>{{ option.label }}</span>
          @if (selectedSet().has(option.value)) {
            <ng-icon name="lucideCheck" size="14" class="text-primary" aria-hidden="true" />
          }
        </button>
      } @empty {
        <p class="py-3 text-center text-xs text-muted-foreground">No matches</p>
      }
    </div>
    @if (ref.request.allowAdd) {
      @if (adding()) {
        <div class="flex items-center gap-2 border-t border-border pt-2">
          <input
            uiInput
            class="h-8 flex-1"
            placeholder="New option name"
            [value]="draft()"
            (input)="draft.set(valueOf($event))"
            (keydown.enter)="submitAdd()"
          />
          <button uiButton size="sm" type="button" [disabled]="!draft().trim()" (click)="submitAdd()">Add</button>
        </div>
      } @else {
        <button uiButton variant="outline" size="sm" type="button" class="w-full" (click)="startAdd()">
          <ng-icon name="lucidePlus" size="14" aria-hidden="true" />
          Add new
        </button>
      }
    }
  `,
})
export class UiPickerPanel {
  protected readonly ref = inject(UI_PICKER_PANEL_REF);
  readonly fullscreen = input(false, { transform: booleanAttribute });

  protected readonly query = signal('');
  protected readonly adding = signal(false);
  protected readonly draft = signal('');
  protected readonly selected = signal<readonly string[]>(this.ref.request.selected);
  protected readonly selectedSet = computed(() => new Set(this.selected()));

  protected readonly ordered = computed(() => {
    const options = this.ref.request.options;
    if (this.ref.request.preserveOrder) return options;
    const initial = new Set(this.ref.request.selected);
    return [...options.filter((o) => initial.has(o.value)), ...options.filter((o) => !initial.has(o.value))];
  });

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? this.ordered().filter((o) => o.label.toLowerCase().includes(q)) : this.ordered();
  });

  protected valueOf(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected choose(value: string): void {
    if (!this.ref.request.multiple) {
      this.ref.close({ kind: 'select', values: [value] });
      return;
    }
    const next = new Set(this.selected());
    if (next.has(value)) next.delete(value);
    else next.add(value);
    const values = [...next];
    this.selected.set(values);
    if (!this.fullscreen()) {
      this.ref.close({ kind: 'select', values });
    }
  }

  protected commit(): void {
    this.ref.close({ kind: 'select', values: this.selected() });
  }

  protected startAdd(): void {
    this.draft.set(this.query().trim());
    this.adding.set(true);
  }

  protected submitAdd(): void {
    const label = this.draft().trim();
    if (!label) return;
    this.ref.close({ kind: 'add', label });
  }
}

@Component({
  selector: 'ui-picker',
  imports: [NgIcon, Popover, PopoverTrigger, PopoverContent, UiButtonImports, UiInputImports],
  providers: [
    provideIcons({ lucideCheck, lucideChevronDown, lucidePlus, lucideSearch }),
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => UiPicker), multi: true },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'picker', class: 'inline-block w-full' },
  template: `
    <ng-container uiPopover [open]="open()" (openChange)="onOpenChange($event)">
      <button
        uiPopoverTrigger
        type="button"
        class="inline-flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm text-foreground shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50"
        [disabled]="isDisabled()"
        [attr.aria-label]="title() + ': ' + (displayLabel() || placeholder())"
        (click)="onTriggerClick($event)"
      >
        <span class="truncate" [class.text-muted-foreground]="!displayLabel()">
          {{ displayLabel() || placeholder() }}
        </span>
        <ng-icon name="lucideChevronDown" size="14" class="text-muted-foreground" aria-hidden="true" />
      </button>
      <div *uiPopoverContent class="w-72 p-3">
        <div class="flex flex-col gap-2.5">
          <div class="flex items-center gap-2 rounded-md border border-input bg-background px-2.5">
            <ng-icon name="lucideSearch" size="14" class="text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              data-testid="picker-search"
              class="h-8 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              [placeholder]="'Search ' + title().toLowerCase()"
              [value]="query()"
              (input)="query.set(valueOf($event))"
            />
          </div>
          <div class="flex max-h-56 flex-col gap-0.5 overflow-y-auto" role="listbox" [attr.aria-label]="title()">
            @for (option of filtered(); track option.value) {
              <button
                type="button"
                role="option"
                [attr.aria-selected]="selectedSet().has(option.value)"
                class="flex w-full cursor-pointer items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-sm text-foreground hover:bg-accent hover:text-accent-foreground"
                (click)="toggleOption(option.value)"
              >
                <span>{{ option.label }}</span>
                @if (selectedSet().has(option.value)) {
                  <ng-icon name="lucideCheck" size="14" class="text-primary" aria-hidden="true" />
                }
              </button>
            } @empty {
              <p class="py-3 text-center text-xs text-muted-foreground">No matches</p>
            }
          </div>
          @if (allowAdd()) {
            @if (adding()) {
              <div class="flex items-center gap-2 border-t border-border pt-2">
                <input
                  uiInput
                  class="h-8 flex-1"
                  placeholder="New option name"
                  [value]="draft()"
                  (input)="draft.set(valueOf($event))"
                  (keydown.enter)="submitAdd()"
                />
                <button uiButton size="sm" type="button" [disabled]="!draft().trim()" (click)="submitAdd()">Add</button>
              </div>
            } @else {
              <button uiButton variant="outline" size="sm" type="button" class="w-full" (click)="startAdd()">
                <ng-icon name="lucidePlus" size="14" aria-hidden="true" />
                Add new
              </button>
            }
          }
        </div>
      </div>
    </ng-container>
  `,
})
export class UiPicker implements ControlValueAccessor {
  private readonly host = inject(UiPickerHost);
  private readonly viewContainerRef = inject(ViewContainerRef);

  readonly title = input.required<string>();
  readonly options = input<readonly UiPickerOption[]>([]);
  readonly valueInput = input<UiPickerValue>(null, { alias: 'value' });
  readonly placeholder = input('Select');
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly allowAdd = input(false, { transform: booleanAttribute });
  readonly preserveOrder = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly valueChange = output<UiPickerValue>();
  readonly added = output<string>();

  readonly value = linkedSignal<UiPickerValue>(() => this.valueInput());
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  protected readonly open = signal(false);
  protected readonly query = signal('');
  protected readonly adding = signal(false);
  protected readonly draft = signal('');

  private readonly selectedList = computed<readonly string[]>(() => {
    const v = this.value();
    if (Array.isArray(v)) return v;
    return v ? [v] : [];
  });
  protected readonly selectedSet = computed(() => new Set(this.selectedList()));

  protected readonly displayLabel = computed(() => {
    const labels = this.selectedList()
      .map((val) => this.options().find((o) => o.value === val)?.label ?? val)
      .filter(Boolean);
    return labels.join(', ');
  });

  protected readonly ordered = computed(() => {
    const opts = this.options();
    if (this.preserveOrder()) return opts;
    const sel = this.selectedSet();
    return [...opts.filter((o) => sel.has(o.value)), ...opts.filter((o) => !sel.has(o.value))];
  });

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? this.ordered().filter((o) => o.label.toLowerCase().includes(q)) : this.ordered();
  });

  private onChange: (value: UiPickerValue) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: UiPickerValue): void {
    this.value.set(value ?? (this.multiple() ? [] : null));
  }

  registerOnChange(fn: (value: UiPickerValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  protected valueOf(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected onOpenChange(next: boolean): void {
    this.open.set(next);
    if (!next) {
      this.query.set('');
      this.adding.set(false);
      this.draft.set('');
      this.onTouched();
    }
  }

  protected onTriggerClick(event: Event): void {
    if (this.isDisabled()) return;
    const nativeResult = this.host.open(
      {
        title: this.title(),
        options: this.options(),
        selected: this.selectedList(),
        multiple: this.multiple(),
        allowAdd: this.allowAdd(),
        preserveOrder: this.preserveOrder(),
      },
      this.viewContainerRef,
    );
    if (nativeResult) {
      event.preventDefault();
      event.stopPropagation();
      this.open.set(false);
      void nativeResult.then((res) => {
        if (!res) return;
        if (res.kind === 'add') this.added.emit(res.label);
        else this.commitValues(res.values);
      });
    }
  }

  protected toggleOption(val: string): void {
    if (!this.multiple()) {
      this.commitValues([val]);
      this.open.set(false);
      return;
    }
    const next = new Set(this.selectedList());
    if (next.has(val)) next.delete(val);
    else next.add(val);
    this.commitValues([...next]);
  }

  protected startAdd(): void {
    this.draft.set(this.query().trim());
    this.adding.set(true);
  }

  protected submitAdd(): void {
    const label = this.draft().trim();
    if (!label) return;
    this.added.emit(label);
    this.adding.set(false);
    this.draft.set('');
    this.open.set(false);
  }

  private commitValues(values: readonly string[]): void {
    const next: UiPickerValue = this.multiple() ? [...values] : (values[0] ?? null);
    this.value.set(next);
    this.onChange(next);
    this.valueChange.emit(next);
  }
}

export const UiPickerImports = [UiPicker, UiPickerPanel] as const;
