// NativeScript defines `window` without browser DOM classes, observers, or event/motion APIs
// that @ui-sdk/core touches. Imported first from main.ts so it runs before any UI SDK module evaluates.

function tagOf(value: unknown): string {
  if (!value || typeof value !== 'object') return '';
  const rec = value as Record<string, unknown>;
  const raw = rec['nodeName'] || rec['cssType'] || rec['typeName'] || '';
  return String(raw).toUpperCase();
}

function makeElementClass(tag?: string) {
  return class {
    static [Symbol.hasInstance](value: unknown): boolean {
      if (!value || typeof value !== 'object') return false;
      const rec = value as Record<string, unknown>;
      if (tag) return tagOf(value) === tag;
      return rec['nodeType'] === 1 || typeof rec['cssType'] === 'string';
    }
  };
}

class NoopObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): unknown[] {
    return [];
  }
}

class ShimEvent {
  type: string;
  bubbles: boolean;
  cancelable: boolean;
  composed: boolean;
  defaultPrevented = false;
  isTrusted = false;
  target: unknown = null;
  currentTarget: unknown = null;
  constructor(type: string, init?: { bubbles?: boolean; cancelable?: boolean; composed?: boolean }) {
    this.type = type;
    this.bubbles = Boolean(init?.bubbles);
    this.cancelable = Boolean(init?.cancelable);
    this.composed = Boolean(init?.composed);
  }
  preventDefault(): void {
    this.defaultPrevented = true;
  }
  stopPropagation(): void {}
  stopImmediatePropagation(): void {}
}

class ShimCustomEvent extends ShimEvent {
  detail: unknown;
  constructor(type: string, init?: { bubbles?: boolean; cancelable?: boolean; composed?: boolean; detail?: unknown }) {
    super(type, init);
    this.detail = init?.detail ?? null;
  }
}

class ShimDocument {
  static [Symbol.hasInstance](value: unknown): boolean {
    return Boolean(value && typeof value === 'object' && (value as Record<string, unknown>)['nodeType'] === 9);
  }
}

class ShimShadowRoot {
  static [Symbol.hasInstance](): boolean {
    return false;
  }
}

class ShimCSSStyleSheet {
  replaceSync(): void {}
}

const g = globalThis as unknown as Record<string, unknown>;

g['Node'] ??= makeElementClass();
g['Element'] ??= makeElementClass();
g['HTMLElement'] ??= makeElementClass();
g['Document'] ??= ShimDocument;
g['ShadowRoot'] ??= ShimShadowRoot;

for (const [name, tag] of [
  ['HTMLAnchorElement', 'A'],
  ['HTMLButtonElement', 'BUTTON'],
  ['HTMLDialogElement', 'DIALOG'],
  ['HTMLFieldSetElement', 'FIELDSET'],
  ['HTMLFormElement', 'FORM'],
  ['HTMLIFrameElement', 'IFRAME'],
  ['HTMLInputElement', 'INPUT'],
  ['HTMLLabelElement', 'LABEL'],
  ['HTMLMeterElement', 'METER'],
  ['HTMLOutputElement', 'OUTPUT'],
  ['HTMLProgressElement', 'PROGRESS'],
  ['HTMLSelectElement', 'SELECT'],
  ['HTMLSlotElement', 'SLOT'],
  ['HTMLTextAreaElement', 'TEXTAREA'],
] as const) {
  g[name] ??= makeElementClass(tag);
}

g['MutationObserver'] ??= NoopObserver;
g['ResizeObserver'] ??= NoopObserver;
g['IntersectionObserver'] ??= NoopObserver;

g['Event'] ??= ShimEvent;
g['CustomEvent'] ??= ShimCustomEvent;
g['MouseEvent'] ??= ShimEvent;
g['PointerEvent'] ??= ShimEvent;
g['KeyboardEvent'] ??= ShimEvent;
g['FocusEvent'] ??= ShimEvent;
g['InputEvent'] ??= ShimEvent;
g['ClipboardEvent'] ??= ShimEvent;

g['CSS'] ??= { supports: () => false, escape: (v: string) => v };
g['CSSStyleSheet'] ??= ShimCSSStyleSheet;
g['NodeFilter'] ??= {
  SHOW_ALL: 0xffffffff,
  SHOW_ELEMENT: 1,
  SHOW_TEXT: 4,
  FILTER_ACCEPT: 1,
  FILTER_REJECT: 2,
  FILTER_SKIP: 3,
};

const emptyComputedStyle = () => new Proxy({}, { get: () => '' });
g['getComputedStyle'] ??= emptyComputedStyle;
g['requestAnimationFrame'] ??= (cb: (time: number) => void) => setTimeout(() => cb(Date.now()), 16);
g['cancelAnimationFrame'] ??= (id: ReturnType<typeof setTimeout>) => clearTimeout(id);

