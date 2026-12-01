---
title: Dialog
section: Components
order: 27
description: A modal dialog with a trigger, backdrop, header, footer and close buttons.
---

# Dialog

`uiDialog` sits on an `<ng-container>` and coordinates its trigger, backdrop and content. `*uiDialogContent` mounts the panel only while open.

```html live
<ng-container uiDialog>
  <button uiButton uiDialogTrigger variant="outline">Open dialog</button>
  <div *uiDialogBackdrop></div>
  <div *uiDialogContent>
    <div uiDialogHeader>
      <h3 uiDialogTitle>Edit profile</h3>
      <p uiDialogDescription>Make changes to your profile, then save.</p>
    </div>
    <div class="flex flex-col gap-1.5 py-2">
      <label uiLabel for="dialog-name">Name</label>
      <input uiInput id="dialog-name" placeholder="Sam Rivera" />
    </div>
    <div uiDialogFooter>
      <button uiButton variant="outline" uiDialogClose>Cancel</button>
      <button uiButton uiDialogClose>Save</button>
    </div>
  </div>
</ng-container>
```

`uiDialog` traps focus, locks scroll, restores focus on close, and closes on Escape, outside click or any `uiDialogClose` button.
