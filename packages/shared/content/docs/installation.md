---
title: Installation
section: Getting started
order: 2
description: Install the workspace, run the web docs, and run the native app on Android.
---

# Installation

`ui-sdk-angular` is an Nx workspace. Run the commands below from its root.

## Requirements

- Node and npm. Angular 22.2 supports Node `^22.22.3`, `^24.15.0` or `>=26`. An older Node still installs, with engine warnings.
- For native: the NativeScript CLI (`ns`), plus the Android SDK for Android, or a Mac with Xcode for iOS.

## Install

```bash
npm install
```

## Run the web docs

```bash
npx nx serve web          # dev server, same as: npm run web
npx nx build web          # prerendered static site
npx nx run web:preview    # serves the build on http://localhost:4300
npm run audit:web         # headless Edge checks against the preview
```

`nx build web` prerenders `/` and every `/docs/:slug`, and writes the result to `dist/apps/web/analog/public`. `web:preview` depends on the build and serves that folder.

## Run native

```bash
npx nx run native:android
```

For iOS, run `npx nx run native:ios` on a Mac with Xcode.

## Check your work

```bash
npx nx run-many -t test
npx nx run-many -t typecheck
```

## Your first page

Pages are files. Create `apps/web/src/app/pages/hello.page.ts` while `nx serve web` is running, and the dev server serves it at `/hello`:

```ts
import { Component } from '@angular/core';
import { UiButtonImports, UiCardImports } from '@ui-sdk-angular/ui';

@Component({
  selector: 'web-hello-page',
  imports: [UiButtonImports, UiCardImports],
  template: `<!-- the HTML below -->`,
})
export default class HelloPage {}
```

The template is plain HTML with Tailwind classes and UI SDK directives. This one is running live:

```html live
<div class="flex flex-col gap-4 p-4">
  <h1 class="text-2xl font-bold">Hello, HTML first</h1>
  <section uiCard class="max-w-sm">
    <div uiCardHeader>
      <div uiCardTitle>One template</div>
      <p uiCardDescription>The same markup renders in a browser and as native views.</p>
    </div>
    <div uiCardFooter class="gap-2">
      <button uiButton>Get started</button>
      <button uiButton variant="outline">Learn more</button>
    </div>
  </section>
</div>
```

The native app has its own `pages/` folder with the same conventions. See [File-based routing](/docs/file-routing). To write a template once and render it in both apps, put it in `packages/shared`. See [Writing shared HTML features](/docs/shared-features).

## Next steps

Read [Project structure](/docs/project-structure) and [Web vs native](/docs/web-vs-native).
