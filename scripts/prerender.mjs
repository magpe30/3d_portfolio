import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { loadEnv } from 'vite';
import { renderPage } from '../dist-ssr/entry-server.js';
import { pages } from '../src/constants/seo.js';
import { socialLinks } from '../src/constants/contact.js';

const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };
const configuredUrl = env.VITE_SITE_URL?.trim();
let origin;
if (configuredUrl) {
  const url = new URL(configuredUrl);
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      'VITE_SITE_URL must be a public http(s) origin without a path, credentials, query, or fragment.',
    );
  }
  origin = url.origin;
} else {
  console.warn('Set VITE_SITE_URL for canonical URLs, absolute sharing images, and sitemap.xml.');
}

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[char],
  );
const meta = (attribute, name, content) =>
  `<meta ${attribute}="${name}" content="${escape(content)}" />`;
const template = await readFile('dist/index.html', 'utf8');
const base = template
  .replace(/<title>[\s\S]*?<\/title>/g, '')
  .replace(/<meta\s+(?:name="(?:description|twitter:[^"]*)"|property="og:[^"]*")[\s\S]*?\/>/g, '');
for (const [path, page] of Object.entries(pages)) {
  const url = origin ? `${origin}${path}` : undefined;
  const head = [
    `<title>${escape(page.title)}</title>`,
    meta('name', 'description', page.description),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', 'Magda Pelka'),
    meta('property', 'og:locale', 'en_US'),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', page.title),
    meta('name', 'twitter:description', page.description),
  ];
  if (url) {
    head.push(
      `<link rel="canonical" href="${escape(url)}" />`,
      meta('property', 'og:url', url),
      meta('property', 'og:image', `${origin}${page.image}`),
      meta('property', 'og:image:alt', page.imageAlt),
      meta('name', 'twitter:image', `${origin}${page.image}`),
      meta('name', 'twitter:image:alt', page.imageAlt),
    );
  }
  const person = {
    '@type': 'Person',
    name: 'Magda Pelka',
    jobTitle: 'Creative Engineer',
    sameAs: socialLinks.map(({ link }) => link),
    ...(origin ? { '@id': `${origin}/#person`, url: `${origin}/` } : {}),
  };
  const structured = {
    '@context': 'https://schema.org',
    '@type': path === '/' ? 'ProfilePage' : 'WebPage',
    name: page.title,
    description: page.description,
    ...(url ? { url } : {}),
    ...(path === '/' ? { mainEntity: person } : { author: person }),
  };
  head.push(
    `<script type="application/ld+json">${JSON.stringify(structured).replace(/</g, '\\u003c')}</script>`,
  );
  const content = renderPage(path);
  const html = base
    .replace('</head>', `${head.join('\n    ')}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${content}</div>`);
  const file = path === '/' ? 'dist/index.html' : `dist${path}.html`;
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

await writeFile(
  'dist/robots.txt',
  `User-agent: *\nAllow: /\n${origin ? `\nSitemap: ${origin}/sitemap.xml\n` : ''}`,
);
if (origin) {
  await writeFile(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(
      pages,
    )
      .map((path) => `  <url><loc>${escape(`${origin}${path}`)}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
  );
}

// Vercel serves this with a real 404 status; unknown work URLs no longer become the homepage.
await writeFile(
  'dist/404.html',
  base
    .replace(/<script\b[^>]*type="module"[^>]*><\/script>/g, '')
    .replace(
      '</head>',
      '<title>Page not found — Magda Pelka</title><meta name="robots" content="noindex" /></head>',
    )
    .replace(
      '<div id="root"></div>',
      '<main class="section-pad"><h1>Page not found</h1><p>That page may have moved.</p><a class="text-link" href="/">Return to the portfolio</a></main>',
    ),
);
console.log('Prerendered homepage, two case studies, and 404 page.');
