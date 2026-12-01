---
title: Badge
section: Components
order: 22
description: The uiBadge directive for small status labels.
---

# Badge

`uiBadge` styles a `<span>` or any inline element as a small label.

```html live
<div class="flex flex-wrap items-center gap-2">
  <span uiBadge>Default</span>
  <span uiBadge variant="secondary">Secondary</span>
  <span uiBadge variant="outline">Outline</span>
  <span uiBadge variant="destructive">Destructive</span>
  <span uiBadge variant="ghost">Ghost</span>
  <span uiBadge variant="link">Link</span>
</div>
```

`variant` is one of `default`, `secondary`, `destructive`, `outline`, `ghost` or `link`.
