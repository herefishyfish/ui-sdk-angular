---
title: Native elements
section: HTML first
order: 14
description: Form controls and dialogs draw platform widgets by default. Opt parts of an app back in to MasonKit.
---

# Native elements

By default, the native app draws text inputs with platform widgets from `@nativescript-community` (`NativeTextField` and `NativeTextView`) and opens pickers full screen with `ModalDialogService`. MasonKit draws everything else, buttons included. The template stays the same, and the web still renders HTML with `@ui-sdk/angular`.

`provideMasonElements()` switches a part of the app back to MasonKit's views.

## Native and MasonKit

The same markup twice. In the app, the first demo uses platform text fields and the second uses MasonKit. On the web, both render HTML.

```html live
<div class="flex max-w-sm flex-col gap-3">
  <input uiInput type="email" placeholder="you@example.com" aria-label="Email" />
  <textarea uiTextarea placeholder="Write something" aria-label="Notes"></textarea>
  <div class="flex items-center gap-2">
    <button uiSwitch #sync="uiSwitch" aria-label="Sync"><span uiSwitchThumb></span></button>
    <span class="text-sm">Sync is {{ sync.state().checked ? 'on' : 'off' }}</span>
  </div>
  <div class="flex items-center gap-2">
    <button uiCheckbox #terms="uiCheckbox" aria-label="Accept terms"><span *uiCheckboxIndicator>✓</span></button>
    <span class="text-sm">{{ terms.state().checked ? 'Terms accepted' : 'Terms not accepted' }}</span>
  </div>
  <div uiSlider [defaultValue]="40" [step]="5">
    <div uiSliderControl><div uiSliderTrack><div uiSliderIndicator></div><div uiSliderThumb aria-label="Volume"></div></div></div>
  </div>
</div>
```

```html live mason
<div class="flex max-w-sm flex-col gap-3">
  <input uiInput type="email" placeholder="you@example.com" aria-label="Email" />
  <textarea uiTextarea placeholder="Write something" aria-label="Notes"></textarea>
  <div class="flex items-center gap-2">
    <button uiSwitch #sync="uiSwitch" aria-label="Sync"><span uiSwitchThumb></span></button>
    <span class="text-sm">Sync is {{ sync.state().checked ? 'on' : 'off' }}</span>
  </div>
  <div class="flex items-center gap-2">
    <button uiCheckbox #terms="uiCheckbox" aria-label="Accept terms"><span *uiCheckboxIndicator>✓</span></button>
    <span class="text-sm">{{ terms.state().checked ? 'Terms accepted' : 'Terms not accepted' }}</span>
  </div>
  <div uiSlider [defaultValue]="40" [step]="5">
    <div uiSliderControl><div uiSliderTrack><div uiSliderIndicator></div><div uiSliderThumb aria-label="Volume"></div></div></div>
  </div>
</div>
```

A docs block tagged `html live mason` previews with MasonKit in the app. The web ignores the extra word. A block tagged `html live web` uses markup only the web polyfills understand, so the app shows its code and no preview.

## Core views

NativeScript core has its own controls, which need no package: `Switch`, `Slider`, `SearchBar`, `Progress` and the rest of [Switch, Slider and pickers](/docs/controls). On the web, the polyfills draw them.

```html live
<div class="flex max-w-sm flex-col gap-3">
  <SearchBar hint="Search the docs"></SearchBar>
  <div class="flex items-center gap-2">
    <Switch checked="true"></Switch>
    <span class="text-sm">Sync</span>
  </div>
  <Slider value="40"></Slider>
  <Progress value="65"></Progress>
</div>
```

## HTML tags

`registerNativeElements()` makes tags create platform views across the app. Call it in `main.ts`, after `installMasonKit()`:

```ts
import { registerNativeElements } from '../../../packages/ui/native/native-elements';
import { NativeTextField } from '../../../packages/ui/native/native-elements/text-field';
import { NativeTextView } from '../../../packages/ui/native/native-elements/text-view';

registerNativeElements({ input: NativeTextField, textarea: NativeTextView });
```

## Opt in to MasonKit

Put `provideMasonElements()` in the `providers` of the component that hosts the MasonKit part. Below it, the tags `registerNativeElements()` mapped create MasonKit's views again.

## Dialogs

Alert dialogs and dialogs use `@ui-sdk/angular/alert-dialog` and `@ui-sdk/angular/dialog`:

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

## Browser dialogs

`installNativeDialogs()` replaces global `alert()`, `confirm()` and `prompt()` with platform dialogs (`UIAlertController` on iOS and Material dialogs on Android).
