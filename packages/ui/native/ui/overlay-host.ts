import {
  ApplicationRef,
  createComponent,
  ElementRef,
  EnvironmentInjector,
  inject,
  Injectable,
  Injector,
  type Renderer2,
  RendererFactory2,
  TemplateRef,
  type Type,
  type ViewContainerRef,
  type ViewRef,
} from '@angular/core';
import type { ViewWithBottomSheetBase } from '@nativescript-community/ui-bottomsheet';
import { confirm } from '@nativescript-community/ui-dialogs';
import { Drawer, type DrawerEventData } from '@nativescript-community/ui-drawer';
import { HorizontalPosition, showPopover, VerticalPosition } from '@nativescript-community/ui-popover';
import {
  type AndroidActivityBackPressedEventData,
  Application,
  type EventData,
  Frame,
  Utils,
  View,
  type ViewBase,
} from '@nativescript/core';
import { Subject } from 'rxjs';
import { MASON_ELEMENTS } from '../native-elements';

export type UiOverlayEdge = 'bottom' | 'left' | 'right' | 'top';
export type UiOverlayAlign = 'start' | 'center' | 'end';

export type UiOverlayPlacement =
  | { readonly kind: 'center' }
  | { readonly kind: 'edge'; readonly side: UiOverlayEdge }
  | {
      readonly kind: 'anchored';
      readonly anchor: View | ElementRef<unknown> | unknown;
      readonly side?: 'top' | 'bottom' | 'left' | 'right';
      readonly align?: UiOverlayAlign;
      readonly offsetX?: number;
      readonly offsetY?: number;
    };

export type UiOverlayDismissReason = 'backdrop' | 'escape' | 'outside';

export interface UiOverlayRequest {
  readonly content: TemplateRef<unknown> | Type<unknown>;
  readonly placement: UiOverlayPlacement;
  readonly role?: 'dialog' | 'alertdialog';
  readonly context?: unknown;
  readonly viewContainerRef?: ViewContainerRef;
  readonly injector?: Injector;
  readonly closeOnOutsidePress?: boolean;
  readonly closeOnEscape?: boolean;
  readonly panelClass?: readonly string[];
  readonly backdropClass?: readonly string[];
}

export class NativeScriptOverlaySurface {
  readonly dismissals = new Subject<UiOverlayDismissReason>();
  readonly detached = new Subject<void>();
  private readonly _teardowns: (() => void)[] = [];
  private readonly _themeClasses: readonly string[];
  private _closeWindow: (() => void) | undefined;
  private _disposing = false;
  private _closed = false;

  constructor(
    private readonly _views: SurfaceViews,
    theme: readonly string[],
    panelClass: readonly string[],
    backdropClass: readonly string[],
  ) {
    this._themeClasses = _views.root === _views.pane ? theme : [];
    if (_views.root !== _views.pane) _views.root.className = theme.join(' ');
    this._views.pane.className = [...this._themeClasses, ...panelClass].join(' ');
    if (this._views.backdrop && backdropClass.length) {
      this._views.backdrop.className = backdropClass.join(' ');
    }
  }

  show(closeWindow: () => void): void {
    this._closeWindow = closeWindow;
  }

  onTeardown(teardown: () => void): void {
    this._teardowns.push(teardown);
  }

  dismiss(reason: UiOverlayDismissReason): void {
    this.dismissals.next(reason);
  }

  windowClosed(): void {
    if (this._closed) return;
    this._closed = true;
    for (const teardown of this._teardowns) teardown();
    if (!this._disposing) this.detached.next();
    this.dismissals.complete();
    this.detached.complete();
  }

  dispose(): void {
    if (this._closed || this._disposing) return;
    this._disposing = true;
    if (this._closeWindow) this._closeWindow();
    else this.windowClosed();
  }
}

interface SurfaceViews {
  readonly root: View;
  readonly pane: View;
  readonly backdrop: View | null;
}

type NativeWindow =
  | { readonly kind: 'modal' }
  | { readonly kind: 'bottomSheet' }
  | {
      readonly kind: 'popover';
      readonly anchor: View;
      readonly side?: 'top' | 'bottom' | 'left' | 'right';
      readonly align?: UiOverlayAlign;
      readonly offsetX?: number;
      readonly offsetY?: number;
    }
  | { readonly kind: 'drawer'; readonly drawer: Drawer; readonly side: Exclude<UiOverlayEdge, 'bottom'> };

