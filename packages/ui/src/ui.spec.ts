import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  UiAlertImports,
  UiBadge,
  UiButtonImports,
  UiCardImports,
  UiCheckboxImports,
  UiInputImports,
  UiPickerImports,
  UiSwitchImports,
  UiTabsImports,
} from './index';

describe('@ui-sdk-angular/ui', () => {
  it('sets button slot, variant, and size data attributes', () => {
    @Component({
      imports: [UiButtonImports],
      template: `<button uiButton variant="outline" size="sm">Save</button>`,
    })
    class Host {}

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('data-slot')).toBe('button');
    expect(button.getAttribute('data-variant')).toBe('outline');
    expect(button.getAttribute('data-size')).toBe('sm');
  });

  it('renders presentational card, badge, and alert slots', () => {
    @Component({
      imports: [UiCardImports, UiBadge, UiAlertImports],
      template: `
        <section uiCard>
          <div uiCardHeader>
            <h2 uiCardTitle>Summary</h2>
            <p uiCardDescription>Details</p>
          </div>
          <div uiCardContent>
            <span uiBadge variant="secondary">Beta</span>
          </div>
          <div uiCardFooter>Done</div>
        </section>
        <div uiAlert variant="destructive">
          <h3 uiAlertTitle>Error</h3>
          <p uiAlertDescription>Failed to save</p>
        </div>
      `,
    })
    class Host {}

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-slot="card"] [data-slot="card-title"]')?.textContent).toBe('Summary');
    expect(el.querySelector('[data-slot="badge"]')?.getAttribute('data-variant')).toBe('secondary');
    expect(el.querySelector('[role="alert"]')?.getAttribute('data-variant')).toBe('destructive');
  });

  it('toggles uiSwitch and uiCheckbox state on click', () => {
    @Component({
      imports: [UiSwitchImports, UiCheckboxImports],
      template: `
        <button uiSwitch #sw="uiSwitch" aria-label="Alerts"><span uiSwitchThumb></span></button>
        <span data-testid="sw-state">{{ sw.state().checked ? 'on' : 'off' }}</span>
        <button uiCheckbox #cb="uiCheckbox" aria-label="Accept"><span *uiCheckboxIndicator>✓</span></button>
        <span data-testid="cb-state">{{ cb.state().checked ? 'yes' : 'no' }}</span>
      `,
    })
    class Host {}

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="sw-state"]')?.textContent).toBe('off');
    expect(el.querySelector('[data-testid="cb-state"]')?.textContent).toBe('no');

    (el.querySelector('[role="switch"]') as HTMLButtonElement).click();
    (el.querySelector('[role="checkbox"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="sw-state"]')?.textContent).toBe('on');
    expect(el.querySelector('[data-testid="cb-state"]')?.textContent).toBe('yes');
  });

  it('switches panels with uiTabs', () => {
    @Component({
      imports: [UiTabsImports],
      template: `
        <div uiTabs defaultValue="first">
          <div uiTabsList>
            <button uiTabsTab value="first">First</button>
            <button uiTabsTab value="second">Second</button>
          </div>
          <div uiTabsPanel value="first">Panel one</div>
          <div uiTabsPanel value="second">Panel two</div>
        </div>
      `,
    })
    class Host {}

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const tabs = el.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    const panels = el.querySelectorAll<HTMLElement>('[data-slot="tabs-panel"]');

    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(panels[0].hasAttribute('hidden')).toBe(false);
    expect(panels[1].hasAttribute('hidden')).toBe(true);

    tabs[1].click();
    fixture.detectChanges();

    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(panels[0].hasAttribute('hidden')).toBe(true);
    expect(panels[1].hasAttribute('hidden')).toBe(false);
  });

  it('renders ui-picker and updates selected value', () => {
    @Component({
      imports: [UiPickerImports],
      template: `
        <ui-picker
          title="Fruit"
          [options]="options"
          [value]="selected()"
          (valueChange)="selected.set($event)"
        />
      `,
    })
    class Host {
      options = [
        { value: 'apple', label: 'Apple' },
        { value: 'banana', label: 'Banana' },
      ];
      selected = signal<string | string[] | null>('apple');
    }

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('button[data-slot="popover-trigger"]') as HTMLButtonElement;
    expect(trigger.textContent?.trim()).toBe('Apple');

    trigger.click();
    fixture.detectChanges();

    const banana = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="option"]')).find(
      (btn) => btn.textContent?.trim() === 'Banana',
    );
    expect(banana).toBeTruthy();
    banana!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toBe('banana');
  });

  it('syncs controlled uiInput with two-way [(value)] binding', () => {
    @Component({
      imports: [UiInputImports],
      template: `<input uiInput [(value)]="text" aria-label="Name" />`,
    })
    class Host {
      text = signal('Meridian');
    }

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('Meridian');

    input.value = 'Updated';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.text()).toBe('Updated');
  });
});
