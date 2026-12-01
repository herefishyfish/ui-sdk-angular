import { Injectable } from '@angular/core';
import { type MenuColors, type MenuItem, type MenuPlacement, setMenuColors, showMenu } from '@nativescript-community/ui-menu';
import { Color, type View } from '@nativescript/core';

export interface NativeMenuOption {
  readonly label: string;
  readonly shortcut?: string;
  readonly disabled?: boolean;
  readonly destructive?: boolean;
  readonly checked?: boolean;
  readonly startsSection?: boolean;
  readonly sectionLabel?: string;
  readonly items?: readonly NativeMenuOption[];
  readonly select: () => void;
}

export interface NativeMenuRequest {
  readonly anchor: View;
  readonly side?: 'top' | 'bottom' | 'left' | 'right';
  readonly align?: 'start' | 'center' | 'end';
  readonly items: readonly NativeMenuOption[];
}

/** Shows UI SDK menus as platform menus via @nativescript-community/ui-menu with Meridian CSS tokens. */
@Injectable({ providedIn: 'root' })
export class NativeScriptMenuHost {
  async open(request: NativeMenuRequest): Promise<void> {
    if (__ANDROID__) setMenuColors(menuColors(request.anchor));
    const chosen = await showMenu({
      anchor: request.anchor,
      placement: menuPlacement(request),
      items: toNativeItems(request.items),
    });
    (chosen?.['item'] as NativeMenuOption | undefined)?.select();
  }
}

function toNativeItems(items: readonly NativeMenuOption[]): MenuItem[] {
  return items.flatMap((item) => [
    ...(item.startsSection ? [{ separator: true }] : []),
    ...(item.sectionLabel ? [{ title: item.sectionLabel, disabled: true }] : []),
    {
      title: item.label,
      subtitle: item.shortcut,
      disabled: item.disabled,
      destructive: item.destructive,
      checked: item.checked,
      items: item.items && toNativeItems(item.items),
      item,
    },
  ]);
}

const MENU_TOKENS: Record<keyof MenuColors, string> = {
  surface: '--popover',
  row: '--popover',
  selected: '--accent',
  onSelected: '--accent-foreground',
  onSurface: '--popover-foreground',
  onSurfaceVariant: '--muted-foreground',
  accent: '--primary',
  onAccent: '--primary-foreground',
  outline: '--border',
  error: '--destructive',
};

function menuColors(anchor: View): Partial<MenuColors> {
  const colors: Partial<MenuColors> = {};
  for (const [role, token] of Object.entries(MENU_TOKENS) as [keyof MenuColors, string][]) {
    const value = anchor.style.getCssVariable(token);
    if (value && Color.isValid(value)) colors[role] = argbHex(new Color(value));
  }
  return colors;
}

function argbHex({ a, r, g, b }: Color): string {
  return `#${[a, r, g, b].map((part) => part.toString(16).padStart(2, '0')).join('')}`;
}

function menuPlacement({ side, align }: NativeMenuRequest): MenuPlacement {
  return {
    horizontal: align ?? 'start',
    vertical: side === 'top' ? 'above' : side === 'bottom' ? 'below' : 'auto',
  };
}
