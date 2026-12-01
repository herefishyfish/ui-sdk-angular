import { ChangeDetectionStrategy, Component } from '@angular/core';

/** The Meridian mark: a cobalt tile with a meridian ring, longitude arc, equator and focal node. Colours follow the theme tokens. */
@Component({
  selector: 'web-site-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 24 24" class="size-full" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <rect width="24" height="24" rx="6" fill="var(--primary)" />
      <circle cx="12" cy="12" r="7" stroke="var(--primary-foreground)" stroke-width="1.75" />
      <ellipse cx="12" cy="12" rx="3.4" ry="7" stroke="var(--primary-foreground)" stroke-width="1.4" opacity="0.85" />
      <line x1="5" y1="12" x2="19" y2="12" stroke="var(--primary-foreground)" stroke-width="1.6" />
      <circle cx="12" cy="12" r="2" fill="var(--chart-2)" stroke="var(--primary-foreground)" stroke-width="0.9" />
    </svg>
  `,
})
export class SiteLogo {}
