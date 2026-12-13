#!/usr/bin/env node
// Builds the public documentation site from docs/ into build/documentation.
//
//   npm install
//   npm run build
//
// The output is copied to the vyzorix.github.io repository as `documentation/`.
// markdown-it is the only build dependency.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const DOCS_SRC = path.join(ROOT, 'docs');
const OUT = path.join(ROOT, 'build');
const SITE = 'https://vyzorix.github.io';

function loadMarkdownIt() {
  const require_ = createRequire(import.meta.url);
  const candidates = [
    () => require_('markdown-it'),
    () => require_(process.env.MARKDOWN_IT_PATH),
    () => require_(path.join(ROOT, 'node_modules/markdown-it')),
  ];
  for (const load of candidates) {
    try {
      return load();
    } catch {
      // try the next resolution
    }
  }
  throw new Error('markdown-it is not installed. Run `npm install`, or set MARKDOWN_IT_PATH.');
}

const MarkdownIt = loadMarkdownIt();

const GROUPS = [
  {
    id: 'start',
    title: 'Start here',
    illustration: 'overview',
    docs: [
      { key: 'overview', slug: 'overview', illustration: 'overview' },
      { key: 'README', slug: 'document-index', illustration: 'browse' },
      { key: 'console', slug: 'console', illustration: 'browse' },
      { key: 'glossary', slug: 'glossary', illustration: 'browse' },
    ],
  },
  {
    id: 'server',
    title: 'Server',
    illustration: 'sources',
    docs: [
      { key: 'server', slug: 'server', illustration: 'providers' },
      { key: 'self-hosting', slug: 'self-hosting', illustration: 'credentials' },
      { key: 'accounts', slug: 'accounts', illustration: 'access' },
      { key: 'security', slug: 'security', illustration: 'mfa' },
      { key: 'sso', slug: 'sso', illustration: 'mfa' },
      { key: 'api-keys', slug: 'api-keys', illustration: 'serviceAccounts' },
      { key: 'deploy', slug: 'deploy', illustration: 'sources' },
      {
        key: 'deploy-credentials-and-secrets',
        slug: 'deploy-credentials-and-secrets',
        illustration: 'credentials',
      },
    ],
  },
  {
    id: 'operations',
    title: 'Operations',
    illustration: 'activity',
    docs: [
      { key: 'telemetry', slug: 'telemetry', illustration: 'activity' },
      { key: 'alerting', slug: 'alerting', illustration: 'members' },
      { key: 'updates', slug: 'updates', illustration: 'browse' },
      { key: 'assets', slug: 'assets', illustration: 'resources' },
      { key: 'commands', slug: 'commands', illustration: 'providers' },
    ],
  },
  {
    id: 'marketing',
    title: 'Marketing',
    illustration: 'activity',
    docs: [
      { key: 'marketing-facebook', slug: 'marketing-facebook', illustration: 'activity' },
    ],
  },
  {
    id: 'automation',
    title: 'Automation',
    illustration: 'scheduler',
    docs: [
      { key: 'provisioning', slug: 'provisioning', illustration: 'scheduler' },
      { key: 'api-access', slug: 'api-access', illustration: 'serviceAccounts' },
    ],
  },
  {
    id: 'android',
    title: 'Android',
    illustration: 'resources',
    docs: [
      { key: 'android', slug: 'android', illustration: 'resources' },
      { key: 'android-usage', slug: 'android-usage', illustration: 'activity' },
      { key: 'container', slug: 'container', illustration: 'scheduler' },
      { key: 'device-cli', slug: 'device-cli', illustration: 'serviceAccounts' },
      { key: 'terminal', slug: 'terminal', illustration: 'terminal-overview' },
    ],
  },
  {
    id: 'tools',
    title: 'Tools',
    illustration: 'browse',
    docs: [
      { key: 'cli', slug: 'cli', illustration: 'serviceAccounts' },
      { key: 'builder', slug: 'builder', illustration: 'mfa' },
      { key: 'build-recipe', slug: 'build-recipe', illustration: 'sources' },
    ],
  },
  {
    id: 'reference',
    title: 'Reference',
    illustration: 'credentials',
    docs: [
      { key: 'manifest', slug: 'manifest', illustration: 'providers' },
      { key: 'errors', slug: 'errors', illustration: 'credentials' },
      { key: 'troubleshooting', slug: 'troubleshooting', illustration: 'browse' },
      { key: 'releases', slug: 'releases', illustration: 'overview' },
    ],
  },
];

const DOCS = new Map();
for (const group of GROUPS) {
  for (const doc of group.docs) {
    DOCS.set(doc.key, { ...doc, group });
  }
}

