---
title: Dropdown menu
section: Components
order: 33
description: A menu opened from a button, with items, groups, shortcuts, checkboxes and separators.
---

# Dropdown menu

`uiMenu` coordinates `uiMenuTrigger`, `*uiMenuContent` and its items, groups, shortcuts and separators.

```html live
<ng-container uiMenu>
  <button uiButton uiMenuTrigger variant="outline">Open menu</button>
  <div *uiMenuContent class="w-56">
    <div uiMenuGroup>
      <div uiMenuGroupLabel>My account</div>
      <div uiMenuItem value="profile" shortcut="mod+p">
        Profile <span uiMenuShortcut></span>
      </div>
      <div uiMenuItem value="settings">Settings</div>
    </div>
    <div uiMenuSeparator></div>
    <div uiMenuItem value="logout" destructive>Log out</div>
  </div>
</ng-container>
```

Items support `destructive`, `disabled`, `shortcut` and `(select)`. Checkbox (`uiMenuCheckboxItem`), radio (`uiMenuRadioGroup`, `uiMenuRadioItem`) and submenu (`uiMenuSub`) directives come from `@ui-sdk/angular/menu`.
