---
title: HTML first
section: HTML first
order: 10
description: Write pages with plain HTML, CSS flex and grid, Tailwind classes and UI SDK components.
---

# HTML first

HTML first means new UI is plain HTML. A page is a template made of ordinary elements. Layout is CSS flex and grid, styling is Tailwind classes that read the shared theme tokens, and richer pieces are UI SDK components.

```html live
<section uiCard class="max-w-md">
  <div uiCardHeader>
    <div uiCardTitle>One template</div>
    <p uiCardDescription>Plain elements, Tailwind classes and a UI SDK card.</p>
  </div>
  <div uiCardContent class="flex flex-col gap-3">
    <div class="flex flex-row gap-2">
      <span uiBadge>HTML</span>
      <span uiBadge variant="secondary">Tailwind</span>
      <span uiBadge variant="outline">UI SDK</span>
    </div>
    <button uiButton>Read more</button>
  </div>
</section>
```

## The four layers

1. **Elements.** `div`, `p`, `h1` to `h6`, `ul`, `li`, `a`, `span`, `img`, `button`. On the web they are the browser's own. On a device, [MasonKit](https://github.com/triniwiz/nativescript-mason) registers native elements under the same tag names with `@nativescript/angular`.
2. **Layout.** CSS flex and grid. See [Layout with flex and grid](/docs/html-layout).
3. **Styling.** Tailwind utility classes using token names such as `bg-background`, `text-foreground` and `bg-primary text-primary-foreground`. See [Theming](/docs/theming).
4. **Components.** UI SDK, as attributes and small components. See [Components](/docs/components).

## Which tag for which job

If you are coming from NativeScript tags, this is the HTML-first replacement for each one. The links go to each tag's page, which shows the same mapping with a live example.

| NativeScript tag | HTML first |
| --- | --- |
| `StackLayout` | `div` with `flex flex-col` or `flex flex-row` |
| `GridLayout` | `div` with `grid`, `grid-cols-*` and `grid-rows-*` |
| `FlexboxLayout` | `div` with `flex` and the justify, items and order classes |
| `WrapLayout` | `div` with `flex flex-wrap` |
| `DockLayout` | a `grid` with an `auto 1fr auto` template |
| `AbsoluteLayout` | `relative` container with `absolute` children |
| `Label`, `FormattedString`, `Span` | `p`, `span`, `strong`, `em` |
| `Image` | `img` |
| `ScrollView` | `div` with `overflow-auto` on the web, `<scroll>` in the native example app |
| `ListView`, `Repeater` | `@for` over `ul` and `li` |
| `Button`, `TextField` | `button uiButton`, `input uiInput` |

## Shared between web and native

Pages that use only plain elements, token classes and UI SDK can live in `packages/shared` and render in both apps. See [Writing shared HTML features](/docs/shared-features). Anything that needs a platform API stays in `apps/web` or `apps/native`. See [Web vs native](/docs/web-vs-native).

> [!NOTE]
> `apps/native` uses `@nativescript/tailwind` and the same tokens, and it renders these pages and their live demos. A few utilities and UI SDK components behave differently there. See [Known native limitations](/docs/web-vs-native#known-native-limitations) and [Native status](/docs/components#native-status).