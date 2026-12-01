---
title: Sheet
section: Components
order: 34
description: A panel that slides in from an edge of the screen using uiDrawer.
---

# Sheet

Side sheets use `@ui-sdk/angular/drawer` with `side` set to `right`, `left`, `top` or `bottom`.

```html live
<ng-container uiDrawer side="right">
  <button uiButton uiDrawerTrigger variant="outline">Open sheet</button>
  <div *uiDrawerBackdrop></div>
  <div *uiDrawerContent>
    <div uiDrawerHeader>
      <h3 uiDrawerTitle>Edit profile</h3>
      <p uiDrawerDescription>Make changes to your profile here.</p>
    </div>
    <div class="flex flex-col gap-1.5">
      <label uiLabel for="sheet-name">Name</label>
      <input uiInput id="sheet-name" placeholder="Sam Rivera" />
    </div>
    <div uiDrawerFooter>
      <button uiButton uiDrawerClose>Save changes</button>
    </div>
  </div>
</ng-container>
```

Escape, clicking the backdrop, swiping toward the edge or pressing `uiDrawerClose` closes the sheet.
