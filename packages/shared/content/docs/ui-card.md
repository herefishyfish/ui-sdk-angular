---
title: Card
section: Components
order: 23
description: uiCard and its header, title, description, content and footer parts.
---

# Card

A card is a container with named parts. Import them all with `UiCardImports`.

```html live
<section uiCard class="max-w-sm">
  <div uiCardHeader>
    <div uiCardTitle>Meridian cobalt</div>
    <p uiCardDescription>Cool alabaster and royal cobalt, from the shared theme tokens.</p>
  </div>
  <div uiCardContent>
    <p class="text-sm">Cards are plain elements with attributes, so they are ordinary HTML in your template.</p>
  </div>
  <div uiCardFooter class="gap-2">
    <button uiButton>Save</button>
    <button uiButton variant="outline">Cancel</button>
  </div>
</section>
```

The parts are `uiCard`, `uiCardHeader`, `uiCardTitle`, `uiCardDescription`, `uiCardContent`, `uiCardFooter` and `uiCardAction`. `uiCard` also takes a `size` input (`default` or `sm`).
