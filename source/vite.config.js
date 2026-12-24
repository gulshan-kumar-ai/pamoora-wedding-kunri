import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as esbuild } from 'esbuild';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { wedding } from './src/config/wedding.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function socialMeta(mode) {
  const env = loadEnv(mode, process.cwd(), '');
  const site = (env.VITE_SITE_URL || wedding.siteUrl || '').replace(/\/+$/, '');
  const { title, description, image: file, imageAlt } = wedding.linkPreview;
  const image = `${site}/${file}`;

  const tags = [
    `<title>${esc(title)}</title>`,
    site && `<link rel="canonical" href="${esc(site)}/" />`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Pamoora Wedding" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    site && `<meta property="og:url" content="${esc(site)}/" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    site.startsWith('https') && `<meta property="og:image:secure_url" content="${esc(image)}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(imageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    `<meta name="twitter:image:alt" content="${esc(imageAlt)}" />`,
  ].filter(Boolean);

  return {
    name: 'social-meta',
    transformIndexHtml(html) {
      if (!site && mode !== 'development') {
        console.warn('\n⚠  No site address (wedding.siteUrl), so WhatsApp link previews will show no thumbnail.\n');
      }
      return html.replace('<!-- __SOCIAL_META__ -->', tags.join('\n    '));
    },
  };
}

const here = (path) => fileURLToPath(new URL(path, import.meta.url));

/**
 * Renders the opening doors ONCE into index.html (with a tiny JSON dictionary for ur/sd labels)
 * so the envelope appears immediately before JS loads and React hydrateRoot adopts the existing DOM
 * without tearing it down or rendering it twice.
 */
function staticGate() {
  return {
    name: 'static-gate',
    apply: 'build',
    enforce: 'post',
    async generateBundle(_, bundle) {
      const page = bundle['index.html'];
      if (!page || page.type !== 'asset') return;
      let html = String(page.source);

      const outfile = here('./node_modules/.cache/static-gate/staticGate.mjs');
      await esbuild({
        entryPoints: [here('./src/boot/staticGate.jsx')],
        outfile,
        bundle: true,
        platform: 'node',
        format: 'esm',
        jsx: 'automatic',
        packages: 'external',
        logLevel: 'warning',
      });
      const { renderStaticGate, getGateI18n } = await import(`${pathToFileURL(outfile).href}?t=${Date.now()}`);
      const gate = renderStaticGate();
      const i18nJson = JSON.stringify(getGateI18n()).replace(/</g, '\\u003c');

      const splash = '<div id="root"><div class="boot" aria-hidden="true"><div class="boot-om">ॐ</div></div></div>';
      if (!html.includes(splash)) throw new Error('static gate: #root splash not found in index.html');
      html = html.replace(
        splash,
        () => `<div id="root">${gate}</div>\n<script>window.__GATE_I18N=${i18nJson};window.__gateFill&&window.__gateFill();</script>`,
      );

      const css = readFileSync(here('./src/boot/gate-boot.css'), 'utf8');
      const js = readFileSync(here('./src/boot/gate-boot.js'), 'utf8');
      html = html.replace('</head>', () => `<style>\n${css}</style>\n<script>\n${js}</script>\n</head>`);

      // Move module script tag(s) to the end of <body> so they never hold up the first paint of the envelope
      const modScriptRe = /<script type="module"[^>]*>[\s\S]*?<\/script>/g;
      const scripts = html.match(modScriptRe);
      if (scripts && scripts.length) {
        html = html.replace(modScriptRe, '');
        html = html.replace('</body>', () => `${scripts.join('\n')}\n</body>`);
      }

      page.source = html;
    },
  };
}

export default defineConfig(({ mode }) => {
  if (mode === 'standalone') {
    return {
      base: './',
      plugins: [react(), socialMeta(mode), viteSingleFile(), staticGate()],
      build: { outDir: 'dist-standalone', assetsInlineLimit: 100000000 },
    };
  }
  if (mode === 'rk') {
    return {
      base: './',
      publicDir: false,
      plugins: [react(), viteSingleFile()],
      build: { outDir: 'dist-rk', assetsInlineLimit: 100000000, rollupOptions: { input: 'rk-invite/index.html' } },
    };
  }
  if (mode === 'chowk3d') {
    return {
      publicDir: false,
      build: {
        outDir: 'dist-chowk3d',
        target: 'es2020',
        chunkSizeWarningLimit: 600,
        rollupOptions: {
          input: 'src/village3d/chowk3d.js',
          preserveEntrySignatures: 'strict',
          output: { entryFileNames: 'chowk3d.js', inlineDynamicImports: true },
        },
      },
    };
  }
  return {
    base: './',
    plugins: [react(), socialMeta(mode), staticGate()],
    build: {
      outDir: 'dist',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/framer-motion')) return 'motion';
            if (id.includes('node_modules/lenis')) return 'lenis';
          },
        },
      },
    },
  };
});
