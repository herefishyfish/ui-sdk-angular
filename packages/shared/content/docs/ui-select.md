---
title: Select
section: Components
order: 30
description: A select with a trigger, a popup list of items, groups and a separator.
---

# Select

`uiSelect` sits on an `<ng-container>` and coordinates `uiSelectTrigger`, `uiSelectValue` and `*uiSelectContent`.

```html live
<div class="flex flex-col gap-2">
  <ng-container uiSelect placeholder="Pick a fruit" (valueChange)="picked.textContent = '' + ($event ?? 'nothing')">
    <label uiSelectLabel>Fruit</label>
    <button uiSelectTrigger class="w-56">
      <span uiSelectValue></span>
      <span aria-hidden="true">▾</span>
    </button>
    <div *uiSelectContent>
      <div uiSelectGroup>
        <div uiSelectGroupLabel>Fruits</div>
        <div uiSelectItem value="apple">Apple <span *uiSelectItemIndicator>✓</span></div>
        <div uiSelectItem value="banana">Banana <span *uiSelectItemIndicator>✓</span></div>
        <div uiSelectItem value="cherry">Cherry <span *uiSelectItemIndicator>✓</span></div>
      </div>
    </div>
  </ng-container>
  <p class="text-sm">Picked: <span #picked data-testid="select-picked">nothing</span></p>
</div>
```

`uiSelect` supports typeahead, arrow keys, `multiple`, groups (`uiSelectGroup`, `uiSelectGroupLabel`, `uiSelectSeparator`) and controlled `[(value)]`. For a browser-native `<select>`, see `uiNativeSelect` on [More components](/docs/ui-more).
