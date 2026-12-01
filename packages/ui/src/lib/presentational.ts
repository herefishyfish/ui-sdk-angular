import { ChangeDetectionStrategy, Component, Directive, input } from '@angular/core';

export type UiBadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link';

@Directive({
  selector: '[uiBadge]',
  host: {
    'data-slot': 'badge',
    '[attr.data-variant]': 'variant()',
  },
})
export class UiBadge {
  readonly variant = input<UiBadgeVariant>('default');
}

export type UiCardSize = 'default' | 'sm';

@Directive({
  selector: '[uiCard]',
  host: {
    'data-slot': 'card',
    '[attr.data-size]': 'size()',
  },
})
export class UiCard {
  readonly size = input<UiCardSize>('default');
}

@Directive({ selector: '[uiCardHeader]', host: { 'data-slot': 'card-header' } })
export class UiCardHeader {}

@Directive({ selector: '[uiCardTitle]', host: { 'data-slot': 'card-title' } })
export class UiCardTitle {}

@Directive({ selector: '[uiCardDescription]', host: { 'data-slot': 'card-description' } })
export class UiCardDescription {}

@Directive({ selector: '[uiCardAction]', host: { 'data-slot': 'card-action' } })
export class UiCardAction {}

@Directive({ selector: '[uiCardContent]', host: { 'data-slot': 'card-content' } })
export class UiCardContent {}

@Directive({ selector: '[uiCardFooter]', host: { 'data-slot': 'card-footer' } })
export class UiCardFooter {}

export const UiCardImports = [
  UiCard,
  UiCardHeader,
  UiCardTitle,
  UiCardDescription,
  UiCardAction,
  UiCardContent,
  UiCardFooter,
] as const;

export type UiAlertVariant = 'default' | 'destructive';

@Directive({
  selector: '[uiAlert]',
  host: {
    'data-slot': 'alert',
    role: 'alert',
    '[attr.data-variant]': 'variant()',
  },
})
export class UiAlert {
  readonly variant = input<UiAlertVariant>('default');
}

@Directive({ selector: '[uiAlertTitle]', host: { 'data-slot': 'alert-title' } })
export class UiAlertTitle {}

@Directive({ selector: '[uiAlertDescription]', host: { 'data-slot': 'alert-description' } })
export class UiAlertDescription {}

@Directive({ selector: '[uiAlertAction]', host: { 'data-slot': 'alert-action' } })
export class UiAlertAction {}

export const UiAlertImports = [UiAlert, UiAlertTitle, UiAlertDescription, UiAlertAction] as const;

@Directive({ selector: '[uiBreadcrumb]', host: { 'data-slot': 'breadcrumb', 'aria-label': 'breadcrumb' } })
export class UiBreadcrumb {}

@Directive({ selector: '[uiBreadcrumbList]', host: { 'data-slot': 'breadcrumb-list' } })
export class UiBreadcrumbList {}

@Directive({ selector: '[uiBreadcrumbItem]', host: { 'data-slot': 'breadcrumb-item' } })
export class UiBreadcrumbItem {}

@Directive({ selector: '[uiBreadcrumbLink]', host: { 'data-slot': 'breadcrumb-link' } })
export class UiBreadcrumbLink {}

@Directive({
  selector: '[uiBreadcrumbPage]',
  host: { 'data-slot': 'breadcrumb-page', role: 'link', 'aria-disabled': 'true', 'aria-current': 'page' },
})
export class UiBreadcrumbPage {}

@Component({
  selector: 'li[uiBreadcrumbSeparator], [uiBreadcrumbSeparator]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'breadcrumb-separator', role: 'presentation', 'aria-hidden': 'true' },
  template: `<ng-content>/</ng-content>`,
})
export class UiBreadcrumbSeparator {}

@Component({
  selector: 'span[uiBreadcrumbEllipsis], [uiBreadcrumbEllipsis]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'breadcrumb-ellipsis', role: 'presentation', 'aria-hidden': 'true' },
  template: `<span>…</span><span class="sr-only">More</span>`,
})
export class UiBreadcrumbEllipsis {}

export const UiBreadcrumbImports = [
  UiBreadcrumb,
  UiBreadcrumbList,
  UiBreadcrumbItem,
  UiBreadcrumbLink,
  UiBreadcrumbPage,
  UiBreadcrumbSeparator,
  UiBreadcrumbEllipsis,
] as const;

@Directive({ selector: '[uiKbd]', host: { 'data-slot': 'kbd' } })
export class UiKbd {}

@Directive({ selector: '[uiKbdGroup]', host: { 'data-slot': 'kbd-group' } })
export class UiKbdGroup {}

export const UiKbdImports = [UiKbd, UiKbdGroup] as const;

@Directive({ selector: '[uiSkeleton]', host: { 'data-slot': 'skeleton' } })
export class UiSkeleton {}

@Component({
  selector: 'ui-spinner, [uiSpinner]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'spinner', role: 'status', 'aria-label': 'Loading' },
  template: `<span class="sr-only">Loading</span>`,
})
export class UiSpinner {}

export const UiSpinnerImports = [UiSpinner] as const;

@Directive({ selector: '[uiTableContainer]', host: { 'data-slot': 'table-container' } })
export class UiTableContainer {}

@Directive({ selector: 'table[uiTable], [uiTable]', host: { 'data-slot': 'table' } })
export class UiTable {}

@Directive({ selector: 'thead[uiTHead], [uiTHead]', host: { 'data-slot': 'table-header' } })
export class UiTHead {}

@Directive({ selector: 'tbody[uiTBody], [uiTBody]', host: { 'data-slot': 'table-body' } })
export class UiTBody {}

@Directive({ selector: 'tfoot[uiTFoot], [uiTFoot]', host: { 'data-slot': 'table-footer' } })
export class UiTFoot {}

@Directive({ selector: 'tr[uiTr], [uiTr]', host: { 'data-slot': 'table-row' } })
export class UiTr {}

@Directive({ selector: 'th[uiTh], [uiTh]', host: { 'data-slot': 'table-head' } })
export class UiTh {}

@Directive({ selector: 'td[uiTd], [uiTd]', host: { 'data-slot': 'table-cell' } })
export class UiTd {}

@Directive({ selector: 'caption[uiCaption], [uiCaption]', host: { 'data-slot': 'table-caption' } })
export class UiCaption {}

export const UiTableImports = [
  UiTableContainer,
  UiTable,
  UiTHead,
  UiTBody,
  UiTFoot,
  UiTr,
  UiTh,
  UiTd,
  UiCaption,
] as const;

@Directive({ selector: 'select[uiNativeSelect], [uiNativeSelect]', host: { 'data-slot': 'native-select' } })
export class UiNativeSelect {}

@Directive({ selector: 'option[uiNativeSelectOption]', host: { 'data-slot': 'native-select-option' } })
export class UiNativeSelectOption {}

@Directive({ selector: 'optgroup[uiNativeSelectOptGroup]', host: { 'data-slot': 'native-select-optgroup' } })
export class UiNativeSelectOptGroup {}

export const UiNativeSelectImports = [UiNativeSelect, UiNativeSelectOption, UiNativeSelectOptGroup] as const;
