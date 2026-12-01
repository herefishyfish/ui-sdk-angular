---
title: Tooltip
section: Components
order: 38
description: A small label shown when you hover or focus an element.
---

# Tooltip

`uiTooltip` pairs a `uiTooltipTrigger` with `*uiTooltipContent`. Set `[delay]="0"` to show immediately on hover or focus.

```html live
<div class="flex gap-3">
  <ng-container uiTooltip [delay]="0">
    <button uiButton uiTooltipTrigger variant="outline">Hover me</button>
    <div *uiTooltipContent="{ side: 'top' }">Add to library</div>
  </ng-container>
  <ng-container uiTooltip [delay]="0">
    <button uiButton uiTooltipTrigger variant="outline">Bottom</button>
    <div *uiTooltipContent="{ side: 'bottom' }">Shown below</div>
  </ng-container>
</div>
```

`uiTooltip` also takes `closeDelay`, `disabled`, `toggleable` and `shortcut`.
