import type { APIRoute } from 'astro';
import { loadAllStates } from '../lib/data';

// /embed/ is intentionally excluded: it is noindex,follow (iframe embed widget), and listing it
// in sitemap.xml triggers Search Console "Submitted URL marked 'noindex'" errors.
export const GET: APIRoute = () => {
  const baseUrl = 'https://entityfeeindex.com';
  const states = loadAllStates();
  const lastmod = '2026-12-20';

  const urls = [
    '/',
    ...states.map((s) => `/${s.slug}-llc-cost-calculator/`),
    '/compare/northwest-vs-tailor-brands-vs-firstbase-vs-bizee/',
    '/compare/legalzoom-vs-harbor-compliance-vs-tailor-brands/',
    '/compare/wyoming-vs-delaware-vs-nevada-llc-cost/',
    '/compare/doola-vs-startfleet-non-us-llc/',
    '/about/',
    '/disclosure/',
    '/privacy/',
    '/terms/',
    '/data/', '/compare/northwest-vs-zenbusiness/', '/compare/northwest-vs-bizee/', '/compare/doola-vs-legalzoom/', '/updates/', '/advertise/',
    '/llc-vs-s-corp-cost-calculator/',
    '/foreign-llc-qualification-cost-calculator/'
  ];
  const changed = ['/llc-vs-s-corp-cost-calculator/', '/foreign-llc-qualification-cost-calculator/'];
  const changed28 = ['/', '/updates/', '/compare/doola-vs-legalzoom/'];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${baseUrl}${u}</loc><lastmod>${changed28.includes(u) ? '2026-12-28' : changed.includes(u) ? '2026-12-21' : lastmod}</lastmod></url>`),
    '</urlset>'
  ].join('\n') + '\n';

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' }
  });
};
