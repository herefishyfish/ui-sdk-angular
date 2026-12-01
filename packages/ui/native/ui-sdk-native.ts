import { DOCUMENT, IMAGE_CONFIG } from '@angular/common';
import {
  type EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
} from '@angular/core';
import { ModalDialogService, registerElement } from '@nativescript/angular';
import { Canvas } from '@nativescript/canvas';
import { Application, CSSType, Style, unsetValue, ViewBase } from '@nativescript/core';
import { Input, TextArea } from '@triniwiz/nativescript-masonkit';
import { masonMeta } from '@triniwiz/nativescript-masonkit/angular';
import { Div, Span } from '@triniwiz/nativescript-masonkit/web';
import { UiDialogService, UiPickerHost } from '@ui-sdk-angular/ui';
import { OptionElement, SelectElement } from './select-element';
import { NativeScriptDialogService } from './ui/dialog-service';
import { NativeScriptPickerHost } from './ui/picker-host';

/** Theme scope classes for native modal windows not mounted under the root Page. */
export function themeClasses(): string[] {
  const dark = Application.getRootView()?.cssClasses.has('ns-dark') ?? false;
  return [dark ? 'ns-dark' : 'ns-light'];
}

type NativeViewRecord = ViewBase & Record<string, unknown>;
type ListenerMap = Map<EventListenerOrEventListenerObject, () => void>;

const tapListeners = new WeakMap<ViewBase, ListenerMap>();
const styleValues = new WeakMap<Style, Map<string, string>>();
const domAttrs = new WeakMap<ViewBase, Map<string, string>>();
const slotValues = new WeakMap<ViewBase, string>();
const divTextSpans = new WeakMap<Div, Span>();
const divTextValues = new WeakMap<Div, string>();

/** Attributes read only by @ui-sdk/core (never by NativeScript CSS/views); storing them off-view avoids idProperty CSS invalidation. */
function isOffViewAttr(name: string, value?: string): boolean {
  return (
    name.startsWith('aria-') ||
    name === 'role' ||
    name === 'tabindex' ||
    (name === 'id' && (value === undefined || value.startsWith('ui-sdk-')))
  );
}

function getViewAttr(view: NativeViewRecord, name: string): unknown {
  const stored = domAttrs.get(view);
  if (stored?.has(name)) return stored.get(name);
  if (name === 'hidden') return undefined;
  return view[name];
}

function toCamelCase(name: string): string {
  return name.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
}

function tagOf(view: NativeViewRecord): string {
  const raw = (view['nodeName'] || view.cssType || view.typeName || '').toString();
  return raw.toUpperCase();
}

function matchesSingle(view: NativeViewRecord, selector: string): boolean {
  const sel = selector.trim();
  if (!sel || sel === '*') return true;
  if (sel.includes(':')) return false;
  let rest = sel;
  const tagMatch = rest.match(/^[a-zA-Z][\w-]*/);
  if (tagMatch) {
    if (tagOf(view) !== tagMatch[0].toUpperCase()) return false;
    rest = rest.slice(tagMatch[0].length);
  }
  const attrMatches = [...rest.matchAll(/\[([^\]=]+)(?:=["']?([^\]"']*)["']?)?\]/g)];
  for (const [, name, expected] of attrMatches) {
    const val = getViewAttr(view, name);
    if (val === undefined || val === null) return false;
    if (expected !== undefined && String(val) !== expected) return false;
  }
  rest = rest.replace(/\[[^\]]+\]/g, '');
  for (const cls of rest.split('.').filter(Boolean)) {
    if (!view.cssClasses?.has(cls)) return false;
  }
  return true;
}

function matchesSelector(view: NativeViewRecord, selector: string): boolean {
  return selector.split(',').some((part) => matchesSingle(view, part));
}

function syntheticClickEvent(view: NativeViewRecord): Record<string, unknown> {
  const event: Record<string, unknown> = {
    type: 'click',
    target: view,
    currentTarget: view,
    button: 0,
    detail: 1,
    defaultPrevented: false,
    bubbles: true,
    cancelable: true,
    preventDefault() {
      event['defaultPrevented'] = true;
    },
    stopPropagation() {},
    stopImmediatePropagation() {},
  };
  return event;
}