const SLUG_BY_KEY = new Map(Array.from(DOCS.values()).map((doc) => [doc.key, doc.slug]));

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function plainText(value) {
  const code = [];
  let text = value.replace(/`([^`]*)`/g, (_all, inner) => {
    code.push(inner);
    return `\u0000${code.length - 1}\u0000`;
  });
  text = text.replace(/\*\*/g, '').replace(/\*/g, '');
  text = text.replace(/\u0000(\d+)\u0000/g, (_all, index) => code[Number(index)]);
  return text.replace(/\s+/g, ' ').trim();
}

function titleOf(markdown, fallback) {
  const match = markdown.match(/^#\s+(.+)$/m);
  return match ? plainText(match[1]) : fallback;
}

function withoutLeadingTitle(markdown) {
  return markdown.replace(/^#\s+.+\n+/, '');
}

function firstParagraph(markdown) {
  const body = markdown
    .replace(/^#\s+.+$/m, '')
    .replace(/```[\s\S]*?```/g, '');
  for (const block of body.split(/\n\s*\n/)) {
    const line = block.trim();
    if (
      !line ||
      line.startsWith('#') ||
      line.startsWith('|') ||
      line.startsWith('>') ||
      line.startsWith('-') ||
      line.startsWith('*') ||
      /^\d+\./.test(line)
    ) {
      continue;
    }
    const clean = line
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`]/g, '')
      .replace(/\s+/g, ' ');
    if (clean.length <= 180) return clean;
    return `${clean.slice(0, 177).replace(/\s+\S*$/, '')}…`;
  }
  return '';
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[`*~]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function readingMinutes(markdown) {
  return Math.max(1, Math.round(markdown.split(/\s+/).length / 200));
}

function rewriteHref(href) {
  if (!href) return href;
  if (/^(?:[a-z]+:|#|\/)/i.test(href)) return href;

  const [target, hash = ''] = href.split('#');
  const fragment = hash ? `#${hash}` : '';
  const docMatch = target.match(/^(?:\.\/)?([A-Za-z0-9_-]+)\.md$/);
  if (docMatch && SLUG_BY_KEY.has(docMatch[1])) {
    return `/documentation/${SLUG_BY_KEY.get(docMatch[1])}/${fragment}`;
  }
  return href;
}

const md = new MarkdownIt({ html: true, linkify: true, typographer: false });
md.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
  const inline = tokens[idx + 1];
  if (inline && inline.type === 'inline') {
    tokens[idx].attrSet('id', slugifyHeading(inline.content));
  }
  return self.renderToken(tokens, idx, options);
};

function renderMarkdown(markdown) {
  const html = md.render(markdown);
  return html.replace(/href="([^"]+)"/g, (_all, href) => `href="${rewriteHref(href)}"`);
}

