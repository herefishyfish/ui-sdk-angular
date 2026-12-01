---
title: Toast
section: Components
order: 39
description: Short messages that appear at the edge of the screen and close themselves.
---

# Toast

Put one `<section uiToastRegion></section>` in the app, then call `toast()` from `@ui-sdk-angular/ui` (re-exported from `@ui-sdk/angular/toast`) anywhere. A toast takes a title, `description`, `type` (`success`, `info`, `warning`, `error`, `loading`), `action` and `duration`.

```html live
<div class="flex flex-wrap gap-2">
  <button uiButton variant="outline" (click)="toast('Event created', { description: 'Sunday, December 3 at 9:00' })">Show toast</button>
  <button uiButton variant="outline" (click)="toast.success('Saved')">Success</button>
  <button
    uiButton
    variant="outline"
    (click)="toast('Message archived', { action: { label: 'Undo', onAction: toast.dismiss } })"
  >
    With action
  </button>
</div>
<section uiToastRegion aria-label="Notifications"></section>
```

```ts
import { toast } from '@ui-sdk-angular/ui';

toast('Event created', { description: 'Sunday, December 3 at 9:00' });
toast.success('Saved');
```