const DRAWER_SLOTS = { left: 'leftDrawer', right: 'rightDrawer', top: 'topDrawer' } as const satisfies Record<
  Exclude<UiOverlayEdge, 'bottom'>,
  keyof Drawer
>;

const DRAWER_SLOT_BACKGROUND = 'bg-popover';
const IOS_OVER_FULL_SCREEN = 5;

function currentThemeClasses(): string[] {
  const dark = Application.getRootView()?.cssClasses.has('ns-dark') ?? false;
  return [dark ? 'ns-dark' : 'ns-light'];
}

/**
 * Presents UI SDK overlays in native windows: alert/simple dialogs via @nativescript-community/ui-dialogs
 * or transparent full-screen modals, bottom drawers via @nativescript-community/ui-bottomsheet,
 * left/right/top drawers via the root @nativescript-community/ui-drawer, and anchored overlays via
 * @nativescript-community/ui-popover.
 */
@Injectable({ providedIn: 'root' })
export class NativeScriptOverlayHost {
  private readonly _appRef = inject(ApplicationRef);
  private readonly _envInjector = inject(EnvironmentInjector);
  private readonly _injector = inject(Injector);
  private readonly _renderer: Renderer2 = inject(RendererFactory2).createRenderer(null, null);
  private readonly _windows: View[] = [];
  private _drawerSurface: NativeScriptOverlaySurface | null = null;

  open(request: UiOverlayRequest): NativeScriptOverlaySurface {
    const parent = request.injector ?? request.viewContainerRef?.injector ?? this._injector;
    if (request.role === 'alertdialog' && request.placement.kind === 'center' && !parent.get(MASON_ELEMENTS)) {
      const nativeAlert = this._openPlatformDialog(request, parent);
      if (nativeAlert) return nativeAlert;
    }

    const window = nativeWindow(request.placement);
    const views = this._createViews(window.kind);
    const theme = window.kind === 'drawer' ? [...currentThemeClasses(), DRAWER_SLOT_BACKGROUND] : currentThemeClasses();
    const backdropClasses =
      request.backdropClass && request.backdropClass.length > 0
        ? request.backdropClass
        : window.kind === 'modal'
          ? ['bg-black/40']
          : [];
    const surface = new NativeScriptOverlaySurface(views, theme, request.panelClass ?? [], backdropClasses);
    const view = this._render(request, parent, views.pane);
    surface.onTeardown(() => {
      this._appRef.detachView(view);
      view.destroy();
    });

    switch (window.kind) {
      case 'modal':
        surface.show(this._showModal(views, request, surface));
        break;
      case 'bottomSheet':
        surface.show(this._showBottomSheet(views.root, request, surface));
        break;
      case 'popover':
        surface.show(this._showPopover(views.root, request, surface, window));
        break;
      case 'drawer':
        surface.show(this._showDrawer(views.pane, request, surface, window.drawer, window.side));
        break;
    }
    return surface;
  }

  private _openPlatformDialog(request: UiOverlayRequest, parent: Injector): NativeScriptOverlaySurface | null {
    const pane = this._renderer.createElement('div') as View;
    const surface = new NativeScriptOverlaySurface({ root: pane, pane, backdrop: null }, currentThemeClasses(), [], []);
    const view = this._render(request, parent, pane);
    surface.onTeardown(() => {
      this._appRef.detachView(view);
      view.destroy();
    });
    const dialog = extractPlatformDialog(pane, request.role ?? 'alertdialog');
    if (!dialog) {
      surface.windowClosed();
      return null;
    }
    const { negative, neutral, positive } = dialog.buttons;
    surface.show(() => surface.windowClosed());
    void confirm({
      title: dialog.title,
      message: dialog.message,
      okButtonText: textOf(positive),
      cancelButtonText: negative && textOf(negative),
      neutralButtonText: neutral && textOf(neutral),
      cancelable: request.closeOnOutsidePress !== false,
    }).then((result: boolean | undefined) => {
      const button = result === true ? positive : result === undefined ? neutral : negative;
      if (button) triggerClick(button);
      else surface.dismiss('escape');
      setTimeout(() => surface.windowClosed());
    });
    return surface;
  }

