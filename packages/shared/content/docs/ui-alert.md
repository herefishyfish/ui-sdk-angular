---
title: Alert
section: Components
order: 28
description: The uiAlert directive with title and description parts.
---

# Alert

`uiAlert` sets `role="alert"` on its element. It has `default` and `destructive` variants.

```html live
<div class="flex max-w-md flex-col gap-3">
  <div uiAlert>
    <div uiAlertTitle>Heads up</div>
    <p uiAlertDescription>Alerts are plain elements with attributes.</p>
  </div>
  <div uiAlert variant="destructive">
    <div uiAlertTitle>Something went wrong</div>
    <p uiAlertDescription>The destructive variant uses the destructive token.</p>
  </div>
</div>
```

There is also a `uiAlertAction` part for a trailing action.
