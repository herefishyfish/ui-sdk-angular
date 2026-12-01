import { booleanAttribute, Directive, input } from '@angular/core';
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@ui-sdk/angular/accordion';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogShortcut,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@ui-sdk/angular/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@ui-sdk/angular/avatar';
import { Button } from '@ui-sdk/angular/button';
import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarMonthSelect,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
} from '@ui-sdk/angular/calendar';
import { Checkbox, CheckboxGroup, CheckboxIndicator } from '@ui-sdk/angular/checkbox';
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/angular/collapsible';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/angular/dialog';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerOutlet,
  DrawerShortcut,
  DrawerTitle,
  DrawerTrigger,
} from '@ui-sdk/angular/drawer';
import {
  HoverCard,
  HoverCardArrow,
  HoverCardContent,
  HoverCardTrigger,
} from '@ui-sdk/angular/hover-card';
import { Input, InputClear, InputGroup } from '@ui-sdk/angular/input';
import { Label } from '@ui-sdk/angular/label';
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuItemIndicator,
  MenuItems,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubTrigger,
  MenuTrigger,
} from '@ui-sdk/angular/menu';
import {
  Popover,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverShortcut,
  PopoverTitle,
  PopoverTrigger,
} from '@ui-sdk/angular/popover';
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@ui-sdk/angular/progress';
import { Radio, RadioGroup, RadioIndicator } from '@ui-sdk/angular/radio';
import {
  Select,
  SelectClear,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItem,
  SelectItemIcon,
  SelectItemIndicator,
  SelectItemText,
  SelectItems,
  SelectLabel,
  SelectList,
  SelectSelectAll,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/angular/select';
import { Separator } from '@ui-sdk/angular/separator';
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from '@ui-sdk/angular/slider';
import { Switch, SwitchThumb } from '@ui-sdk/angular/switch';
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab, TabsTabIcon } from '@ui-sdk/angular/tabs';
import { Textarea } from '@ui-sdk/angular/textarea';
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from '@ui-sdk/angular/toast';
import { Toggle, ToggleGroup, ToggleIcon } from '@ui-sdk/angular/toggle';
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from '@ui-sdk/angular/tooltip';

export type UiButtonVariant = 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
export type UiButtonSize = 'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg';

/** Companion styling directive on `[uiButton]` for shadcn-style variants and sizes. */
@Directive({
  selector: '[uiButton]',
  host: {
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
  },
})
export class UiButtonStyle {
  readonly variant = input<UiButtonVariant>('default');
  readonly size = input<UiButtonSize>('default');
}

/** Companion styling directive on `input[uiInput]` for invalid state styling. */
@Directive({
  selector: 'input[uiInput]',
  host: {
    '[attr.aria-invalid]': 'invalid() ? "true" : null',
    '[attr.data-invalid]': 'invalid() ? "" : null',
  },
})
export class UiInputStyle {
  readonly invalid = input(false, { transform: booleanAttribute });
}

export type UiAvatarSize = 'default' | 'sm' | 'lg';

@Directive({
  selector: '[uiAvatar]',
  host: {
    '[attr.data-size]': 'size()',
  },
})
export class UiAvatarStyle {
  readonly size = input<UiAvatarSize>('default');
}

export type UiTabsListVariant = 'default' | 'line';

@Directive({
  selector: '[uiTabsList]',
  host: {
    '[attr.data-variant]': 'variant()',
  },
})
export class UiTabsListStyle {
  readonly variant = input<UiTabsListVariant>('default');
}

export type UiToggleVariant = 'default' | 'outline';

@Directive({
  selector: '[uiToggle]',
  host: {
    '[attr.data-variant]': 'variant()',
  },
})
export class UiToggleStyle {
  readonly variant = input<UiToggleVariant>('default');
}

@Directive({ selector: '[uiDialogHeader]', host: { 'data-slot': 'dialog-header' } })
export class UiDialogHeader {}

@Directive({ selector: '[uiDialogFooter]', host: { 'data-slot': 'dialog-footer' } })
export class UiDialogFooter {}

@Directive({ selector: '[uiAlertDialogHeader]', host: { 'data-slot': 'alert-dialog-header' } })
export class UiAlertDialogHeader {}

@Directive({ selector: '[uiAlertDialogFooter]', host: { 'data-slot': 'alert-dialog-footer' } })
export class UiAlertDialogFooter {}

@Directive({ selector: '[uiDrawerHeader]', host: { 'data-slot': 'drawer-header' } })
export class UiDrawerHeader {}

@Directive({ selector: '[uiDrawerFooter]', host: { 'data-slot': 'drawer-footer' } })
export class UiDrawerFooter {}

