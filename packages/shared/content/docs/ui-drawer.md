---
title: Drawer
section: Components
order: 35
description: A drawer that opens from the bottom edge by default, with a grab handle.
---

# Drawer

`uiDrawer` opens from the bottom edge by default (`side="bottom"`) and supports swipe-to-dismiss, snap points and `uiDrawerHandle`.

```html live
<ng-container uiDrawer>
  <button uiButton uiDrawerTrigger variant="outline">Open drawer</button>
  <div *uiDrawerBackdrop></div>
  <div *uiDrawerContent>
    <div uiDrawerHandle></div>
    <div uiDrawerHeader>
      <h3 uiDrawerTitle>Move goal</h3>
      <p uiDrawerDescription>Set your daily activity goal.</p>
    </div>
    <div uiDrawerFooter>
      <button uiButton uiDrawerClose value="submitted">Submit</button>
      <button uiButton uiDrawerClose variant="outline">Cancel</button>
    </div>
  </div>
</ng-container>
```

Use [Sheet](/docs/ui-sheet) (`side="right"` or `side="left"`) for a side panel, and `uiDrawer` for a bottom drawer with a grab handle.