  private _createViews(kind: NativeWindow['kind']): SurfaceViews {
    const pane = this._renderer.createElement('div') as View;
    if (kind === 'popover') {
      for (const [style, value] of [
        ['display', 'flex'],
        ['flexDirection', 'column'],
        ['alignItems', 'flex-start'],
      ]) {
        this._renderer.setStyle(pane, style, value);
      }
    }
    if (kind !== 'modal') return { root: pane, pane, backdrop: null };

    const root = this._renderer.createElement('div') as View;
    const backdrop = this._renderer.createElement('div') as View;
    for (const [style, value] of [
      ['display', 'flex'],
      ['alignItems', 'center'],
      ['justifyContent', 'center'],
      ['width', '100%'],
      ['height', '100%'],
      ['padding', '16'],
    ]) {
      this._renderer.setStyle(root, style, value);
    }
    for (const [style, value] of [
      ['position', 'absolute'],
      ['inset', '0'],
      ['backdropFilter', 'none'],
    ]) {
      this._renderer.setStyle(backdrop, style, value);
    }
    this._renderer.setStyle(pane, 'width', '100%');
    this._renderer.appendChild(root, backdrop);
    this._renderer.appendChild(root, pane);
    return { root, pane, backdrop };
  }

  private _render(request: UiOverlayRequest, injector: Injector, root: View): ViewRef {
    const content = request.content;
    if (content instanceof TemplateRef) {
      const view = content.createEmbeddedView({ $implicit: request.context ?? {} }, injector);
      this._appRef.attachView(view);
      for (const node of view.rootNodes) this._renderer.appendChild(root, node);
      view.detectChanges();
      return view;
    }
    const componentRef = createComponent(content, {
      environmentInjector: this._envInjector,
      elementInjector: injector,
    });
    this._appRef.attachView(componentRef.hostView);
    this._renderer.appendChild(root, componentRef.location.nativeElement);
    componentRef.changeDetectorRef.detectChanges();
    return componentRef.hostView;
  }

  private _presenter(): View {
    const presenter = this._windows.at(-1) ?? Frame.topmost()?.currentPage ?? Application.getRootView();
    if (!presenter) throw new Error('No NativeScript view is showing to present an overlay from.');
    return presenter;
  }

  private _track(root: View, surface: NativeScriptOverlaySurface): void {
    this._windows.push(root);
    surface.onTeardown(() => {
      const idx = this._windows.indexOf(root);
      if (idx >= 0) this._windows.splice(idx, 1);
    });
  }

  private _showModal(
    views: SurfaceViews,
    request: UiOverlayRequest,
    surface: NativeScriptOverlaySurface,
  ): () => void {
    const { root, pane, backdrop } = views;
    const presenter = this._presenter();
    this._track(root, surface);
    root.on('activityBackPressed', (args) => {
      (args as unknown as { cancel: boolean }).cancel = true;
      if (request.closeOnEscape !== false) surface.dismiss('escape');
    });
    pane.on('tap', () => undefined);
    if (backdrop) {
      backdrop.on('tap', () => {
        if (request.closeOnOutsidePress !== false) surface.dismiss('backdrop');
      });
    }
    root.on(View.showingModallyEvent, () => clearWindowBackground(root));
    root.on(View.shownModallyEvent, () => clearWindowBackground(root));
    presenter.showModal(root, {
      context: null,
      closeCallback: () => surface.windowClosed(),
      fullscreen: true,
      animated: true,
      cancelable: false,
      ios: { presentationStyle: IOS_OVER_FULL_SCREEN },
    });
    return () => root.closeModal();
  }

  private _showBottomSheet(
    root: View,
    request: UiOverlayRequest,
    surface: NativeScriptOverlaySurface,
  ): () => void {
    const presenter = this._presenter() as ViewWithBottomSheetBase;
    this._track(root, surface);
    const dismissible = request.closeOnOutsidePress !== false;
    presenter.showBottomSheet({
      view: root,
      closeCallback: () => surface.windowClosed(),
      dismissOnBackgroundTap: dismissible,
      dismissOnDraggingDownSheet: dismissible,
      dismissOnBackButton: request.closeOnEscape !== false,
      detents: ['content'],
      transparent: true,
      grabber: false,
    });
    return () => (root as ViewWithBottomSheetBase).closeBottomSheet();
  }

