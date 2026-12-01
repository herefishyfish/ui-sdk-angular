---
title: Tabs
section: Components
order: 25
description: Tabs built from uiTabs, uiTabsList, uiTabsTab and uiTabsPanel.
---

# Tabs

`uiTabs` takes `defaultValue` or `[(value)]`. Each `uiTabsTab` and `uiTabsPanel` names the tab it belongs to via `value`.

```html live
<div uiTabs defaultValue="account" class="max-w-md">
  <div uiTabsList aria-label="Account settings">
    <button uiTabsTab value="account">Account</button>
    <button uiTabsTab value="password">Password</button>
  </div>
  <div uiTabsPanel value="account">Make changes to your account here.</div>
  <div uiTabsPanel value="password">Change your password here.</div>
</div>
```

## Line variant

`uiTabsList` takes `variant="line"` for a transparent list with an underline on the selected tab.

```html live
<div uiTabs defaultValue="overview" class="max-w-md">
  <div uiTabsList variant="line" aria-label="Project sections">
    <button uiTabsTab value="overview">Overview</button>
    <button uiTabsTab value="usage">Usage</button>
  </div>
  <div uiTabsPanel value="overview">An overview panel.</div>
  <div uiTabsPanel value="usage">A usage panel.</div>
</div>
```

`uiTabs` also supports `orientation`, `activation` (`automatic` or `manual`), `loop` and `(valueChange)`.

Tabs switch panels inside a page. For app-level navigation, such as the native app's bottom tabs, see [Navigation views](/docs/navigation-views).
