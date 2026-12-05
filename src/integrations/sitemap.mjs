// Writes sitemap.xml and robots.txt into the build output after `astro build`.
// Every built page is listed except 404 and pages marked noindex (all pages
// while preview mode is on), so a preview site publishes an empty sitemap.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export default function sitemap() {
  let site;
  return {
    name: 'newtree-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => { site = String(config.site).replace(/\/$/, ''); },
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const urls = [];
        const walk = (d) => {
          for (const e of fs.readdirSync(d, { withFileTypes: true })) {
            const p = path.join(d, e.name);
            if (e.isDirectory()) { if (!e.name.startsWith('_')) walk(p); continue; }
            if (e.name !== 'index.html') continue;
            const html = fs.readFileSync(p, 'utf8');
            if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html)) continue;
            const rel = path.relative(out, path.dirname(p)).split(path.sep).join('/');
            urls.push(rel ? `${site}/${rel}/` : `${site}/`);
          }
        };
        walk(out);
        urls.sort((a, b) => a.length - b.length || a.localeCompare(b));
        const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
          + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
          + urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')
          + (urls.length ? '\n' : '') + '</urlset>\n';
        fs.writeFileSync(path.join(out, 'sitemap.xml'), xml);
        fs.writeFileSync(path.join(out, 'robots.txt'),
          `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
        logger.info(`sitemap.xml: ${urls.length} page(s)${urls.length ? '' : ' (preview mode: pages are noindex)'}`);
      },
    },
  };
}
