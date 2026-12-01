---
title: Project structure
section: Getting started
order: 3
description: apps/web, apps/native and packages/*.
---

# Project structure

```text
apps/
  web/                 AnalogJS app (@analogjs/platform, Vite). This documentation site.
  native/              NativeScript Angular app (@nativescript/vite)
packages/
  shared/              HTML-first components, example screens and the Markdown for these docs
  ui/                  Styled UI SDK components, styles/ (Tailwind preset, tokens, ui-theme) and native/ (NativeScript glue)
  web-polyfills/       Angular components for NativeScript view tags on the web
  analog-native/       File-based router and Markdown for NativeScript Angular
tools/                 postinstall patches, the web audit and the contrast checker
docs/
  design.md            analog-native design notes
```

## apps/web

An AnalogJS app. File routes live in `src/app/pages`. The web core is `src/app/app.config.ts` (zoneless change detection, `provideFileRouter`, `provideNsElements`). This documentation site is this app, and it is prerendered to static HTML at build time. The docs Markdown is parsed at build time by `tools/docs-plugin.ts`.

## apps/native

A NativeScript Angular app built with `@nativescript/vite`. File routes live in `src/app/pages`, provided by `analog-native`. Its bootstrap in `src/main.ts` calls `installMasonKit()` before Angular starts, then provides `provideFileRouter()` and `provideUiSdkNativeScript()`. Its home screen has three bottom tabs: Guide and Components, which list these docs pages, and UI, which opens the shared example screens. Its main targets are iOS and Android. See [Web vs native](/docs/web-vs-native).

## packages/shared

Everything both apps render:

- `src/lib/home`: a small shared feature, `HomeFeature`, with its data in `src/lib/content.ts`.
- `src/lib/examples`: thirteen example screens (pricing, checkout, analytics, music player, overlays and more). Each one is HTML, Tailwind and UI SDK with its own palette. The home page of this site shows them live, and so does the native app's UI tab.
- `content/docs`: the Markdown for these docs.

Templates use plain HTML elements, Tailwind classes and UI SDK only, with no platform imports. See [Writing shared HTML features](/docs/shared-features).

## packages/ui

UI SDK and theme layer. Headless behavior comes from `@ui-sdk/core` and `@ui-sdk/angular` on npm, and `packages/ui/src` exports the styled directives and presentational helpers under `@ui-sdk-angular/ui`.

- `styles/` holds the Tailwind preset, `ui-theme.css` and `tokens.css`, the single source of colour tokens. See [Theming](/docs/theming).
- `native/` is the NativeScript bridge for UI SDK: MasonKit element registrations, DOM listener/attribute shims for `@ui-sdk/core`, `NativeScriptPickerHost`, icon/chart shims and CSS overrides. `provideUiSdkNativeScript()` installs it.

## packages/web-polyfills

Angular components that implement NativeScript view tags on the web, so existing NativeScript markup renders in a browser. Native never imports it. See [NativeScript views](/docs/nativescript-views) and [Polyfill limitations](/docs/polyfill-limitations).

## packages/analog-native

File-based routing and Markdown content for NativeScript Angular, ported from the `nativescript-analog` project. It keeps AnalogJS's file conventions and renders Markdown to native views. See [File-based routing](/docs/file-routing) and [Markdown content on native](/docs/markdown-on-native).

## Package scope

Workspace packages are imported as `@nativescript-unified/<name>` and mapped in `tsconfig.base.json` `paths`. The scope is a placeholder, so renaming it is a change to those paths and the package names.

The commands for each app are in [Installation](/docs/installation).
