---
title: Form controls
section: Components
order: 24
description: Input, label, textarea, checkbox, switch and radio group built on @ui-sdk/angular.
---

# Form controls

UI SDK attaches headless behavior directly to native elements and buttons (`uiInput`, `uiTextarea`, `uiLabel`, `uiCheckbox`, `uiSwitch`, `uiRadioGroup`).

## Input, label and textarea

`uiInput` and `uiTextarea` are directives on native `<input>` and `<textarea>` elements. `uiLabel` goes on a `<label>`.

```html live
<div class="flex max-w-sm flex-col gap-3">
  <div class="flex flex-col gap-1.5">
    <label uiLabel for="demo-email">Email</label>
    <input uiInput id="demo-email" type="email" placeholder="you@example.com" />
  </div>
  <div class="flex flex-col gap-1.5">
    <label uiLabel for="demo-notes">Notes</label>
    <textarea uiTextarea id="demo-notes" placeholder="Write something"></textarea>
  </div>
</div>
```

## Checkbox

`uiCheckbox` manages checked and indeterminate state and syncs a hidden native input. Export it with `#terms="uiCheckbox"` and read `terms.state().checked`.

```html live
<div class="flex items-center gap-2">
  <button uiCheckbox #terms="uiCheckbox" aria-label="Accept terms">
    <span *uiCheckboxIndicator>✓</span>
  </button>
  <span class="text-sm">{{ terms.state().checked ? 'Terms accepted' : 'Terms not accepted' }}</span>
</div>
```

## Switch

`uiSwitch` exposes `checked`, `defaultChecked`, `checkedChange`, `disabled` and `state()`.

```html live
<div class="flex items-center gap-2">
  <button uiSwitch #notify="uiSwitch" aria-label="Notifications">
    <span uiSwitchThumb></span>
  </button>
  <span class="text-sm">Notifications are {{ notify.state().checked ? 'on' : 'off' }}</span>
</div>
```

## Radio group

`uiRadioGroup` holds `uiRadio` items with roving tabindex and arrow-key navigation.

```html live
<div uiRadioGroup defaultValue="comfortable" class="flex flex-col gap-2" aria-label="Density">
  <label uiLabel class="cursor-pointer">
    <button uiRadio value="compact"><span *uiRadioIndicator></span></button>
    Compact
  </label>
  <label uiLabel class="cursor-pointer">
    <button uiRadio value="comfortable"><span *uiRadioIndicator></span></button>
    Comfortable
  </label>
  <label uiLabel class="cursor-pointer">
    <button uiRadio value="spacious"><span *uiRadioIndicator></span></button>
    Spacious
  </label>
</div>
```
