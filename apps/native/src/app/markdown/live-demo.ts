import { NgComponentOutlet } from '@angular/common';
import { CodeBlockComponent, HrefDirective } from '@ui-sdk-angular/analog-native';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  Injector,
  input,
  NO_ERRORS_SCHEMA,
  PendingTasks,
  signal,
  type Type,
} from '@angular/core';
import { toast, UI_DEMO_IMPORTS } from '@ui-sdk-angular/ui';
import { provideMasonElements } from '../../../../../packages/ui/native/native-elements';

const DEMO_IMPORTS = [HrefDirective, ...UI_DEMO_IMPORTS];

let compilerReady: Promise<unknown> | undefined;
const loadCompiler = () =>
  (compilerReady ??= import('@angular/compiler').then((compiler) => {
    compiler.publishFacade(globalThis);
  }));

const cache = new Map<string, Type<unknown>>();

function demoComponent(template: string): Type<unknown> {
  let cmp = cache.get(template);
  if (!cmp) {
    class Demo {
      protected readonly toast = toast;
    }
    Component({
      selector: 'ns-live-demo-view',
      imports: DEMO_IMPORTS,
      schemas: [NO_ERRORS_SCHEMA],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template,
    })(Demo);
    cmp = Demo;
    cache.set(template, cmp);
  }
  return cmp;
}

@Component({
  selector: 'ns-live-demo',
  imports: [NgComponentOutlet, CodeBlockComponent],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="live-demo">
      <div class="live-demo-tabs">
        <button class="live-demo-tab" [class.live-demo-tab-active]="tab() === 'preview'" (click)="tab.set('preview')">Preview</button>
        <button class="live-demo-tab" [class.live-demo-tab-active]="tab() === 'code'" (click)="tab.set('code')">Code</button>
      </div>
      <div class="live-demo-pane" [class.live-demo-pane-hidden]="tab() !== 'preview'">
        <div class="live-demo-preview">
          @if (webOnly()) {
            <p class="text-sm text-muted-foreground">
              This demo uses the web polyfill's markup. In the app, use the NativeScript view itself. See the Code tab.
            </p>
          } @else {
            <ng-container *ngComponentOutlet="demo(); injector: demoInjector()" />
          }
        </div>
      </div>
      <div class="live-demo-pane" [class.live-demo-pane-hidden]="tab() !== 'code'">
        <analog-code [code]="code()" lang="html" />
      </div>
    </div>
  `,
})
export class NsLiveDemo {
  readonly code = input.required<string>();
  readonly info = input('');
  private readonly tasks = inject(PendingTasks);
  private readonly injector = inject(Injector);
  protected readonly tab = signal<'preview' | 'code'>('preview');
  protected readonly demo = signal<Type<unknown> | null>(null);
  private readonly mason = computed(() => this.info().split(/\s+/).includes('mason'));
  protected readonly webOnly = computed(() => this.info().split(/\s+/).includes('web'));
  protected readonly demoInjector = computed(() =>
    this.mason() ? Injector.create({ providers: provideMasonElements(), parent: this.injector }) : undefined,
  );

  constructor() {
    effect(() => {
      const code = this.code();
      if (this.webOnly()) return;
      void this.tasks.run(async () => {
        await loadCompiler();
        this.demo.set(demoComponent(code));
      });
    });
  }
}
