---
title: Popover
section: Components
order: 32
description: A floating panel anchored to a trigger button.
---

# Popover

`uiPopover` coordinates `uiPopoverTrigger` and `*uiPopoverContent`. Click the trigger to open it. Escape or an outside click closes it.

```html live
<ng-container uiPopover>
  <button uiButton uiPopoverTrigger variant="outline">Open popover</button>
  <div *uiPopoverContent class="flex w-72 flex-col gap-3">
    <div class="flex flex-col gap-1">
      <p uiPopoverTitle class="text-sm font-semibold">Dimensions</p>
      <p uiPopoverDescription class="text-xs text-muted-foreground">Set the dimensions for the layer.</p>
    </div>
    <div class="flex flex-col gap-1.5">
      <label uiLabel for="popover-width">Width</label>
      <input uiInput id="popover-width" defaultValue="100%" />
    </div>
  </div>
</ng-container>
```

`uiPopoverContent` takes `side`, `align`, `sideOffset`, `alignOffset` and `keepMounted`.
