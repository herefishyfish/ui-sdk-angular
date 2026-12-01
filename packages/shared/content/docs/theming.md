---
title: Theming
section: HTML first
order: 12
description: Colour tokens, dark mode, scoped palettes and the NativeScript polyfill variables.
---

# Theming

All colours come from one file: `packages/ui/styles/tokens.css`. It uses shadcn-style names (`--background`, `--foreground`, `--primary`, and so on) with plain hex values, because NativeScript CSS has no `oklch`. Both apps import it, so the web and the device share one palette.

The Meridian palette uses a cool alabaster background, deep slate ink foreground, and royal cobalt primary accent.

| Token | Light | Dark |
| --- | --- | --- |
| `--background` | `#f6f7fb` | `#0d111d` |
| `--foreground` | `#111827` | `#eef2ff` |
| `--primary` | `#2b44d8` | `#829cff` |
| `--secondary`, `--muted` | `#e8ecf7` | `#1f2740` |
| `--accent` | `#dce4ff` | `#25325c` |
| `--border` | `#c4cee3` | `#28324d` |

```html live
<div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
  <div class="p-3 rounded border bg-background text-foreground">background</div>
  <div class="p-3 rounded bg-primary text-primary-foreground">primary</div>
  <div class="p-3 rounded bg-secondary text-secondary-foreground">secondary</div>
  <div class="p-3 rounded bg-accent text-accent-foreground">accent</div>
  <div class="p-3 rounded bg-muted text-muted-foreground">muted</div>
  <div class="p-3 rounded border bg-card text-card-foreground">card</div>
</div>
```

## Using the tokens

In Tailwind classes, use the token names: `bg-background`, `text-foreground`, `bg-primary text-primary-foreground`, `border`. The UI SDK components read the same tokens, so they follow the theme and dark mode without any extra setup.

## Dark mode

On the web, dark mode is the `dark` class on `<html>`. Use the toggle in the top bar. Your choice is stored in `localStorage` under `meridian-theme`. An inline script in `index.html` applies it before first paint, and the first visit follows the operating system setting.

On native the equivalent is the `ns-dark` class on the root view, and `.ns-light` is the light counterpart. NativeScript sets it from the system theme. The native `app.css` imports `tokens.css` and maps Tailwind's `dark:` variant onto `.ns-dark`.

## Scoped palettes

The utilities read the tokens where they are used, so redefining a token on an element re-themes everything inside it, UI SDK components included:

```html live
<div class="flex flex-col gap-3 p-4 rounded-lg bg-background text-foreground" style="--background: #fff6f2; --foreground: #3d1f17; --primary: #b84a30; --primary-foreground: #ffffff; --secondary: #fde2d8; --secondary-foreground: #3d1f17; --border: #fbe0d6">
  <p class="font-semibold">A warmer palette, scoped to this box</p>
  <div class="flex flex-row flex-wrap gap-2">
    <button uiButton>Primary</button>
    <button uiButton variant="secondary">Secondary</button>
    <span uiBadge>Badge</span>
  </div>
</div>
```

Every [example screen](/docs/shared-features#larger-examples) in `packages/shared` works this way. Its stylesheet redefines the tokens on `.example-<slug>`, with a dark set under `.dark .example-<slug>` and `.ns-dark .example-<slug>`. Only colours change, and `--radius` stays shared.

## Polyfill variables

The web polyfills read `--ns-*` variables (`--ns-foreground`, `--ns-primary`, `--ns-card`, `--ns-border`, `--ns-radius`, and so on). `tokens.css` maps them onto the theme tokens, so switching to dark mode restyles polyfilled views as well.
