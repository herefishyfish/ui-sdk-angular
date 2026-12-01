---
title: Introduction
section: Getting started
order: 1
description: HTML-first NativeScript, and how web and native split.
---

# Introduction

Meridian is an Nx monorepo for building NativeScript Angular apps the **HTML-first** way. You write pages as ordinary HTML (`<div>`, `<p>`, `<h1>`, `<ul>`, `<a href>`), lay them out with CSS flex and grid, style them with Tailwind classes, and build accessible interactive UI with [UI SDK](https://ui-sdk.dev) (`@ui-sdk/angular`). The same template runs in two places:

- **In a browser**, through an [AnalogJS](https://analogjs.org) app built with Vite. This site is that app.
- **On a device**, as real native views. [MasonKit](https://github.com/triniwiz/nativescript-mason) registers HTML-shaped elements with `@nativescript/angular`. Each one is a native view, not a web view, and Mason, a Rust layout engine built on [taffy](https://github.com/DioxusLabs/taffy), lays them out with CSS flex, grid and block flow.

```html live
<section uiCard class="max-w-md">
  <div uiCardHeader>
    <div uiCardTitle>HTML first</div>
    <p uiCardDescription>Plain elements, flex, Tailwind and a UI SDK card.</p>
  </div>
  <div uiCardContent class="flex flex-row items-center gap-2">
    <button uiButton>Primary</button>
    <button uiButton variant="outline">Outline</button>
    <span uiBadge variant="secondary">UI SDK</span>
  </div>
</section>
```

Every live demo in these docs is the code shown in its Code tab, compiled at run time against the components in this workspace: in your browser on the web, and on the device in the native app. Nothing is mocked.

## How the pieces fit

Web and native diverge often, so they are separate apps at the top of the workspace. Each owns its own pages and its own core (providers, bootstrap, platform setup). Everything both can use lives underneath:

| Layer | Where | What it holds |
| --- | --- | --- |
| Web | `apps/web` | AnalogJS app: `pages/`, web providers |
| Native | `apps/native` | NativeScript Angular app: `pages/`, native bootstrap |
| Shared | `packages/shared` | HTML-first components, example screens and the Markdown for these docs |
| UI SDK | `@ui-sdk/core`, `@ui-sdk/angular` | Published headless behavior primitives from npm (`vercel-labs/ui`) |
| UI | `packages/ui` | Styled directives, theme tokens, presentational components and NativeScript glue |

[Project structure](/docs/project-structure) has the full map, and [Web vs native](/docs/web-vs-native) explains how to decide where code goes.

## Where to start

1. [Installation](/docs/installation): install the workspace and run both apps.
2. [Project structure](/docs/project-structure) and [Web vs native](/docs/web-vs-native): what lives where.
3. [HTML first](/docs/html-first), then [Layout with flex and grid](/docs/html-layout) and [Theming](/docs/theming): how pages are written.
4. [Components](/docs/components): live UI SDK examples, and what each one does on native.
5. [File-based routing](/docs/file-routing) and [Markdown content on native](/docs/markdown-on-native): pages and content on both platforms.

Short answers to common questions are in the [FAQ](/docs/faq).

## NativeScript views

NativeScript apps are often written with tags such as `<StackLayout>` and `<Label>`. The `web-polyfills` package implements those tags as Angular components so an existing NativeScript tree also renders in a browser. New pages are HTML first, and the tags have their own section: [NativeScript views](/docs/nativescript-views).

## Platforms

The targets are the **web**, **iOS** and **Android**.

The web app builds and prerenders this site. The native app renders these same docs pages with their live demos on the device. [Native status](/docs/components#native-status) records what each component does there, and the limits that apply to every component are in [Known native limitations](/docs/web-vs-native#known-native-limitations).
