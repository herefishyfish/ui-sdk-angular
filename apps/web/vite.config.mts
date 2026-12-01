import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import analog from '@analogjs/platform';
import tailwindcss from '@tailwindcss/vite';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import { transformAsync } from '@babel/core';
import { ConsoleLogger, LogLevel, NodeJSFileSystem } from '@angular/compiler-cli';
import { createEs2015LinkerPlugin } from '@angular/compiler-cli/linker/babel';
import { docsPlugin, highlightPlugin } from './tools/docs-plugin.ts';

/**
 * `@analogjs/vite-plugin-angular`'s build optimizer only runs the Angular linker on `/fesm20/` paths.
 * `@ui-sdk/angular` ships partial-Ivy declarations in `dist/*.js`, so link them explicitly for AOT/SSR.
 */
function linkUiSdkAngular(): Plugin {
  const linker = createEs2015LinkerPlugin({
    fileSystem: new NodeJSFileSystem(),
    logger: new ConsoleLogger(LogLevel.warn),
    unknownDeclarationVersionHandling: 'warn',
  });
  return {
    name: 'link-ui-sdk-angular',
    enforce: 'pre',
    async transform(code, id) {
      const cleanId = id.split('?')[0];
      if (!cleanId.includes('@ui-sdk') || !code.includes('ɵɵngDeclare')) return null;
      const result = await transformAsync(code, {
        filename: cleanId,
        plugins: [linker],
        compact: false,
        sourceMaps: false,
      });
      return result?.code ? { code: result.code, map: null } : null;
    },
  };
}

const docsDir = resolve(import.meta.dirname, '../../packages/shared/content/docs');

/** Every Markdown file in packages/shared/content/docs becomes a prerendered /docs/:slug route. */
const docSlugs = readdirSync(docsDir)
  .filter((file) => file.endsWith('.md'))
  .map((file) => file.replace(/\.md$/, ''));

const siteUrl = (process.env.VITE_SITE_URL || 'https://meridian-ui.example').replace(/\/+$/, '');

/** The path the site is served from. Set BASE_PATH, such as `meridian`, to serve it from a subpath, as GitHub Pages does. */
const basePath = (process.env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '');
const base = basePath ? `/${basePath}/` : '/';

/** sitemap.xml and robots.txt for the prerendered public folder. */
function writeSeoFiles(routes: string[]): void {
  const dir = resolve(import.meta.dirname, '../../dist/apps/web/analog/public');
  mkdirSync(dir, { recursive: true });
  const urls = routes.map((r) => `  <url><loc>${siteUrl}${r}</loc></url>`);
  writeFileSync(resolve(dir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  writeFileSync(resolve(dir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
}

export default defineConfig(({ mode }) => ({
  root: import.meta.dirname,
  base,
  publicDir: 'src/public',
  build: { outDir: '../../dist/apps/web/client', reportCompressedSize: true, emptyOutDir: true, target: ['es2020'] },
  resolve: { mainFields: ['module'] },
  ssr: { noExternal: [/^@ui-sdk\//] },
  plugins: [
    linkUiSdkAngular(),
    // Angular's router resolves routes and routerLinks against <base href>, so it follows `base`.
    { name: 'base-href', transformIndexHtml: (html: string) => html.replace('<base href="/" />', `<base href="${base}" />`) },
    docsPlugin(docsDir),
    highlightPlugin(),
    analog({
      ssr: true,
      static: true,
      prerender: {
        routes: ['/', '/404', ...docSlugs.map((slug) => `/docs/${slug}`)],
        // Static hosts serve /404.html for unknown URLs. The catch-all route is prerendered at /404, so copy it there.
        postRenderingHooks: [
          async (page) => {
            if (page.route !== '/404' || !page.contents) return;
            writeSeoFiles(['/', ...docSlugs.map((slug) => `/docs/${slug}`)]);
            const out = resolve(import.meta.dirname, '../../dist/apps/web/analog/public/404.html');
            mkdirSync(dirname(out), { recursive: true });
            writeFileSync(out, page.contents);
          },
        ],
      },
      nitro: { preset: 'static' },
      workspaceRoot: resolve(import.meta.dirname, '../..'),
      vite: { tsconfig: resolve(import.meta.dirname, 'tsconfig.app.json') },
    }),
    nxViteTsPaths(),
    tailwindcss(),
  ],
  server: { fs: { allow: ['../..'] } },
  define: { 'import.meta.vitest': mode !== 'production' },
}));


