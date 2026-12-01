import { NgComponentOutlet } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, PendingTasks, Type, effect, inject, input, signal } from '@angular/core';
import { toast, UI_DEMO_IMPORTS } from '@ui-sdk-angular/ui';
import { NS_ELEMENTS } from '@ui-sdk-angular/web-polyfills';

const DEMO_IMPORTS = [...Object.values(NS_ELEMENTS), ...UI_DEMO_IMPORTS];

let compilerReady: Promise<unknown> | undefined;
const loadCompiler = () =>
  (compilerReady ??= import('@angular/compiler').then((compiler) => {
    compiler.publishFacade(globalThis);
  }));

const cache = new Map<string, Type<unknown>>();

export function demoComponent(template: string): Type<unknown> {
  let cmp = cache.get(template);
  if (!cmp) {
    class Demo {
      protected readonly toast = toast;
    }
    Component({
      selector: 'docs-demo-live',
      imports: DEMO_IMPORTS,
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template,
    })(Demo);
    cmp = Demo;
    cache.set(template, cmp);
  }
  return cmp;
}

@Component({
  selector: 'docs-demo',
  imports: [NgComponentOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-container *ngComponentOutlet="component()" />`,
})
export class DocsDemo {
  readonly code = input.required<string>();
  private readonly tasks = inject(PendingTasks);
  protected readonly component = signal<Type<unknown> | null>(null);

  constructor() {
    effect(() => {
      const code = this.code();
      void this.tasks.run(async () => {
        await loadCompiler();
        this.component.set(demoComponent(code));
      });
    });
  }
}
