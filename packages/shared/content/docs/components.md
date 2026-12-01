---
title: Components overview
section: Components
order: 20
description: UI SDK components with live examples, and how each one runs on native.
---

# Components

These pages show the **UI SDK** (`@ui-sdk/angular` + `@ui-sdk/core`) components and styled directives that live in `packages/ui`. Build new UI with them. They are plain HTML elements with Angular directives, styled with Tailwind classes and the shared theme tokens.

Every example is a real Angular template. The code in the Code tab is the code that renders in the Preview tab, compiled at run time against the UI SDK directives in this workspace. That happens in your browser on the web, and on the device in the native app.

## How it works

The UI layer has two parts in this workspace:

| Layer | Import | What it does |
| --- | --- | --- |
| **UI SDK** | `@ui-sdk/angular/*`, `@ui-sdk/core/*` | Published headless behavior primitives from npm (`ui-sdk.dev`). They handle ARIA attributes, keyboard navigation, focus, selection, popups and dismissal. |
| **Theme & helpers** | `@ui-sdk-angular/ui` | Meridian cobalt/alabaster `[data-slot]` styling in `packages/ui/styles/`, variant/size companions (`UiButtonImports`, `UiInputImports`, etc.), and presentational directives (`uiCard`, `uiBadge`, `uiAlert`, `uiTable`, `uiPicker`, `uiChart`). |

A UI SDK component is an attribute directive on an element you already know:

```html
<button uiButton variant="outline">A button element with the uiButton directive</button>
```

Variants, such as `variant="outline"`, are reflected to `data-variant` and styled through `packages/ui/styles/ui-theme.css`. Colours come from the tokens in `packages/ui/styles/tokens.css`, so every component follows [Theming](/docs/theming) and dark mode.

## Pages

| Page | Components |
| --- | --- |
| [Button](/docs/ui-button) | `uiButton` |
| [Badge](/docs/ui-badge) | `uiBadge` |
| [Card](/docs/ui-card) | `uiCard` and its parts |
| [Form controls](/docs/ui-form-controls) | `uiInput`, `uiLabel`, `uiTextarea`, `uiCheckbox`, `uiSwitch`, `uiRadioGroup` |
| [Tabs](/docs/ui-tabs) | `uiTabs` and its parts |
| [Accordion](/docs/ui-accordion) | `uiAccordion` and its parts |
| [Dialog](/docs/ui-dialog) | `uiDialog` and its parts |
| [Alert](/docs/ui-alert) | `uiAlert` |
| [Progress, skeleton, avatar and separator](/docs/ui-feedback) | `uiProgress`, `uiSkeleton`, `uiAvatar`, `uiSeparator` |
| [Picker](/docs/ui-picker) | `ui-picker` |
| [Select](/docs/ui-select) | `uiSelect` and its parts |
| [Slider](/docs/ui-slider) | `uiSlider` and its parts |
| [Popover](/docs/ui-popover) | `uiPopover` and its parts |
| [Dropdown menu](/docs/ui-dropdown-menu) | `uiMenu` and its parts |
| [Sheet](/docs/ui-sheet) | `uiDrawer` (`side="left\|right\|top\|bottom"`) |
| [Drawer](/docs/ui-drawer) | `uiDrawer` with `uiDrawerHandle` |
| [Table](/docs/ui-table) | `uiTable` and its parts |
| [Calendar](/docs/ui-calendar) | `uiCalendar` and its parts |
| [Tooltip](/docs/ui-tooltip) | `uiTooltip` and its parts |
| [Toast](/docs/ui-sonner) | `uiToastRegion` and `toast()` |
| [More components](/docs/ui-more) | toggle, toggle group, collapsible, hover card, kbd, spinner, breadcrumb, native select, alert dialog |

## Native status

The native app renders these pages too, and compiles each demo on the device against the same `@ui-sdk-angular/ui` directives.

| Component | Android | Notes |
| --- | --- | --- |
| [Button](/docs/ui-button) | Works | A link styled as a button navigates. |
| [Badge](/docs/ui-badge) | Works | |
| [Card](/docs/ui-card) | Works | Border and shadow tokens apply. |
| [Form controls](/docs/ui-form-controls) | Works | Text inputs map to native text fields by default. |
| [Tabs](/docs/ui-tabs) | Works | |
| [Accordion](/docs/ui-accordion) | Works | |
| [Dialog](/docs/ui-dialog) | Works | Backed by `@ui-sdk/angular/dialog`. |
| [Alert](/docs/ui-alert) | Works | |
| [Picker](/docs/ui-picker) | Works | Opens full screen with `ModalDialogService` via `NativeScriptPickerHost`. |
| [Select](/docs/ui-select) | Works | |
| [Slider](/docs/ui-slider) | Works | |
| [Popover](/docs/ui-popover) | Works | |
| [Dropdown menu](/docs/ui-dropdown-menu) | Works | |
| [Sheet](/docs/ui-sheet) | Works | Powered by `@ui-sdk/angular/drawer` with `side`. |
| [Drawer](/docs/ui-drawer) | Works | Powered by `@ui-sdk/angular/drawer`. |
| [Table](/docs/ui-table) | Works | Flex rows distribute cells evenly on MasonKit. |
| [Calendar](/docs/ui-calendar) | Works | |
| [Tooltip](/docs/ui-tooltip) | Works | |
| [Toast](/docs/ui-sonner) | Works | Powered by `@ui-sdk/angular/toast`. |
| [More components](/docs/ui-more) | Works | Toggle, collapsible, hover card, kbd, spinner, breadcrumb, native select, alert dialog. |
| [Separator, avatar, skeleton, progress](/docs/ui-feedback) | Works | |

The pages under NativeScript views are web polyfills of NativeScript's own views. See [Known native limitations](/docs/web-vs-native#known-native-limitations).

## Imports in your own code

Import grouped directives from `@ui-sdk-angular/ui`, or import headless primitives directly from `@ui-sdk/angular/<entry>`:

```ts
import { UiButtonImports, UiCardImports } from '@ui-sdk-angular/ui';
import { Tabs, TabsList, TabsTab, TabsPanel } from '@ui-sdk/angular/tabs';
```
