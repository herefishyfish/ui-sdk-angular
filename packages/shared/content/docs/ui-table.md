---
title: Table
section: Components
order: 36
description: Styled table elements with a header, body, footer and caption.
---

# Table

The table parts are attributes on the real table elements: `uiTable`, `uiTHead`, `uiTBody`, `uiTFoot`, `uiTr`, `uiTh`, `uiTd` and `uiCaption`. Wrap the table in `div[uiTableContainer]` to let it scroll horizontally.

```html live
<div uiTableContainer>
  <table uiTable>
    <caption uiCaption>Recent invoices</caption>
    <thead uiTHead>
      <tr uiTr>
        <th uiTh>Invoice</th>
        <th uiTh>Status</th>
        <th uiTh>Amount</th>
      </tr>
    </thead>
    <tbody uiTBody>
      <tr uiTr><td uiTd>INV001</td><td uiTd>Paid</td><td uiTd>$250.00</td></tr>
      <tr uiTr><td uiTd>INV002</td><td uiTd>Pending</td><td uiTd>$150.00</td></tr>
      <tr uiTr><td uiTd>INV003</td><td uiTd>Unpaid</td><td uiTd>$350.00</td></tr>
    </tbody>
    <tfoot uiTFoot>
      <tr uiTr><td uiTd colspan="2">Total</td><td uiTd>$750.00</td></tr>
    </tfoot>
  </table>
</div>
```
