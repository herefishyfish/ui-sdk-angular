import '@angular/compiler';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';

// jsdom omits standard browser APIs that @ui-sdk/core relies on for motion and top-layer popups.
if (typeof Element !== 'undefined' && !Element.prototype.getAnimations) {
  Element.prototype.getAnimations = () => [];
}
if (typeof performance !== 'undefined' && !performance.getEntriesByType) {
  (performance as unknown as { getEntriesByType: () => PerformanceEntryList }).getEntriesByType = () => [];
}
if (typeof HTMLElement !== 'undefined') {
  const proto = HTMLElement.prototype as unknown as {
    showPopover?: () => void;
    hidePopover?: () => void;
  };
  if (!proto.showPopover) proto.showPopover = () => undefined;
  if (!proto.hidePopover) proto.hidePopover = () => undefined;
}
if (typeof window !== 'undefined' && !window.ResizeObserver) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}

setupTestBed();
