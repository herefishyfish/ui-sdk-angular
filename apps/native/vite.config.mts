import { angularConfig } from '@nativescript/vite/angular';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { defineConfig, mergeConfig, normalizePath, type Plugin, type UserConfig } from 'vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import { nativescriptAnalog } from '../../packages/analog-native/vite/src/index.ts';

const require = createRequire(import.meta.url);
const workspaceRoot = resolve(__dirname, '../..');

const appDependencies = Object.keys(JSON.parse(readFileSync(join(__dirname, 'package.json'), 'utf8')).dependencies);
const rootDependencies = Object.keys(
  JSON.parse(readFileSync(join(workspaceRoot, 'package.json'), 'utf8')).dependencies,
);

process.env['NS_VENDOR_EXCLUDE'] = rootDependencies.filter((name) => !appDependencies.includes(name)).join(',');

/** @ui-sdk/angular subpaths replaced with NativeScript-backed shims at bundle time. */
const NATIVE_UI_SDK: Record<string, string> = {
  dialog: 'ui-dialog',
  'alert-dialog': 'ui-alert-dialog',
  drawer: 'ui-drawer',
  popover: 'ui-popover',
  menu: 'ui-menu',
  select: 'ui-select',
  toast: 'ui-toast',
  slider: 'ui-slider',
  tooltip: 'ui-tooltip',
  'hover-card': 'ui-hover-card',
};
const SHIMS = normalizePath(join(workspaceRoot, 'packages/ui/native/shims/'));

/** Resolves `@ui-sdk/angular/<name>` in NATIVE_UI_SDK to its native shim for every file outside shims/. */
function nativeUiSdk(): Plugin {
  return {
    name: 'native-ui-sdk',
    enforce: 'pre',
    resolveId: {
      order: 'pre',
      handler(source, importer) {
        const name = source.startsWith('@ui-sdk/angular/') ? source.slice('@ui-sdk/angular/'.length) : null;
        if (!name || !importer || !(name in NATIVE_UI_SDK) || normalizePath(importer).startsWith(SHIMS)) return null;
        return join(SHIMS, `${NATIVE_UI_SDK[name]}.ts`);
      },
    },
  };
}

function keepPrismInMainBundle(config: UserConfig): UserConfig {
  const output = config.build?.rolldownOptions?.output;
  const chunks = output && !Array.isArray(output) ? output.manualChunks : undefined;
  if (typeof chunks === 'function') {
    output.manualChunks = (id, meta) => (/[\\/]node_modules[\\/]prismjs[\\/]/.test(id) ? undefined : chunks(id, meta));
  }
  return config;
}

/** NativeScript indexes `[data-slot='x']` in SelectorScope.universal (evaluated on every view). Rewrite CSS AST selectors to `.ui-slot-x` for O(1) class lookup. */
function indexUiSlotSelectors(): Plugin {
  return {
    name: 'ns-index-ui-slot-selectors',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        for (const item of Object.values(bundle)) {
          if (item.type !== 'chunk' || !item.code.includes('[data-slot=') || !item.code.includes('selectors:')) continue;
          item.code = item.code.replace(/selectors:\s*\[(?:[^[\]]|\[[^\]]*\])*\]/g, (match) =>
            match.includes('[data-slot=') ? match.replace(/\[data-slot=['"]([a-z0-9-]+)['"]\]/g, '.ui-slot-$1') : match,
          );
        }
      },
    },
  };
}

/** NativeScript Android ships V8 without ICU Unicode property tables, so `\p{...}` regex literals fail module parse. */
function stripUnicodePropertyEscapes(): Plugin {
  return {
    name: 'ns-strip-unicode-property-escapes',
    transform(code, id) {
      if (!/\\p\{/.test(code) || !/(ui-sdk-core|@ui-sdk[\\/]core)/.test(id)) return null;
      return code
        .replace(/\/\\p\{Diacritic\}\/gu/g, '/[\\u0300-\\u036f]/gu')
        .replace(/\/\\p\{Script=Latin\}\/u/g, '/[A-Za-z\\u00c0-\\u024f]/u')
        .replace(/\/\\p\{L\}\/u/g, '/[A-Za-z\\u00c0-\\u024f]/u')
        .replace(/\/\\p\{Nd\}\/gu/g, '/[0-9]/gu')
        .replace(/\\p\{L\}/g, 'A-Za-z\\u00c0-\\u024f')
        .replace(/\\p\{N\}/g, '0-9')
        .replace(/\\p\{M\}/g, '\\u0300-\\u036f');
    },
  };
}

export default defineConfig(({ mode }): UserConfig =>
  mergeConfig(keepPrismInMainBundle(angularConfig({ mode })), {
    resolve: {
      dedupe: ['@nativescript/angular', '@nativescript/core', '@triniwiz/nativescript-masonkit'],
      alias: [
        { find: /^@ng-icons\/core$/, replacement: join(workspaceRoot, 'packages/ui/native/shims/ng-icons-core.ts') },
        {
          find: /^@tanstack\/angular-charts$/,
          replacement: join(workspaceRoot, 'packages/ui/native/shims/tanstack-angular-charts.ts'),
        },
      ],
    },
    build: { rolldownOptions: { output: { keepNames: true } } },
    plugins: [
      nativeUiSdk(),
      indexUiSlotSelectors(),
      stripUnicodePropertyEscapes(),
      nativescriptAnalog({ contentDirs: ['/../../packages/shared/content'] }),
      viteStaticCopy({
        targets: [
          {
            src: normalizePath(require.resolve('lucide-static/font/lucide.ttf')),
            dest: 'fonts',
            rename: { stripBase: true },
          },
        ],
      }),
    ],
  }),
);
