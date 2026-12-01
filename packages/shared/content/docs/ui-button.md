---
title: Button
section: Components
order: 21
description: The uiButton directive for button and a elements, with variants and sizes.
---

# Button

`uiButton` comes from `@ui-sdk/angular/button` and attaches press behavior, pending state and accessibility attributes directly to a `<button>` or `<a>`. Pair it with `UiButtonImports` for `variant` and `size` styling.

## Variants

```html live
<div class="flex flex-wrap gap-2">
  <button uiButton>Default</button>
  <button uiButton variant="secondary">Secondary</button>
  <button uiButton variant="outline">Outline</button>
  <button uiButton variant="ghost">Ghost</button>
  <button uiButton variant="destructive">Destructive</button>
  <button uiButton variant="link">Link</button>
</div>
```

`variant` is one of `default`, `outline`, `secondary`, `ghost`, `destructive` or `link`.

## Sizes

```html live
<div class="flex flex-wrap items-center gap-2">
  <button uiButton size="xs">Extra small</button>
  <button uiButton size="sm">Small</button>
  <button uiButton>Default</button>
  <button uiButton size="lg">Large</button>
</div>
```

`size` is `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm` or `icon-lg`.

## As a link and disabled

```html live
<div class="flex flex-wrap gap-2">
  <a uiButton variant="outline" href="/docs/components">A link styled as a button</a>
  <button uiButton disabled>Disabled</button>
</div>
```