/** Providers @ui-sdk/angular and @ui-sdk-angular/ui need to run on NativeScript views. */
export function provideUiSdkNativeScript(): EnvironmentProviders {
  return makeEnvironmentProviders([
    ModalDialogService,
    { provide: UiDialogService, useExisting: NativeScriptDialogService },
    { provide: UiPickerHost, useExisting: NativeScriptPickerHost },
    provideEnvironmentInitializer(() => {
      const document = inject(DOCUMENT) as unknown as Record<string, unknown>;
      document['querySelector'] ??= () => null;
      document['querySelectorAll'] ??= () => [];
      document['getElementById'] ??= () => null;
      document['addEventListener'] ??= () => undefined;
      document['removeEventListener'] ??= () => undefined;
      document['activeElement'] ??= null;
      document['defaultView'] ??= globalThis;
      document['documentElement'] ??= {
        dir: 'ltr',
        style: { getPropertyValue: () => '', setProperty: () => undefined, removeProperty: () => '' },
        getAttribute: () => null,
      };
      document['createTreeWalker'] ??= (root: unknown) => {
        const stack: unknown[] = [];
        const pushChildren = (node: unknown) => {
          const rec = node as NativeViewRecord | null | undefined;
          const children: unknown[] = [];
          if (rec && typeof rec.eachChild === 'function') {
            rec.eachChild((c) => {
              children.push(c);
              return true;
            });
          } else if (Array.isArray(rec?.['_children'])) {
            children.push(...(rec['_children'] as unknown[]));
          }
          for (let i = children.length - 1; i >= 0; i--) stack.push(children[i]);
        };
        pushChildren(root);
        let currentNode: unknown = root;
        return {
          get currentNode() {
            return currentNode;
          },
          nextNode() {
            if (stack.length === 0) return null;
            currentNode = stack.pop();
            pushChildren(currentNode);
            return currentNode;
          },
        };
      };
      // NativeScriptDocument.createElement throws; override so @ui-sdk/core's enforceHidden/writeStyle never crashes.
      document['createElement'] = () => ({
        id: '',
        nonce: '',
        textContent: '',
        style: { getPropertyValue: () => '', setProperty: () => undefined, removeProperty: () => '' },
        setAttribute: () => undefined,
        getAttribute: () => null,
        removeAttribute: () => undefined,
        remove: () => undefined,
        after: () => undefined,
        before: () => undefined,
        prepend: () => undefined,
        append: () => undefined,
        querySelectorAll: () => [],
      });
      try {
        Object.defineProperty(document, 'head', { value: null, configurable: true, writable: true });
      } catch {
        // Ignore if non-configurable; createElement override above still protects writeStyle().
      }
      // @ui-sdk/core reads bare `document.activeElement` (e.g. tabs press()).
      (globalThis as unknown as Record<string, unknown>)['document'] ??= document;

      const proto = ViewBase.prototype as unknown as Record<string, unknown>;
      if (!Object.getOwnPropertyDescriptor(ViewBase.prototype, 'isConnected')) {
        Object.defineProperty(ViewBase.prototype, 'isConnected', {
          get(this: NativeViewRecord) {
            return Boolean(this.isLoaded);
          },
          configurable: true,
        });
      }
      if (!Object.getOwnPropertyDescriptor(ViewBase.prototype, 'ownerDocument')) {
        Object.defineProperty(ViewBase.prototype, 'ownerDocument', {
          get() {
            return document;
          },
          configurable: true,
        });
      }
      proto['nodeType'] ??= 1;

      // Mirror `data-slot` onto a `ui-slot-<name>` CSS class so NativeScript indexes ui-theme.css
      // in O(1) SelectorScope.class buckets instead of evaluating 150+ universal attribute rules per view.
      if (!Object.getOwnPropertyDescriptor(ViewBase.prototype, 'data-slot')) {
        Object.defineProperty(ViewBase.prototype, 'data-slot', {
          configurable: true,
          enumerable: true,
          get(this: NativeViewRecord) {
            return slotValues.get(this);
          },
          set(this: NativeViewRecord, value: unknown) {
            const prev = slotValues.get(this);
            const next = value === undefined || value === null || value === '' ? undefined : String(value);
            if (prev === next) return;
            if (prev) this.cssClasses?.delete(`ui-slot-${prev}`);
            if (next) {
              slotValues.set(this, next);
              this.cssClasses?.add(`ui-slot-${next}`);
            } else {
              slotValues.delete(this);
            }
            if (this.isLoaded) {
              (this as unknown as { _onCssStateChange?: () => void })._onCssStateChange?.();
            }
          },
        });
      }

      // classNameProperty.valueChanged clears cssClasses before calling _onCssStateChange();
      // re-inject `ui-slot-<name>` right before CSS matching so host `data-slot` survives `class="..."`.
      const origOnCssStateChange = proto['_onCssStateChange'] as
        | (((this: NativeViewRecord) => unknown) & { __uiSdkSlotSync?: boolean })
        | undefined;
      if (origOnCssStateChange && !origOnCssStateChange.__uiSdkSlotSync) {
        const syncedCss = function (this: NativeViewRecord) {
          const slot = slotValues.get(this);
          if (slot) this.cssClasses?.add(`ui-slot-${slot}`);
          return origOnCssStateChange.call(this);
        };
        (syncedCss as { __uiSdkSlotSync?: boolean }).__uiSdkSlotSync = true;
        proto['_onCssStateChange'] = syncedCss;
      }

      if (!Object.getOwnPropertyDescriptor(ViewBase.prototype, 'parentNode')) {
        Object.defineProperty(ViewBase.prototype, 'parentNode', {
          configurable: true,
          get(this: NativeViewRecord) {
            return this.parent ?? null;
          },
        });
      }
      if (!Object.getOwnPropertyDescriptor(ViewBase.prototype, 'parentElement')) {
        Object.defineProperty(ViewBase.prototype, 'parentElement', {
          configurable: true,
          get(this: NativeViewRecord) {
            return this.parent ?? null;
          },
        });
      }
      if (!Object.getOwnPropertyDescriptor(ViewBase.prototype, 'childNodes')) {
        Object.defineProperty(ViewBase.prototype, 'childNodes', {
          configurable: true,
          get(this: NativeViewRecord) {
            const children = this['_children'];
            return Array.isArray(children) ? children : [];
          },
        });
      }
      if (!Object.getOwnPropertyDescriptor(ViewBase.prototype, 'textContent')) {
        Object.defineProperty(ViewBase.prototype, 'textContent', {
          configurable: true,
          get(this: NativeViewRecord) {
            return typeof this['text'] === 'string' ? this['text'] : '';
          },
          set(this: NativeViewRecord, value: unknown) {
            this['text'] = value === undefined || value === null ? '' : String(value);
          },
        });
      }
      // MasonKit's Div inherits textContentProperty without a native text setter; host a child Span so
      // @ui-sdk/angular's useText() renders text inside block tags (h2, th, td, button) such as Calendar.
      if (!Object.getOwnPropertyDescriptor(Div.prototype, 'textContent')) {
        Object.defineProperty(Div.prototype, 'textContent', {
          configurable: true,
          get(this: Div) {
            return divTextValues.get(this) ?? '';
          },
          set(this: Div, value: unknown) {
            const next = value === undefined || value === null ? '' : String(value);
            divTextValues.set(this, next);
            let span = divTextSpans.get(this);
            if (!span) {
              if (!next) return;
              span = new Span();
              divTextSpans.set(this, span);
              (this as unknown as { addChild(child: Span): void }).addChild(span);
            }
            (span as unknown as { textContent: string }).textContent = next;
          },
        });
      }

      proto['setAttribute'] ??= function (this: NativeViewRecord, name: string, value: string) {
        if (isOffViewAttr(name, value)) {
          let map = domAttrs.get(this);
          if (!map) {
            map = new Map();
            domAttrs.set(this, map);
          }
          map.set(name, value);
          return;
        }
        if (name === 'hidden') {
          let map = domAttrs.get(this);
          if (!map) {
            map = new Map();
            domAttrs.set(this, map);
          }
          map.set('hidden', value);
          this.hidden = true;
          this['visibility'] = 'collapse';
          (this.style as unknown as Record<string, unknown>)['display'] = 'none';
          if (this.isLoaded) {
            (this as unknown as { _onCssStateChange?: () => void })._onCssStateChange?.();
          }
          return;
        }
        if (this[name] !== value) {
          this[name] = value;
          if (this.isLoaded && name.startsWith('data-') && name !== 'data-slot') {
            (this as unknown as { _onCssStateChange?: () => void })._onCssStateChange?.();
          }
        }
      };
      proto['getAttribute'] ??= function (this: NativeViewRecord, name: string) {
        const val = getViewAttr(this, name);
        return val === undefined || val === null ? null : String(val);
      };
      proto['hasAttribute'] ??= function (this: NativeViewRecord, name: string) {
        const val = getViewAttr(this, name);
        return val !== undefined && val !== null;
      };
      proto['toggleAttribute'] ??= function (this: NativeViewRecord, name: string, force?: boolean) {
        const has = (this as unknown as Element).hasAttribute(name);
        const next = force === undefined ? !has : Boolean(force);
        if (next) (this as unknown as Element).setAttribute(name, '');
        else (this as unknown as Element).removeAttribute(name);
        return next;
      };
      proto['removeAttribute'] ??= function (this: NativeViewRecord, name: string) {
        if (name === 'hidden') {
          domAttrs.get(this)?.delete('hidden');
          this.hidden = false;
          this['visibility'] = 'visible';
          (this.style as unknown as Record<string, unknown>)['display'] = unsetValue;
          if (this.isLoaded) {
            (this as unknown as { _onCssStateChange?: () => void })._onCssStateChange?.();
          }
          return;
        }
        const map = domAttrs.get(this);
        if (map?.delete(name)) return;
        if (this[name] !== undefined) {
          this[name] = undefined;
          if (this.isLoaded && name.startsWith('data-') && name !== 'data-slot') {
            (this as unknown as { _onCssStateChange?: () => void })._onCssStateChange?.();
          }
        }
      };
      proto['matches'] ??= function (this: NativeViewRecord, selector: string) {
        return matchesSelector(this, selector);
      };
      proto['closest'] ??= function (this: NativeViewRecord, selector: string) {
        let cur: NativeViewRecord | undefined = this;
        while (cur) {
          if (matchesSelector(cur, selector)) return cur as unknown as Element;
          cur = cur.parent as NativeViewRecord | undefined;
        }
        return null;
      };
      proto['contains'] ??= function (this: NativeViewRecord, other: Node | null) {
        let cur = other as unknown as NativeViewRecord | undefined;
        while (cur) {
          if (cur === this) return true;
          cur = cur.parent as NativeViewRecord | undefined;
        }
        return false;
      };
      proto['querySelector'] ??= () => null;
      proto['querySelectorAll'] ??= () => [];
      proto['getAnimations'] ??= () => [];
      proto['getBoundingClientRect'] ??= function (this: NativeViewRecord) {
        const size = typeof (this as unknown as { getActualSize?: () => { width: number; height: number } }).getActualSize === 'function'
          ? (this as unknown as { getActualSize: () => { width: number; height: number } }).getActualSize()
          : { width: 0, height: 0 };
        return {
          x: 0,
          y: 0,
          top: 0,
          left: 0,
          right: size.width,
          bottom: size.height,
          width: size.width,
          height: size.height,
          toJSON() {
            return this;
          },
        } as DOMRect;
      };
      proto['focus'] ??= () => undefined;
      proto['blur'] ??= () => undefined;
      proto['dispatchEvent'] ??= () => true;
      proto['scrollIntoView'] ??= () => undefined;
      proto['getRootNode'] ??= function (this: NativeViewRecord) {
        return document;
      };
      proto['compareDocumentPosition'] ??= () => 0;

      // @ui-sdk/core writes inline styles and CSS variables via CSSStyleDeclaration methods on el.style.
      const styleProto = Style.prototype as unknown as Partial<CSSStyleDeclaration> & Record<string, unknown>;
      styleProto.getPropertyValue ??= function (this: Style, name: string): string {
        if (name.startsWith('--')) {
          return this.getCssVariable(name) ?? '';
        }
        return styleValues.get(this)?.get(name) ?? '';
      };
      styleProto.setProperty ??= function (this: Style, name: string, value: string | null): void {
        if (value === null || value === '') {
          styleProto.removeProperty?.call(this, name);
          return;
        }
        if (name.startsWith('--')) {
          this.setUnscopedCssVariable(name, value);
          return;
        }
        let map = styleValues.get(this);
        if (!map) {
          map = new Map();
          styleValues.set(this, map);
        }
        map.set(name, value);
        const key = toCamelCase(name);
        if (key in this) {
          try {
            (this as unknown as Record<string, unknown>)[key] = value;
          } catch {
            // Web-only CSS value unsupported by NativeScript's parser; keep in map only.
          }
        }
      };
      styleProto.removeProperty ??= function (this: Style, name: string): string {
        if (name.startsWith('--')) {
          const prev = this.getCssVariable(name) ?? '';
          this.removeUnscopedCssVariable(name);
          return prev;
        }
        const map = styleValues.get(this);
        const prev = map?.get(name) ?? '';
        map?.delete(name);
        const key = toCamelCase(name);
        if (key in this) {
          try {
            (this as unknown as Record<string, unknown>)[key] = unsetValue;
          } catch {
            // Ignore read-only or non-CssProperty keys.
          }
        }
        return prev;
      };

      // @ui-sdk/core's watchValue() reads Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').
      // MasonKit's Input/TextArea inherit `value` from their common base class, so hoist it onto the leaf prototype.
      for (const ctor of [Input, TextArea]) {
        const leaf = ctor.prototype as unknown as Record<string, unknown>;
        if (!Object.getOwnPropertyDescriptor(leaf, 'value')) {
          let cursor = Object.getPrototypeOf(leaf);
          let desc: PropertyDescriptor | undefined;
          while (cursor && !desc) {
            desc = Object.getOwnPropertyDescriptor(cursor, 'value');
            cursor = Object.getPrototypeOf(cursor);
          }
          if (desc) {
            Object.defineProperty(leaf, 'value', { ...desc, configurable: true });
          } else {
            Object.defineProperty(leaf, 'value', {
              configurable: true,
              enumerable: true,
              get(this: Record<string, unknown>) {
                return (this['text'] as string | undefined) ?? '';
              },
              set(this: Record<string, unknown>, v: string) {
                this['text'] = v ?? '';
              },
            });
          }
        }
      }

      // Bridge DOM 'click' listeners to NativeScript's 'tap' event without breaking Observable.addEventListener.
      const origAdd = ViewBase.prototype.addEventListener;
      const origRemove = ViewBase.prototype.removeEventListener;
      if (!(origAdd as unknown as { __uiSdkWrapped?: boolean }).__uiSdkWrapped) {
        const wrappedAdd = function (
          this: NativeViewRecord,
          type: string,
          listener: EventListenerOrEventListenerObject | null,
          thisArg?: unknown,
        ) {
          if (type !== 'click') {
            return origAdd.call(this, type, listener as never, thisArg as never);
          }
          if (!listener) return;
          let map = tapListeners.get(this);
          if (!map) {
            map = new Map();
            tapListeners.set(this, map);
          }
          if (map.has(listener)) return;
          const handler = () => {
            const ev = syntheticClickEvent(this) as unknown as Event;
            if (typeof listener === 'function') listener.call(this as unknown as EventTarget, ev);
            else listener.handleEvent(ev);
          };
          map.set(listener, handler);
          origAdd.call(this, 'tap', handler);
        };
        (wrappedAdd as unknown as { __uiSdkWrapped?: boolean }).__uiSdkWrapped = true;
        proto.addEventListener = wrappedAdd as unknown as Element['addEventListener'];

        proto.removeEventListener = function (
          this: NativeViewRecord,
          type: string,
          listener: EventListenerOrEventListenerObject | null,
          thisArg?: unknown,
        ) {
          if (type !== 'click') {
            return origRemove.call(this, type, listener as never, thisArg as never);
          }
          if (!listener) return;
          const map = tapListeners.get(this);
          const handler = map?.get(listener);
          if (handler) {
            origRemove.call(this, 'tap', handler);
            map?.delete(listener);
          }
        } as unknown as Element['removeEventListener'];
      }
    }),
    { provide: IMAGE_CONFIG, useValue: { disableImageSizeWarning: true, disableImageLazyLoadWarning: true } },
  ]);
}

const BLOCK_TAGS = ['button', 'a', 'li', 'kbd', 'label', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
const TABLE_TAGS = ['table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td'];
const TEXT_TAGS = ['ng-icon'];

/** Element mappings UI SDK markup needs on MasonKit. Call after installMasonKit(), before bootstrap. */
export function registerUiSdkNativeElements(): void {
  for (const tag of [...BLOCK_TAGS, ...TABLE_TAGS]) {
    @CSSType(tag)
    class Block extends Div {}
    registerElement(tag, () => Block, masonMeta);
  }
  registerElement('select', () => SelectElement, masonMeta);
  registerElement('option', () => OptionElement, masonMeta);
  for (const tag of TEXT_TAGS) registerElement(tag, () => Span, masonMeta);
  registerElement('Canvas', () => Canvas);
}
