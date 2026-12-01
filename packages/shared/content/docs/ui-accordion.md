---
title: Accordion
section: Components
order: 26
description: Collapsible sections with uiAccordion.
---

# Accordion

`uiAccordion` holds `uiAccordionItem` elements. Each item has a `uiAccordionHeader` wrapping its `uiAccordionTrigger`, and a `uiAccordionPanel`.

```html live
<div uiAccordion collapsible class="max-w-md">
  <div uiAccordionItem value="html-first">
    <h2 uiAccordionHeader>
      <button uiAccordionTrigger>Is it HTML first?</button>
    </h2>
    <div uiAccordionPanel>Yes. Pages are plain HTML with attributes.</div>
  </div>
  <div uiAccordionItem value="themed">
    <h2 uiAccordionHeader>
      <button uiAccordionTrigger>Is it themed?</button>
    </h2>
    <div uiAccordionPanel>It uses the shared Meridian alabaster and cobalt tokens.</div>
  </div>
</div>
```

`uiAccordion` takes `multiple`, `collapsible`, `disabled`, `defaultValue` and `[(value)]`.
