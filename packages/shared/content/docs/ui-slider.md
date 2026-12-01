---
title: Slider
section: Components
order: 31
description: A slider with a track, indicator and thumbs, driven by the keyboard or pointer.
---

# Slider

`uiSlider` takes `defaultValue` or `[(value)]` (a number for one thumb, or an array of numbers for a range), plus `min`, `max` and `step`.

```html live
<div class="flex max-w-sm flex-col gap-3">
  <div uiSlider [defaultValue]="40" [min]="0" [max]="100" [step]="5" (valueChange)="level.textContent = '' + $event">
    <div uiSliderControl>
      <div uiSliderTrack>
        <div uiSliderIndicator></div>
        <div uiSliderThumb aria-label="Volume"></div>
      </div>
    </div>
  </div>
  <p class="text-sm">Value: <span #level data-testid="slider-value">40</span></p>
</div>
```

## Range

Two values make two thumbs.

```html live
<div class="max-w-sm">
  <div uiSlider [defaultValue]="[20, 70]" [min]="0" [max]="100">
    <div uiSliderControl>
      <div uiSliderTrack>
        <div uiSliderIndicator></div>
        <div uiSliderThumb [index]="0" aria-label="Minimum price"></div>
        <div uiSliderThumb [index]="1" aria-label="Maximum price"></div>
      </div>
    </div>
  </div>
</div>
```
