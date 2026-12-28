import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as esbuild } from 'esbuild';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { wedding as mainWedding } from './src/config/wedding.js';
import { edition as italian } from './src/config/edition.it.js';
import { partyModule, partyWedding } from './src/config/edition.party.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function socialMeta(mode) {
  const it = mode === 'it';
  const wedding = it ? { ...mainWedding, ...italian.wedding.it } : mode === 'party' ? partyWedding : mainWedding;
  const env = loadEnv(mode, process.cwd(), '');
  const site = (env.VITE_SITE_URL || wedding.siteUrl || '').replace(/\/+$/, '');
  const { title, description, image: file, imageAlt } = wedding.linkPreview;
  const image = `${site}/${file}`;

  const tags = [
    `<title>${esc(title)}</title>`,
    site && `<link rel="canonical" href="${esc(site)}/" />`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${it ? 'Matrimonio Pamoora' : 'Pamoora Wedding'}" />`,
    it && `<meta property="og:locale" content="it_IT" />`,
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

/** Split top-level CSS blocks (brace-depth aware, respects strings). */
function splitCssBlocks(css) {
  const blocks = [];
  let i = 0;
  let start = 0;
  let depth = 0;
  let quote = '';
  while (i < css.length) {
    const ch = css[i];
    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        blocks.push(css.slice(start, i + 1));
        start = i + 1;
      }
    } else if (ch === ';' && depth === 0) {
      blocks.push(css.slice(start, i + 1));
      start = i + 1;
    }
    i += 1;
  }
  return blocks;
}

/** Unescape a CSS class identifier (e.g. `sm\:px-8` or `w-\[10px\]` or `\32xl`). */
function unescapeCssIdent(s) {
  return s
    .replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/\\(.)/g, '$1');
}

function extractCriticalGateCss(fullCss, gateHtml) {
  const classSet = new Set();
  for (const m of gateHtml.matchAll(/\bclass="([^"]*)"/g)) {
    for (const token of m[1].split(/\s+/)) {
      if (token) classSet.add(token);
    }
  }
  // Classes toggled dynamically by OpeningGate / gate-boot.js on open or hover
  for (const extra of ['opacity-0', 'opacity-100', 'pointer-events-none', 'pointer-events-auto', 'scale-100']) {
    classSet.add(extra);
  }

  const keepSelector = (sel) => {
    if (
      /^(?:\*|html|body|:root|::selection|input|textarea|button|a|img|svg|canvas|video|h1|h2|h3|h4|p|\[data-|\[role=)/.test(sel.trim()) ||
      /\.(?:gate-|gold-foil|amb|boot|nastaliq|font-)/.test(sel)
    ) {
      return true;
    }
    // Check leading or matched class tokens in selector against classSet
    const clsMatches = sel.match(/\.(?:\\.|[a-zA-Z0-9_-])+/g);
    if (!clsMatches) return true;
    return clsMatches.some((raw) => classSet.has(unescapeCssIdent(raw.slice(1))));
  };

  const filterBlocks = (blocks) => {
    const out = [];
    for (const b of blocks) {
      const trimmed = b.trim();
      if (!trimmed || trimmed.startsWith('/*')) continue;
      if (trimmed.startsWith('@keyframes') || trimmed.startsWith('@font-face') || trimmed.startsWith('@charset')) {
        if (trimmed.includes('gate-') || trimmed.includes('amb-') || trimmed.includes('boot')) out.push(trimmed);
        continue;
      }
      if (trimmed.startsWith('@media') || trimmed.startsWith('@supports')) {
        const openBrace = trimmed.indexOf('{');
        const header = trimmed.slice(0, openBrace);
        const inner = trimmed.slice(openBrace + 1, -1);
        if (trimmed.includes('prefers-reduced-motion')) {
          out.push(trimmed);
          continue;
        }
        const keptInner = filterBlocks(splitCssBlocks(inner));
        if (keptInner.length) out.push(`${header}{${keptInner.join('')}}`);
        continue;
      }
      const openBrace = trimmed.indexOf('{');
      if (openBrace < 0) continue;
      const selGroup = trimmed.slice(0, openBrace);
      // Keep rule if ANY comma-separated selector (outside parens) matches
      const selectors = selGroup.split(/,(?![^(]*\))/);
      if (selectors.some((s) => keepSelector(s))) out.push(trimmed);
    }
    return out;
  };

  return filterBlocks(splitCssBlocks(fullCss)).join('');
}

/**
 * Renders the opening doors ONCE into index.html (with a tiny JSON dictionary for ur/sd labels)
 * so the envelope appears immediately before JS loads and React hydrateRoot adopts the existing DOM
 * without tearing it down or rendering it twice. For code-split builds, extracts critical gate CSS
 * inline and defers the full stylesheet so 0 bytes of external CSS block first paint.
 */
function staticGate({ it = false, party = false } = {}) {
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
        plugins: it ? [{ name: 'italian-edition', setup: (b) => b.onResolve({ filter: /\/edition$/ }, () => ({ path: here('./src/config/edition.it.js') })) }]
          : party ? [{ name: 'party-edition', setup: (b) => b.onLoad({ filter: /[\\/](?:strings|wedding|wedding\.i18n)\.js$/ }, ({ path }) => {
            const contents = partyModule(path, readFileSync(path, 'utf8').replace(/\r\n/g, '\n'));
            return contents ? { contents, loader: 'js' } : null;
          }) }] : [],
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

      const cssLinkMatch = html.match(/<link rel="stylesheet"[^>]*href="([^"]+index-[^"]+\.css)"[^>]*>/);
      let criticalCssBlock = '';
      let fullCssScript = '';
      if (cssLinkMatch) {
        const assetKey = cssLinkMatch[1].replace(/^\.\//, '');
        const cssAsset = bundle[assetKey];
        if (cssAsset && cssAsset.type === 'asset') {
          let critical = extractCriticalGateCss(String(cssAsset.source), gate);
          // Rewrite asset-relative url(./...) from assets/ to page-relative url(./assets/...)
          critical = critical.replace(/url\(\.\/(?!assets\/|fonts\/)/g, 'url(./assets/');
          criticalCssBlock = `<style id="critical-gate-css">${critical}</style>\n`;
          fullCssScript = `<script>window.__FULL_CSS=${JSON.stringify(cssLinkMatch[1])};</script>\n`;
          html = html.replace(cssLinkMatch[0], `<noscript>${cssLinkMatch[0]}</noscript>`);
        }
      }

      // Preload gate-mandala.svg if emitted as a separate asset
      const mandalaAsset = Object.keys(bundle).find((k) => k.includes('gate-mandala') && k.endsWith('.svg'));
      const mandalaPreload = mandalaAsset ? `<link rel="preload" as="image" href="./${mandalaAsset}" />\n` : '';

      const css = readFileSync(here('./src/boot/gate-boot.css'), 'utf8');
      let js = readFileSync(here('./src/boot/gate-boot.js'), 'utf8');
      if (it) {
        const codes = "var codes = ['en', 'ur', 'sd'];";
        if (!js.includes(codes)) throw new Error('italian edition: language list not found in gate-boot.js');
        js = js.replace(codes, "var codes = ['it'];");
      }
      if (party) js = js.replace("'./fonts/rtl-fonts.css'", "'../fonts/rtl-fonts.css'");
      html = html.replace('</head>', () => `${mandalaPreload}${criticalCssBlock}${fullCssScript}<style>\n${css}</style>\n<script>\n${js}</script>\n</head>`);

      // Move module script tag(s) to the end of <body> so they never hold up the first paint of the envelope
      const modScriptRe = /<script type="module"[^>]*>[\s\S]*?<\/script>/g;
      const scripts = html.match(modScriptRe);
      if (scripts && scripts.length) {
        html = html.replace(modScriptRe, '');
        html = html.replace('</body>', () => `${scripts.join('\n')}\n</body>`);
      }

      page.source = html;
      if (it || party) return; // no service worker of their own

      // Stamp sw.js in dist with a unique build ID so new releases replace old caches cleanly
      try {
        const swSrc = readFileSync(here('./public/sw.js'), 'utf8');
        const buildId = Date.now().toString(36);
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: swSrc.replace('__BUILD_ID__', buildId),
        });
      } catch {
        /* sw.js optional in non-web builds */
      }
    },
  };
}