  private _showPopover(
    root: View,
    request: UiOverlayRequest,
    surface: NativeScriptOverlaySurface,
    window: Extract<NativeWindow, { kind: 'popover' }>,
  ): () => void {
    const popover = showPopover(root, {
      anchor: window.anchor,
      vertPos: window.side === 'top' ? VerticalPosition.ABOVE : VerticalPosition.BELOW,
      horizPos:
        window.align === 'start'
          ? HorizontalPosition.ALIGN_LEFT
          : window.align === 'end'
            ? HorizontalPosition.ALIGN_RIGHT
            : HorizontalPosition.CENTER,
      x: window.offsetX ?? 0,
      y: window.offsetY ?? 0,
      outsideTouchable: request.closeOnOutsidePress !== false,
      hideArrow: true,
      transparent: true,
      onDismiss: () => surface.windowClosed(),
    });
    return () => popover.close();
  }

  private _showDrawer(
    pane: View,
    request: UiOverlayRequest,
    surface: NativeScriptOverlaySurface,
    drawer: Drawer,
    side: Exclude<UiOverlayEdge, 'bottom'>,
  ): () => void {
    this._drawerSurface?.windowClosed();
    this._drawerSurface = surface;
    const slot = DRAWER_SLOTS[side];
    if (side !== 'top') {
      this._renderer.setStyle(pane, 'width', `${sideSheetWidth(drawer)}px`);
      this._renderer.setStyle(pane, 'height', '100%');
    }
    const insets = systemBarInsets(drawer);
    this._renderer.setStyle(pane, 'paddingTop', `${insets.top}px`);
    if (side !== 'top') this._renderer.setStyle(pane, 'paddingBottom', `${insets.bottom}px`);
    pane.on('tap', () => undefined);
    const backdrop = drawer.backDrop;
    const onBackdropTap = () => {
      if (request.closeOnOutsidePress !== false) surface.dismiss('backdrop');
    };
    backdrop.on('tap', onBackdropTap);
    const onBack = (args: AndroidActivityBackPressedEventData) => {
      args.cancel = true;
      if (request.closeOnEscape !== false) surface.dismiss('escape');
    };
    if (__ANDROID__) Application.android.on(Application.android.activityBackPressedEvent, onBack);
    const onClose = (args: EventData) => {
      if ((args as DrawerEventData).side === side) surface.windowClosed();
    };
    drawer.on('close', onClose);
    const onLayout = () => {
      pane.off(View.layoutChangedEvent, onLayout);
      setTimeout(() => {
        if (drawer[slot] !== pane) return;
        drawer.applyTrData(drawer.computeTranslationData(side, slotSize(pane, side)), side);
        void drawer.open(side);
      });
    };
    surface.onTeardown(() => {
      pane.off(View.layoutChangedEvent, onLayout);
      backdrop.off('tap', onBackdropTap);
      if (__ANDROID__) Application.android.off(Application.android.activityBackPressedEvent, onBack);
      drawer.off('close', onClose);
      if (drawer[slot] === pane) drawer[slot] = undefined;
      if (this._drawerSurface === surface) this._drawerSurface = null;
    });
    drawer[slot] = pane;
    pane.on(View.layoutChangedEvent, onLayout);
    return () => void drawer.close(side).then(() => surface.windowClosed());
  }
}

function nativeWindow(placement: UiOverlayPlacement): NativeWindow {
  switch (placement.kind) {
    case 'center':
      return { kind: 'modal' };
    case 'edge':
      if (placement.side === 'bottom') return { kind: 'bottomSheet' };
      const drawer = appDrawer();
      return drawer ? { kind: 'drawer', drawer, side: placement.side } : { kind: 'bottomSheet' };
    case 'anchored': {
      const raw = placement.anchor instanceof ElementRef ? placement.anchor.nativeElement : placement.anchor;
      return raw instanceof View
        ? {
            kind: 'popover',
            anchor: raw,
            side: placement.side,
            align: placement.align,
            offsetX: placement.offsetX,
            offsetY: placement.offsetY,
          }
        : { kind: 'modal' };
    }
  }
}

function clearWindowBackground(root: View): void {
  if (__ANDROID__) {
    const window = (root as unknown as { _dialogFragment?: androidx.fragment.app.DialogFragment })._dialogFragment
      ?.getDialog()
      ?.getWindow();
    window?.setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(android.graphics.Color.TRANSPARENT));
    window?.clearFlags(android.view.WindowManager.LayoutParams.FLAG_DIM_BEHIND);
  }
  if (__APPLE__) {
    const controller = (root as unknown as { viewController?: UIViewController }).viewController;
    if (controller) controller.view.backgroundColor = UIColor.clearColor;
  }
}

