# Meridian (`ui-sdk-angular`)

One Nx monorepo (Angular 22, Vite 8, Nx 23) for an **HTML-first** NativeScript Angular architecture powered by the official [UI SDK](https://ui-sdk.dev) npm packages (`@ui-sdk/core` + `@ui-sdk/angular`) that runs on the web, iOS and Android. Web and native stay separate at the top; shared HTML/features sit underneath.

```
apps/
  web/                   AnalogJS app (@analogjs/platform, Vite). File routes in src/app/pages, web core in src/app/app.config.ts
  native/                NativeScript Angular app (@nativescript/vite). File routes in src/app/pages via analog-native
packages/
  ui/                    Styled UI SDK directives, presentational components, shared styles/ (ui-preset, ui-theme, tokens.css) and native/
  shared/                HTML-first components, the 13 example screens and the docs Markdown, used by BOTH apps (no platform imports)
  web-polyfills/         Angular components so NativeScript <StackLayout>, <GridLayout> and <Label> markup renders on the web
  analog-native/         File-based router + Markdown for NativeScript Angular
docs/
  brand/meridian-logo.svg Meridian SVG mark
  design.md              analog-native design notes
```

## Commands

```bash
npm install                       # installs @ui-sdk/core + @ui-sdk/angular from npm and applies native patches
npx nx show projects              # analog-native native shared ui web web-polyfills
npx nx serve web                  # dev server (AnalogJS)
npx nx build web                  # -> dist/apps/web/client + dist/apps/web/analog/public
npx nx run web:preview            # preview the prerendered web site on http://localhost:4300
npm run audit:web                 # headless Edge + axe-core checks against the preview
npx nx run-many -t test           # unit tests (ui, web-polyfills, analog-native)
npx nx run-many -t typecheck      # tsc for ui, shared, web-polyfills, web, native, analog-native
npx nx run native:android         # needs the NativeScript CLI + Android SDK
cd apps/native && ns run ios      # needs a Mac with Xcode
```

## Theme

`packages/ui/styles/tokens.css` is the single source of colour tokens (plain hex for web + NativeScript parity): Meridian cool alabaster `#f6f7fb`, deep slate ink `#111827`, royal cobalt primary `#2b44d8`, and mist indigo secondary `#e8ecf7`. Dark mode (`.dark` on web, `.ns-dark` on native) flips to midnight indigo `#0d111d` with luminous periwinkle `#829cff`.

- web: `apps/web/src/styles.css` imports `packages/ui/styles/index.css` (`@layer ui-sdk`, Tailwind, `@ui-sdk/core/web.css`, `ui-preset.css`, `tokens.css`, `ui-theme.css`, `ns-polyfill.css`).
- native: `apps/native/src/app.css` imports Tailwind (`@nativescript/tailwind`), `ui-preset.css`, `ui-theme.css`, `tokens.css`, and `native-overrides.css`.

## UI base

- `@ui-sdk/core` and `@ui-sdk/angular` (`0.1.0-beta.23`) are installed directly from npm.
- `packages/ui/` wraps the interactive `@ui-sdk/angular` directives with shadcn-style `variant`/`size` inputs (`UiButtonImports`, `UiInputImports`, etc.), provides presentational primitives (`uiCard`, `uiBadge`, `uiAlert`, `uiTable`, `uiBreadcrumb`, `uiKbd`, `uiSkeleton`, `uiSpinner`, `uiNativeSelect`, `uiChart`, `ui-picker`), and wires NativeScript via `provideUiSdkNativeScript()` and `registerUiSdkNativeElements()`.