export const UiButtonImports = [Button, UiButtonStyle] as const;
export const UiInputImports = [Input, UiInputStyle, InputGroup, InputClear] as const;
export const UiTextareaImports = [Textarea] as const;
export const UiLabelImports = [Label] as const;
export const UiCheckboxImports = [Checkbox, CheckboxIndicator, CheckboxGroup] as const;
export const UiSwitchImports = [Switch, SwitchThumb] as const;
export const UiRadioImports = [RadioGroup, Radio, RadioIndicator] as const;
export const UiTabsImports = [Tabs, TabsList, UiTabsListStyle, TabsTab, TabsTabIcon, TabsIndicator, TabsPanel] as const;
export const UiAccordionImports = [Accordion, AccordionItem, AccordionHeader, AccordionTrigger, AccordionPanel] as const;
export const UiCollapsibleImports = [Collapsible, CollapsibleTrigger, CollapsiblePanel] as const;
export const UiDialogImports = [
  Dialog,
  DialogTrigger,
  DialogBackdrop,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogShortcut,
  UiDialogHeader,
  UiDialogFooter,
] as const;
export const UiAlertDialogImports = [
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogClose,
  AlertDialogShortcut,
  UiAlertDialogHeader,
  UiAlertDialogFooter,
] as const;
export const UiDrawerImports = [
  Drawer,
  DrawerTrigger,
  DrawerBackdrop,
  DrawerContent,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
  DrawerHandle,
  DrawerOutlet,
  DrawerShortcut,
  UiDrawerHeader,
  UiDrawerFooter,
] as const;
export const UiPopoverImports = [
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverTitle,
  PopoverDescription,
  PopoverClose,
  PopoverArrow,
  PopoverShortcut,
] as const;
export const UiHoverCardImports = [HoverCard, HoverCardTrigger, HoverCardContent, HoverCardArrow] as const;
export const UiTooltipImports = [Tooltip, TooltipTrigger, TooltipContent, TooltipArrow, TooltipShortcut] as const;
export const UiMenuImports = [
  Menu,
  MenuSub,
  MenuTrigger,
  MenuContextTrigger,
  MenuSubTrigger,
  MenuContent,
  MenuItem,
  MenuCheckboxItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuItemIndicator,
  MenuItemIcon,
  MenuGroup,
  MenuGroupLabel,
  MenuSeparator,
  MenuShortcut,
  MenuItems,
] as const;
export const UiSelectImports = [
  Select,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  SelectClear,
  SelectContent,
  SelectInput,
  SelectList,
  SelectItem,
  SelectItemText,
  SelectItemIndicator,
  SelectItemIcon,
  SelectSelectAll,
  SelectGroup,
  SelectGroupLabel,
  SelectSeparator,
  SelectEmpty,
  SelectItems,
] as const;
export const UiSliderImports = [Slider, SliderControl, SliderTrack, SliderIndicator, SliderThumb, SliderValue] as const;
export const UiProgressImports = [Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue] as const;
export const UiAvatarImports = [Avatar, UiAvatarStyle, AvatarImage, AvatarFallback] as const;
export const UiSeparatorImports = [Separator] as const;
export const UiToggleImports = [Toggle, UiToggleStyle, ToggleIcon, ToggleGroup] as const;
export const UiCalendarImports = [
  Calendar,
  CalendarHeading,
  CalendarPrevious,
  CalendarNext,
  CalendarMonthSelect,
  CalendarYearSelect,
  CalendarGrid,
  CalendarWeekdays,
  CalendarWeekday,
  CalendarWeeks,
  CalendarDay,
] as const;
export const UiToastImports = [
  ToastRegion,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastAction,
  ToastClose,
] as const;

export { toast, createToaster } from '@ui-sdk/angular/toast';
export { createDialogController } from '@ui-sdk/angular/dialog';
export { createAlertDialogController, createConfirm } from '@ui-sdk/angular/alert-dialog';
export { createDrawerController } from '@ui-sdk/angular/drawer';
export { createMenuController } from '@ui-sdk/angular/menu';
export { createPopoverController } from '@ui-sdk/angular/popover';
export { createSelectController } from '@ui-sdk/angular/select';
export { createTabsController } from '@ui-sdk/angular/tabs';
export { createAccordionController } from '@ui-sdk/angular/accordion';
export { createSwitchController } from '@ui-sdk/angular/switch';
export { createCheckboxController } from '@ui-sdk/angular/checkbox';
export { createSliderController } from '@ui-sdk/angular/slider';
export { createTooltipController } from '@ui-sdk/angular/tooltip';
export { createCollapsibleController } from '@ui-sdk/angular/collapsible';
export { createRadioGroupController } from '@ui-sdk/angular/radio';
export { createToggleController, createToggleGroupController } from '@ui-sdk/angular/toggle';
