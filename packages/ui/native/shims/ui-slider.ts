import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  effect,
  inject,
  input,
  NO_ERRORS_SCHEMA,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { registerElement } from '@nativescript/angular';
import { Slider as NativeSliderWidget } from '@nativescript-community/ui-slider';
import type { EventData, PropertyChangeData, View } from '@nativescript/core';

registerElement('ui-native-slider', () => NativeSliderWidget);

export function createSliderController() {
  return {};
}

/**
 * Native replacement for `@ui-sdk/angular/slider`: renders @nativescript-community/ui-slider (Material Slider on
 * Android, UISlider on iOS) instead of DOM pointer-drag measurement. Supports single values and two-thumb ranges.
 */
@Component({
  selector: '[uiSlider]',
  exportAs: 'uiSlider',
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'slider', class: 'flex w-full flex-col gap-2' },
  template: `
    @if (isRange()) {
      <div class="flex w-full flex-col gap-1">
        <ui-native-slider
          class="native-slider w-full"
          [minValue]="min()"
          [maxValue]="max()"
          [stepSize]="step()"
          [value]="rangeStart()"
          [isEnabled]="!disabled()"
          (loaded)="hideTicks($event)"
          (valueChange)="onRangeChange(0, $event)"
        />
        <ui-native-slider
          class="native-slider w-full"
          [minValue]="min()"
          [maxValue]="max()"
          [stepSize]="step()"
          [value]="rangeEnd()"
          [isEnabled]="!disabled()"
          (loaded)="hideTicks($event)"
          (valueChange)="onRangeChange(1, $event)"
        />
      </div>
    } @else {
      <ui-native-slider
        class="native-slider w-full"
        [minValue]="min()"
        [maxValue]="max()"
        [stepSize]="step()"
        [value]="singleValue()"
        [isEnabled]="!disabled()"
        (loaded)="hideTicks($event)"
        (valueChange)="onSingleChange($event)"
      />
    }
  `,
})
export class Slider {
  readonly value = input<number | readonly number[] | undefined>(undefined);
  readonly defaultValue = input<number | readonly number[] | undefined>(undefined);
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  readonly controller = input<unknown>(undefined);
  readonly debug = input(false, { transform: booleanAttribute });

  readonly valueChange = output<number | number[]>();
  readonly valueCommit = output<number | number[]>();

  private readonly _internal = signal<number | readonly number[]>(0);
  private _initialized = false;

  readonly current = computed(() => this.value() ?? this._internal());
  readonly isRange = computed(() => Array.isArray(this.current()));
  readonly singleValue = computed(() => {
    const v = this.current();
    return Array.isArray(v) ? (v[0] ?? this.min()) : v;
  });
  readonly rangeStart = computed(() => {
    const v = this.current();
    return Array.isArray(v) ? (v[0] ?? this.min()) : this.min();
  });
  readonly rangeEnd = computed(() => {
    const v = this.current();
    return Array.isArray(v) ? (v[1] ?? this.max()) : this.max();
  });
  readonly state = computed(() => ({
    value: this.current(),
    disabled: this.disabled(),
    min: this.min(),
    max: this.max(),
  }));

  constructor() {
    effect(() => {
      if (this._initialized) return;
      const initial = this.value() ?? this.defaultValue();
      if (initial !== undefined) {
        this._initialized = true;
        this._internal.set(initial);
      }
    });
  }

  protected hideTicks(event: EventData): void {
    const native = (event.object as View).android as { setTickVisible?: (visible: boolean) => void } | undefined;
    native?.setTickVisible?.(false);
  }

  protected onSingleChange(event: PropertyChangeData): void {
    const next = Number(event.value);
    if (!Number.isFinite(next) || next === this.singleValue()) return;
    if (this.value() === undefined) this._internal.set(next);
    this.valueChange.emit(next);
    this.valueCommit.emit(next);
  }

  protected onRangeChange(index: 0 | 1, event: PropertyChangeData): void {
    const raw = Number(event.value);
    if (!Number.isFinite(raw)) return;
    const prev = this.current();
    const pair: [number, number] = Array.isArray(prev)
      ? [prev[0] ?? this.min(), prev[1] ?? this.max()]
      : [this.min(), this.max()];
    if (pair[index] === raw) return;
    const next: [number, number] =
      index === 0 ? [Math.min(raw, pair[1]), pair[1]] : [pair[0], Math.max(raw, pair[0])];
    if (this.value() === undefined) this._internal.set(next);
    this.valueChange.emit(next);
    this.valueCommit.emit(next);
  }
}

@Directive({ selector: '[uiSliderControl]', exportAs: 'uiSliderControl' })
export class SliderControl {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSliderTrack]', exportAs: 'uiSliderTrack' })
export class SliderTrack {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSliderIndicator]', exportAs: 'uiSliderIndicator' })
export class SliderIndicator {
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSliderThumb]', exportAs: 'uiSliderThumb' })
export class SliderThumb {
  readonly index = input(0, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly state = signal({}).asReadonly();
}

@Directive({ selector: '[uiSliderValue]', exportAs: 'uiSliderValue' })
export class SliderValue {
  private readonly owner = inject(Slider, { optional: true });
  readonly state = computed(() => ({ value: this.owner?.current() ?? 0 }));
}