function headingsOf(markdown) {
  const tokens = md.parse(markdown, {});
  const out = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token.type === 'heading_open' && (token.tag === 'h2' || token.tag === 'h3')) {
      const inline = tokens[i + 1];
      const text = inline && inline.type === 'inline' ? inline.content : '';
      out.push({ level: token.tag, id: slugifyHeading(text), text: text.replace(/`/g, '').replace(/\*\*/g, '') });
    }
  }
  return out;
}

function loadDocs() {
  const docs = new Map();
  for (const [key, meta] of DOCS) {
    const file = path.join(DOCS_SRC, `${key}.md`);
    if (!fs.existsSync(file)) throw new Error(`missing doc ${file}`);
    const markdown = fs.readFileSync(file, 'utf8');
    docs.set(key, { ...meta, key, markdown, title: titleOf(markdown, key) });
  }
  return docs;
}

const DOC_TITLES = new Map(Array.from(DOCS.values()).map((doc) => [doc.key, doc.key]));

function pageShell({ title, description, body, currentSlug, canonical }) {
  const groupsNav = GROUPS.map((group) => {
    const links = group.docs
      .map((doc) => {
        const active = doc.slug === currentSlug ? ' aria-current="page"' : '';
        return `<li><a href="/documentation/${doc.slug}/"${active}>${escapeHtml(DOC_TITLES.get(doc.key) || doc.key)}</a></li>`;
      })
      .join('');
    return `<div class="nav-group"><span>${escapeHtml(group.title)}</span><ul>${links}</ul></div>`;
  }).join('');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)} · Vyzorix documentation</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${SITE}${canonical}" />
    <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png" />
    <meta name="theme-color" content="#be123c" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="Vyzorix" />
    <meta property="og:title" content="${escapeHtml(title)} · Vyzorix documentation" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${SITE}${canonical}" />
    <meta property="og:image" content="${SITE}/assets/og-image.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="stylesheet" href="/documentation/assets/docs.css" />
  </head>
  <body>
    <header class="site-header">
      <div class="wrap header-inner">
        <a class="brand" href="/" aria-label="Vyzorix home"><img src="/assets/vyzorix_wordmark_dark.svg" alt="Vyzorix" /></a>
        <nav class="top-nav" aria-label="Primary">
          <a href="/#features">Features</a>
          <a href="/#architecture">Architecture</a>
          <a href="/documentation/" aria-current="page">Docs</a>
          <a href="https://github.com/Vyzorix">GitHub</a>
        </nav>
      </div>
    </header>
    <div class="wrap docs-layout">
      <aside class="sidebar" aria-label="Documentation">
        <a class="sidebar-home" href="/documentation/">All documentation</a>
        <div class="nav-groups">${groupsNav}</div>
      </aside>
      <main class="doc-main">${body}</main>
    </div>
    <footer class="site-footer">
      <div class="wrap footer-inner">
        <span>© ${new Date().getFullYear()} Vyzorix · GPL-3.0</span>
        <nav aria-label="Footer">
          <a href="/documentation/">Documentation</a>
          <a href="https://github.com/Vyzorix">Source</a>
        </nav>
      </div>
    </footer>
  </body>
</html>
`;
}

function writeFile(file, contents) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}

function renderDocPage(doc, docs) {
  const order = GROUPS.flatMap((group) => group.docs);
  const index = order.findIndex((entry) => entry.key === doc.key);
  const prev = index > 0 ? docs.get(order[index - 1].key) : null;
  const next = index >= 0 && index < order.length - 1 ? docs.get(order[index + 1].key) : null;

  const markdownBody = withoutLeadingTitle(doc.markdown);
  let html = renderMarkdown(markdownBody);

  if (doc.key === 'errors') {
    html = html.replace(
      /<h3 id="([^"]+)">([A-Z][A-Z0-9_]+)([^<]*)<\/h3>/g,
      (_all, id, code, suffix) =>
        `<h3 id="${id}"><a href="/documentation/errors/${code}/"><code>${code}</code></a>${suffix}</h3>`,
    );
  }

  const toc = headingsOf(markdownBody)
    .filter((heading) => heading.level === 'h2')
    .map((heading) => `<li><a href="#${heading.id}">${escapeHtml(heading.text || heading.id)}</a></li>`)
    .join('');

  const body = `
<nav class="crumbs" aria-label="Breadcrumb">
  <a href="/documentation/">Documentation</a>
  <span>/</span>
  <span>${escapeHtml(doc.group.title)}</span>
</nav>
<header class="doc-hero">
  <img class="doc-art" src="/documentation/assets/illustrations/${doc.illustration}.svg" alt="" aria-hidden="true" width="200" height="200" />
  <div class="doc-hero-copy">
    <h1>${escapeHtml(doc.title)}</h1>
    <p class="doc-meta">${escapeHtml(doc.group.title)} · ${readingMinutes(doc.markdown)} min read</p>
  </div>
</header>
<div class="doc-body">
  <article class="prose">${html}</article>
  ${toc ? `<aside class="toc"><span>On this page</span><ul>${toc}</ul></aside>` : ''}
</div>
<nav class="pager" aria-label="Previous and next">
  ${prev ? `<a class="pager-prev" href="/documentation/${prev.slug}/"><small>Previous</small><span>${escapeHtml(prev.title)}</span></a>` : '<span></span>'}
  ${next ? `<a class="pager-next" href="/documentation/${next.slug}/"><small>Next</small><span>${escapeHtml(next.title)}</span></a>` : '<span></span>'}
</nav>`;

  writeFile(
    path.join(OUT, 'documentation', doc.slug, 'index.html'),
    pageShell({
      title: doc.title,
      description: firstParagraph(doc.markdown) || doc.title,
      body,
      currentSlug: doc.slug,
      canonical: `/documentation/${doc.slug}/`,
    }),
  );
}