/**
 * The Italian card is served from /it/ and shares the main card's pictures, photos, fonts and music, one
 * folder up. Its wording comes from src/config/edition.it.js, which takes the place of edition.js.
 */
const SHARED_FILES = /(?<=['"`(,\s])((?:art\/(?:hero|events|logo|village)|photos|audio)\/[\w-]+\.(?:webp|png|jpe?g|svg|js|mp3))/g;

function italianEdition() {
  return {
    name: 'italian-edition',
    enforce: 'pre',
    resolveId: (id) => (/\/edition$/.test(id) ? here('./src/config/edition.it.js') : null),
    transform(code, id) {
      const file = id.replace(/\\/g, '/').split('?')[0];
      return /\/src\/.*\.jsx?$/.test(file) ? { code: code.replace(SHARED_FILES, '../$1'), map: null } : null;
    },
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          // Phones set to English would otherwise offer to translate the page, or do it unasked.
          .replace('<html lang="en">', '<html lang="it" translate="no">')
          .replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n    <meta name="google" content="notranslate" />')
          .replace('content="Pamoora Wedding"', 'content="Matrimonio Pamoora"')
          .replace(/\.\/(fonts\/|favicon\.svg|apple-touch-icon\.png)/g, '../$1'),
    },
  };
}

/**
 * The Pre-Wedding Party card, served from /party/: the main card in its three languages with the other
 * celebrations taken out of its details and texts (src/config/edition.party.js). Shares the same files.
 */
function partyEdition() {
  return {
    name: 'party-edition',
    enforce: 'pre',
    transform(code, id) {
      const file = id.replace(/\\/g, '/').split('?')[0];
      if (!/\/src\/.*\.jsx?$/.test(file)) return null;
      const own = partyModule(file, code.replace(/\r\n/g, '\n')) ?? code;
      return { code: own.replace(SHARED_FILES, '../$1').replace("'./fonts/rtl-fonts.css'", "'../fonts/rtl-fonts.css'"), map: null };
    },
    transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/\.\/(fonts\/|favicon\.svg|apple-touch-icon\.png)/g, '../$1') },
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
  const it = mode === 'it';
  const party = mode === 'party';
  return {
    base: './',
    publicDir: it || party ? false : 'public',
    plugins: [it && italianEdition(), party && partyEdition(), react(), socialMeta(mode), staticGate({ it, party })],
    build: {
      outDir: it ? 'dist-it' : party ? 'dist-party' : 'dist',
      modulePreload: {
        resolveDependencies: (_filename, deps) => deps.filter((d) => !d.includes('motion') && !d.includes('lenis')),
      },
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/scheduler/')) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/framer-motion')) return 'motion';
            if (id.includes('node_modules/lenis')) return 'lenis';
          },
        },
      },
    },
  };
});