// NativeScript Android ships V8 without ICU, so `Intl` is undefined.
// Provide minimal NumberFormat, DateTimeFormat, and Collator for @ui-sdk/core (Progress, Calendar, etc.).
if (typeof g['Intl'] === 'undefined') {
  const MONTHS_LONG = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const WEEKDAYS_NARROW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  class ShimNumberFormat {
    private readonly opts: Intl.NumberFormatOptions;
    constructor(_locales?: string | string[], options: Intl.NumberFormatOptions = {}) {
      this.opts = options;
    }
    format(value: number): string {
      const n = Number(value);
      if (!Number.isFinite(n)) return String(n);
      const maxFrac = this.opts.maximumFractionDigits ?? (this.opts.style === 'percent' ? 0 : 3);
      const minFrac = this.opts.minimumFractionDigits ?? 0;
      const scaled = this.opts.style === 'percent' ? n * 100 : n;
      const fixed = scaled.toFixed(Math.max(minFrac, Math.min(maxFrac, 6)));
      const trimmed = maxFrac > minFrac ? fixed.replace(/\.?0+$/, (m) => (m.startsWith('.') ? '' : m)) : fixed;
      if (this.opts.style === 'percent') return `${trimmed}%`;
      if (this.opts.style === 'currency') return `${this.opts.currency ?? '$'} ${trimmed}`;
      return trimmed;
    }
    formatToParts(value: number) {
      return [{ type: 'integer', value: this.format(value) }];
    }
    resolvedOptions() {
      return { locale: 'en-US', ...this.opts };
    }
  }

  class ShimDateTimeFormat {
    private readonly opts: Intl.DateTimeFormatOptions;
    constructor(_locales?: string | string[], options: Intl.DateTimeFormatOptions = {}) {
      this.opts = options;
    }
    private toDate(input?: Date | number): Date {
      return input instanceof Date ? input : input === undefined ? new Date() : new Date(input);
    }
    formatToParts(input?: Date | number): { type: string; value: string }[] {
      const d = this.toDate(input);
      const parts: { type: string; value: string }[] = [];
      const push = (type: string, value: string) => {
        if (parts.length) parts.push({ type: 'literal', value: ' ' });
        parts.push({ type, value });
      };
      if (this.opts.weekday) {
        const idx = d.getDay();
        const val =
          this.opts.weekday === 'narrow'
            ? WEEKDAYS_NARROW[idx]
            : this.opts.weekday === 'short'
              ? WEEKDAYS_SHORT[idx]
              : WEEKDAYS_LONG[idx];
        push('weekday', val);
      }
      if (this.opts.month) {
        const idx = d.getMonth();
        const val =
          this.opts.month === 'short'
            ? MONTHS_SHORT[idx]
            : this.opts.month === 'narrow'
              ? MONTHS_SHORT[idx][0]
              : this.opts.month === 'numeric'
                ? String(idx + 1)
                : this.opts.month === '2-digit'
                  ? String(idx + 1).padStart(2, '0')
                  : MONTHS_LONG[idx];
        push('month', val);
      }
      if (this.opts.day) {
        const val = this.opts.day === '2-digit' ? String(d.getDate()).padStart(2, '0') : String(d.getDate());
        push('day', val);
      }
      if (this.opts.year) {
        const val = this.opts.year === '2-digit' ? String(d.getFullYear()).slice(-2) : String(d.getFullYear());
        push('year', val);
      }
      if (!parts.length) {
        parts.push({ type: 'month', value: MONTHS_LONG[d.getMonth()] });
        parts.push({ type: 'literal', value: ' ' });
        parts.push({ type: 'day', value: String(d.getDate()) });
        parts.push({ type: 'literal', value: ', ' });
        parts.push({ type: 'year', value: String(d.getFullYear()) });
      }
      return parts;
    }
    format(input?: Date | number): string {
      return this.formatToParts(input).map((p) => p.value).join('');
    }
    resolvedOptions() {
      return { locale: 'en-US', calendar: 'gregory', timeZone: 'UTC', ...this.opts };
    }
  }

  class ShimCollator {
    compare(a: string, b: string): number {
      return a.localeCompare(b);
    }
  }

  g['Intl'] = {
    NumberFormat: ShimNumberFormat,
    DateTimeFormat: ShimDateTimeFormat,
    Collator: ShimCollator,
  };
}

g['window'] ??= g;
const win = g['window'] as Record<string, unknown>;
win['addEventListener'] ??= () => undefined;
win['removeEventListener'] ??= () => undefined;
win['getComputedStyle'] ??= emptyComputedStyle;
win['innerWidth'] ??= 0;
win['innerHeight'] ??= 0;
win['devicePixelRatio'] ??= 1;
win['matchMedia'] ??= (query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  addListener: () => undefined,
  removeListener: () => undefined,
  dispatchEvent: () => false,
});

if (typeof performance !== 'undefined') {
  const perf = performance as unknown as Record<string, unknown>;
  perf['getEntriesByType'] ??= () => [];
}

export {};