function appDrawer(): Drawer | null {
  for (let view: View | undefined = Frame.topmost(); view; view = view.parent as View | undefined) {
    if (view instanceof Drawer) return view;
  }
  return null;
}

function sideSheetWidth(drawer: Drawer): number {
  const width = drawer.getActualSize().width;
  return width >= 640 ? Math.min(width * 0.75, 384) : width * 0.75;
}

function systemBarInsets(view: View): { readonly top: number; readonly bottom: number } {
  if (__ANDROID__) {
    const insets = androidx.core.view.ViewCompat.getRootWindowInsets(view.android)?.getInsets(
      androidx.core.view.WindowInsetsCompat.Type.systemBars(),
    );
    return insets
      ? {
          top: Utils.layout.toDeviceIndependentPixels(insets.top),
          bottom: Utils.layout.toDeviceIndependentPixels(insets.bottom),
        }
      : { top: 0, bottom: 0 };
  }
  const insets = Application.ios.window.safeAreaInsets;
  return { top: insets.top, bottom: insets.bottom };
}

function slotSize(pane: View, side: Exclude<UiOverlayEdge, 'bottom'>): number {
  const size = pane.getActualSize();
  return side === 'top' ? size.height : size.width;
}

interface PlatformDialog {
  readonly title: string;
  readonly message: string | undefined;
  readonly buttons: { readonly negative?: ViewBase; readonly neutral?: ViewBase; readonly positive: ViewBase };
}

function extractPlatformDialog(root: View, role: 'dialog' | 'alertdialog'): PlatformDialog | null {
  const slots = new Map<string, View[]>();
  const visit = (view: View) => {
    const slot = (view as unknown as Record<string, unknown>)['data-slot'];
    if (typeof slot === 'string') slots.set(slot, [...(slots.get(slot) ?? []), view]);
    view.eachChildView((child) => {
      visit(child);
      return true;
    });
  };
  visit(root);
  const prefix = role === 'alertdialog' ? 'alert-dialog' : 'dialog';
  const title = slots.get(`${prefix}-title`)?.[0];
  const footer = slots.get(`${prefix}-footer`)?.[0];
  if (!title || !footer) return null;
  const buttons: View[] = [];
  const collectButtons = (view: View) =>
    view.eachChildView((child) => {
      if (child.cssType?.toLowerCase() === 'button') buttons.push(child);
      else collectButtons(child);
      return true;
    });
  collectButtons(footer);
  if (buttons.length === 0 || buttons.length > 3) return null;
  const mapped =
    buttons.length === 1
      ? { positive: buttons[0] }
      : buttons.length === 2
        ? { negative: buttons[0], positive: buttons[1] }
        : { negative: buttons[0], neutral: buttons[1], positive: buttons[2] };
  const description = slots.get(`${prefix}-description`)?.[0];
  return {
    title: textOf(title),
    message: description ? textOf(description) : undefined,
    buttons: mapped,
  };
}

interface MasonNode {
  readonly nodeType?: number;
  readonly data?: unknown;
  readonly text?: unknown;
  readonly _children?: readonly MasonNode[];
}

export function textOf(view: ViewBase): string {
  const collect = (node: MasonNode): string => {
    if (node.nodeType === 3) return String(node.data ?? '');
    if (typeof node.text === 'string' && node.text.trim()) return node.text;
    return (node._children ?? []).map(collect).join(' ');
  };
  return collect(view as unknown as MasonNode)
    .replace(/[\uE000-\uF8FF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function triggerClick(view: ViewBase): void {
  const ev = {
    type: 'click',
    target: view,
    currentTarget: view,
    preventDefault() {},
    stopPropagation() {},
  };
  view.notify({ eventName: 'tap', object: view });
  if (!view.nativeViewProtected) {
    const pending = (
      view as unknown as {
        _pendingEventsRegistration?: { arg: string; callback: (e: unknown) => void; thisArg: unknown }[];
      }
    )._pendingEventsRegistration;
    for (const { arg, callback, thisArg } of pending ?? []) {
      if (arg === 'click') callback.call(thisArg ?? view, ev);
    }
  } else if (__ANDROID__) {
    (view.nativeViewProtected as android.view.View).performClick();
  }
}
