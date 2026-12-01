---
title: More components
section: Components
order: 40
description: Toggle, toggle group, collapsible, hover card, kbd, spinner, breadcrumb, native select and alert dialog.
---

# More components

Smaller UI SDK and presentational components, one demo each. See [Native status](/docs/components#native-status).

## Toggle and toggle group

`uiToggle` is a button with pressed state. `uiToggleGroup` holds `uiToggle` buttons with arrow-key navigation.

```html live
<div class="flex flex-col gap-3">
  <button uiToggle aria-label="Bold" variant="outline">Bold</button>
  <div uiToggleGroup aria-label="Alignment">
    <button uiToggle variant="outline" value="left" aria-label="Left">Left</button>
    <button uiToggle variant="outline" value="center" aria-label="Center">Center</button>
    <button uiToggle variant="outline" value="right" aria-label="Right">Right</button>
  </div>
</div>
```

## Collapsible

`uiCollapsible` coordinates `uiCollapsibleTrigger` and `uiCollapsiblePanel`.

```html live
<div uiCollapsible class="flex max-w-sm flex-col gap-2">
  <button uiButton uiCollapsibleTrigger variant="outline">Toggle details</button>
  <div uiCollapsiblePanel class="text-sm">Hidden until the trigger is pressed.</div>
</div>
```

## Hover card

`uiHoverCard` opens its content while the pointer is over the trigger or focus lands on it.

```html live
<ng-container uiHoverCard [delay]="0">
  <a uiButton variant="link" uiHoverCardTrigger href="/docs/introduction">@nativescript</a>
  <div *uiHoverCardContent class="w-64">
    <p class="text-sm">Shown on hover or focus of the trigger.</p>
  </div>
</ng-container>
```

## Kbd and spinner

`uiKbd` styles a key. `ui-spinner` is a loading indicator.

```html live
<div class="flex items-center gap-4">
  <span class="text-sm">Press <kbd uiKbd>Ctrl</kbd> + <kbd uiKbd>K</kbd></span>
  <ui-spinner />
</div>
```

## Breadcrumb

The breadcrumb parts are attributes on `nav`, `ol` and `li`.

```html live
<nav uiBreadcrumb>
  <ol uiBreadcrumbList>
    <li uiBreadcrumbItem><span uiBreadcrumbLink>Home</span></li>
    <li uiBreadcrumbSeparator></li>
    <li uiBreadcrumbItem><span uiBreadcrumbLink>Components</span></li>
    <li uiBreadcrumbSeparator></li>
    <li uiBreadcrumbItem><span uiBreadcrumbPage>More</span></li>
  </ol>
</nav>
```

## Native select

`uiNativeSelect` styles the browser's own `<select>`.

```html live
<div class="flex max-w-xs flex-col gap-1.5">
  <label uiLabel for="native-colour">Colour</label>
  <select uiNativeSelect id="native-colour">
    <option uiNativeSelectOption value="cobalt">Cobalt</option>
    <option uiNativeSelectOption value="alabaster">Alabaster</option>
  </select>
</div>
```

## Alert dialog

`uiAlertDialog` asks the user to confirm an action. It has the `alertdialog` role and an outside click does not close it.

```html live
<ng-container uiAlertDialog>
  <button uiButton uiAlertDialogTrigger variant="outline">Delete account</button>
  <div *uiAlertDialogBackdrop></div>
  <div *uiAlertDialogContent>
    <div uiAlertDialogHeader>
      <h3 uiAlertDialogTitle>Are you sure?</h3>
      <p uiAlertDialogDescription>This cannot be undone.</p>
    </div>
    <div uiAlertDialogFooter>
      <button uiButton uiAlertDialogClose variant="outline">Cancel</button>
      <button uiButton uiAlertDialogClose variant="destructive">Continue</button>
    </div>
  </div>
</ng-container>
```
