---
title: Calendar
section: Components
order: 37
description: A month calendar with single, multiple and range selection built on @ui-sdk/angular/calendar.
---

# Calendar

`uiCalendar` renders an accessible month grid with keyboard navigation, localization and single, multiple or range selection.

```html live
<div class="flex flex-col gap-2">
  <div uiCalendar defaultValue="2026-10-16" (valueChange)="chosen.textContent = '' + ($event ?? 'none')">
    <div class="flex items-center justify-between gap-2">
      <button uiButton variant="ghost" size="icon-sm" uiCalendarPrevious></button>
      <h2 uiCalendarHeading class="text-sm font-semibold"></h2>
      <button uiButton variant="ghost" size="icon-sm" uiCalendarNext></button>
    </div>
    <table uiCalendarGrid>
      <thead uiCalendarWeekdays>
        <ng-template let-index>
          <th uiCalendarWeekday [index]="index"></th>
        </ng-template>
      </thead>
      <tbody uiCalendarWeeks>
        <ng-template let-cell>
          <td uiCalendarDay [value]="cell.date"></td>
        </ng-template>
      </tbody>
    </table>
  </div>
  <p class="text-sm">Selected: <span #chosen data-testid="calendar-selected">2026-10-16</span></p>
</div>
```