function renderHub(docs) {
  const cards = GROUPS.map((group) => {
    const items = group.docs
      .map((entry) => {
        const doc = docs.get(entry.key);
        return `<a class="doc-card" href="/documentation/${doc.slug}/">
          <img src="/documentation/assets/illustrations/${entry.illustration}.svg" alt="" aria-hidden="true" width="56" height="56" />
          <span class="doc-card-copy"><strong>${escapeHtml(doc.title)}</strong><span>${escapeHtml(firstParagraph(doc.markdown) || '')}</span></span>
        </a>`;
      })
      .join('');
    return `<section class="doc-group" id="${group.id}">
      <div class="group-head"><h2>${escapeHtml(group.title)}</h2><span>${group.docs.length} documents</span></div>
      <div class="doc-grid">${items}</div>
    </section>`;
  }).join('');

  const body = `
<section class="hub-hero">
  <div>
    <span class="eyebrow">Documentation</span>
    <h1>Everything Vyzorix does, explained.</h1>
    <p class="lede">The server, the Android service, the CLIs and the builder — written for the people who run and use them.</p>
  </div>
  <img class="hub-art" src="/documentation/assets/illustrations/overview.svg" alt="" aria-hidden="true" width="220" height="220" />
</section>
<div class="doc-search">
  <label for="doc-filter">Filter documents</label>
  <input id="doc-filter" type="search" placeholder="Try “deploy”, “error”, “telemetry”…" autocomplete="off" />
  <p id="doc-empty" hidden>No document matches that filter.</p>
</div>
${cards}
<script>
  (function () {
    var input = document.getElementById('doc-filter');
    var empty = document.getElementById('doc-empty');
    if (!input) return;
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      var any = false;
      document.querySelectorAll('.doc-group').forEach(function (group) {
        var shown = 0;
        group.querySelectorAll('.doc-card').forEach(function (card) {
          var hit = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
          card.hidden = !hit;
          if (hit) shown++;
        });
        group.hidden = shown === 0;
        if (shown) any = true;
      });
      empty.hidden = any;
    });
  })();
</script>`;

  writeFile(
    path.join(OUT, 'documentation', 'index.html'),
    pageShell({
      title: 'Documentation',
      description:
        'Vyzorix documentation: the server, the Android service, the CLIs, the builder and the manifest reference.',
      body,
      currentSlug: '',
      canonical: '/documentation/',
    }),
  );
}

function parseErrorCodes(markdown) {
  const lines = markdown.split('\n');
  const codes = [];
  let current = null;
  const flush = () => {
    if (current) {
      current.body = current.body.join('\n').trim();
      codes.push(current);
      current = null;
    }
  };
  for (const line of lines) {
    const match = line.match(/^###\s+([A-Z][A-Z0-9_]+)(.*)$/);
    if (match) {
      flush();
      current = { code: match[1], suffix: match[2].trim(), body: [] };
      continue;
    }
    if (current) current.body.push(line);
  }
  flush();
  return codes;
}

function renderErrorPages(markdown) {
  const codes = parseErrorCodes(markdown);
  for (const code of codes) {
    const rendered = renderMarkdown(code.body);
    const body = `
<nav class="crumbs" aria-label="Breadcrumb">
  <a href="/documentation/">Documentation</a><span>/</span>
  <a href="/documentation/errors/">Errors</a><span>/</span><span>${code.code}</span>
</nav>
<header class="doc-hero doc-hero-compact">
  <div class="doc-hero-copy">
    <h1><code>${code.code}</code></h1>
  </div>
</header>
<article class="prose">${rendered}</article>
<nav class="pager" aria-label="Error code navigation">
  <a class="pager-prev" href="/documentation/errors/"><small>All error codes</small><span>Error reference</span></a>
  <a class="pager-next" href="/documentation/deploy/"><small>Related</small><span>Deploying an application</span></a>
</nav>`;
    writeFile(
      path.join(OUT, 'documentation', 'errors', code.code, 'index.html'),
      pageShell({
        title: code.code,
        description: `${code.code}: ${firstParagraph(code.body) || 'Vyzorix API error code'}`,
        body,
        currentSlug: 'errors',
        canonical: `/documentation/errors/${code.code}/`,
      }),
    );
  }
  return codes;
}

function buildAssets() {
  const outAssets = path.join(OUT, 'documentation', 'assets');
  fs.mkdirSync(outAssets, { recursive: true });
  fs.copyFileSync(path.join(HERE, 'docs.css'), path.join(outAssets, 'docs.css'));
  fs.cpSync(path.join(DOCS_SRC, 'assets', 'illustrations'), path.join(outAssets, 'illustrations'), {
    recursive: true,
  });
}

function buildSitemap(docs, codes) {
  const urls = [
    `${SITE}/`,
    `${SITE}/documentation/`,
    ...Array.from(docs.values()).map((doc) => `${SITE}/documentation/${doc.slug}/`),
    ...codes.map((code) => `${SITE}/documentation/errors/${code.code}/`),
  ];
  const unique = Array.from(new Set(urls));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${unique
  .map(
    (url) => `  <url>
    <loc>${url}</loc>
    <changefreq>${url === `${SITE}/` ? 'weekly' : 'monthly'}</changefreq>
    <priority>${url === `${SITE}/` ? '1.0' : url === `${SITE}/documentation/` ? '0.9' : '0.6'}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
  writeFile(path.join(OUT, 'sitemap.xml'), xml);
}

function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  const docs = loadDocs();
  for (const doc of docs.values()) DOC_TITLES.set(doc.key, doc.title);
  buildAssets();
  renderHub(docs);
  for (const doc of docs.values()) renderDocPage(doc, docs);
  const codes = renderErrorPages(docs.get('errors').markdown);
  buildSitemap(docs, codes);
  console.log(`docs site: ${docs.size} documents, ${codes.length} error codes → ${path.relative(ROOT, OUT)}`);
}

main();
