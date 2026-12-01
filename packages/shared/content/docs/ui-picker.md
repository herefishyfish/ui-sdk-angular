---
title: Picker
section: Components
order: 31
description: A form field that opens a searchable list of options, for one value or several.
---

# Picker

`ui-picker` is a form field backed by `@ui-sdk/angular/popover` on the web and `NativeScriptPickerHost` on native. Give it a `title` and `options`, each a `value` and a `label`.

```html live
<div class="flex max-w-sm flex-col gap-2">
  <ui-picker
    #fruit
    title="Fruit"
    placeholder="Choose a fruit"
    [options]="[
      { value: 'apple', label: 'Apple' },
      { value: 'apricot', label: 'Apricot' },
      { value: 'avocado', label: 'Avocado' },
      { value: 'banana', label: 'Banana' },
      { value: 'blackberry', label: 'Blackberry' },
      { value: 'blueberry', label: 'Blueberry' },
      { value: 'cherry', label: 'Cherry' },
      { value: 'coconut', label: 'Coconut' },
      { value: 'fig', label: 'Fig' },
      { value: 'grape', label: 'Grape' },
      { value: 'kiwi', label: 'Kiwi' },
      { value: 'lemon', label: 'Lemon' },
      { value: 'mango', label: 'Mango' },
      { value: 'orange', label: 'Orange' },
      { value: 'peach', label: 'Peach' },
      { value: 'pear', label: 'Pear' },
      { value: 'pineapple', label: 'Pineapple' },
      { value: 'strawberry', label: 'Strawberry' },
      { value: 'watermelon', label: 'Watermelon' }
    ]"
  />
  <p class="text-sm">Value: {{ fruit.value() ?? 'none' }}</p>
</div>
```

One choice closes the list. Set `preserveOrder` to keep the order you gave.

## Several values

With `multiple`, choosing an option toggles it. The value is an array, and the field lists the labels.

```html live
<div class="flex max-w-sm flex-col gap-2">
  <ui-picker
    #toppings
    title="Toppings"
    multiple
    [value]="['cheese']"
    [options]="[
      { value: 'cheese', label: 'Cheese' },
      { value: 'mushroom', label: 'Mushroom' },
      { value: 'olive', label: 'Olive' },
      { value: 'onion', label: 'Onion' },
      { value: 'pepper', label: 'Pepper' }
    ]"
  />
  <p class="text-sm">Value: {{ toppings.value() }}</p>
</div>
```

## Add an option

With `allowAdd`, the list ends in an "Add new" button. It asks for a name and emits it as `added`.

```html live
<div class="flex max-w-sm flex-col gap-2">
  <ui-picker
    title="Field"
    allowAdd
    [options]="[
      { value: 'north', label: 'North paddock' },
      { value: 'river', label: 'River flats' }
    ]"
    (added)="added.textContent = 'Added: ' + $event"
  />
  <p class="text-sm" #added>Added: nothing yet</p>
</div>
```

## Forms

`ui-picker` implements Angular's `ControlValueAccessor`, so it works with `ngModel` and reactive forms. `provideUiSdkNativeScript()` replaces `UiPickerHost` with `NativeScriptPickerHost` (`packages/ui/native/ui/picker-host.ts`) so the picker opens full screen on native.
