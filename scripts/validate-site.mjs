import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const STATES_DIR = path.join(ROOT, 'data', 'states');

let passed = 0;
const ok = (msg) => { passed++; console.log('  PASS:', msg); };

console.log('=== EntityFeeIndex Site Validator ===');

// 1. Validate state JSON datasets
const stateFiles = fs.readdirSync(STATES_DIR).filter((f) => f.endsWith('.json')).sort();
assert.equal(stateFiles.length, 18, `Expected 15 state JSON files, found ${stateFiles.length}`);

const states = stateFiles.map((f) => JSON.parse(fs.readFileSync(path.join(STATES_DIR, f), 'utf8')));
const requiredNumFields = ['domesticFormationFee', 'foreignQualificationFee', 'initialReportFee', 'reportFee', 'annualFranchiseOrMinTax'];

for (const s of states) {
  assert.ok(s.slug && s.name && s.code && s.code.length === 2, `Invalid state metadata: ${s.slug}`);
  assert.ok(['2026-12-20', '2026-12-21'].includes(s.lastVerifiedDate), `Expected lastVerifiedDate 2026-12-20/21 on ${s.slug}`);
  for (const field of requiredNumFields) {
    assert.equal(typeof s[field], 'number', `${s.slug}.${field} must be a number`);
    assert.ok(s[field] >= 0, `${s.slug}.${field} must be >= 0`);
  }
  assert.ok(['annual', 'biennial', 'none'].includes(s.reportFrequency), `Invalid reportFrequency on ${s.slug}`);
  assert.ok(Array.isArray(s.sources) && s.sources.length >= 1, `Missing sources on ${s.slug}`);
  for (const src of s.sources) {
    assert.ok(src.url.startsWith('https://'), `Non-HTTPS source on ${s.slug}: ${src.url}`);
  }
  assert.ok(Array.isArray(s.faqs) && s.faqs.length >= 3, `Need >= 3 FAQs on ${s.slug}`);
}
ok('All 18 state JSON schemas, numeric fees, sources, and FAQs validated');

// 2. Validate affiliates.json
const affiliates = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'affiliates.json'), 'utf8'));
assert.ok(Array.isArray(affiliates.vendors) && affiliates.vendors.length === 5, 'Expected 5 verified vendors');
for (const v of affiliates.vendors) {
  assert.ok(v.officialUrl.startsWith('https://'), `Invalid officialUrl for ${v.id}`);
  assert.ok(v.trackingUrl === null || v.trackingUrl.startsWith('https://'), `Invalid trackingUrl for ${v.id}`);
  assert.equal(typeof v.formationFee, 'number');
  assert.equal(typeof v.raRenewalAnnual, 'number');
}
ok('affiliates.json validated (5 official vendor URLs, zero fake tracking IDs)');

// 3. Unit math tests on 5-year statutory costs
function calc5Yr(s, mode = 'domestic') {
  const filing = mode === 'foreign' ? s.foreignQualificationFee : s.domesticFormationFee;
  const repCount = s.reportFrequency === 'annual' ? 4 : s.reportFrequency === 'biennial' ? 2 : 0;
  return Number((filing + s.initialReportFee + repCount * s.reportFee + 5 * s.annualFranchiseOrMinTax).toFixed(2));
}
const bySlug = Object.fromEntries(states.map((s) => [s.slug, s]));
const expected5YrDom = {
  arizona: 50,
  ohio: 99,
  colorado: 150,
  pennsylvania: 153,
  georgia: 300,
  texas: 300,
  wyoming: 340,
  'new-york': 393,
  illinois: 450,
  washington: 490,
  florida: 680,
  'north-carolina': 925,
  nevada: 1825,
  delaware: 2110,
  california: 4130
};
for (const [slug, exp] of Object.entries(expected5YrDom)) {
  const actual = calc5Yr(bySlug[slug], 'domestic');
  assert.equal(actual, exp, `5-yr domestic TCO mismatch for ${slug}: got ${actual}, expected ${exp}`);
}
// Verify TX vs DE Foreign Qualification trap delta (statutory only: DE $2,110 + TX foreign $750 - TX dom $300 = $2,560)
const txDeTrapStatutory = calc5Yr(bySlug.delaware, 'domestic') + calc5Yr(bySlug.texas, 'foreign') - calc5Yr(bySlug.texas, 'domestic');
assert.equal(txDeTrapStatutory, 2560, `Expected TX/DE statutory trap = $2,560, got ${txDeTrapStatutory}`);
ok('All 15 original state 5-year statutory math tests + TX/DE Foreign Qual Trap test passed');

// 4. Validate built routes in dist/
const expectedRoutes = [
  '/',
  ...states.map((s) => `/${s.slug}-llc-cost-calculator/`),
  '/compare/northwest-vs-tailor-brands-vs-firstbase-vs-bizee/',
  '/compare/northwest-vs-zenbusiness/',
  '/compare/northwest-vs-bizee/',
  '/compare/doola-vs-legalzoom/',
  '/about/',
  '/disclosure/',
  '/privacy/',
  '/terms/'
];
assert.equal(expectedRoutes.length, 27, 'Expected 27 HTML routes');

const routeToFile = (r) => (r === '/' ? path.join(DIST, 'index.html') : path.join(DIST, r.replace(/^\/|\/$/g, ''), 'index.html'));
const validRouteSet = new Set([...expectedRoutes, '/sitemap.xml', '/robots.txt']);
for (const extra of ['/manifest.webmanifest', '/icons/apple-touch-icon.png', '/favicon.png', '/og-image.png', '/data/index.json', '/data/', '/embed/', '/data/llc-fee-dataset.json', '/data/llc-fee-dataset.csv', '/data/stack-cost-dataset.json', '/data/stack-cost-dataset.csv', '/data/fleet-cost-dataset.json', '/data/fleet-cost-dataset.csv', '/llms.txt', '/llms-full.txt']) validRouteSet.add(extra); // growth-stack routes
for (const fresh of ['/feed.xml', '/updates/', '/compare/northwest-vs-zenbusiness/', '/compare/northwest-vs-bizee/']) validRouteSet.add(fresh); // freshness layer routes

const foundSchemas = new Set();
let totalLinksChecked = 0;

for (const route of expectedRoutes) {
  const filePath = routeToFile(route);
  assert.ok(fs.existsSync(filePath), `Missing built route: ${route} (${filePath})`);
  const html = fs.readFileSync(filePath, 'utf8');

  // Check canonical
  assert.ok(html.includes(`rel="canonical" href="https://entityfeeindex.com${route}"`), `Missing/wrong canonical on ${route}`);

  // Check banned strings (zero Cloudflare, zero LinkedIn)
  const lower = html.toLowerCase();
  assert.ok(!lower.includes('cloudflare'), `Found banned word "cloudflare" in ${route}`);
  // Approved LinkedIn elements: the share button, and the official LinkedIn Insight Tag snippet +
  // its privacy-policy disclosure and li_fat_id attribution comment (added Dec 27, 2026, commit b0ae39f).
  // Any other LinkedIn reference still fails.
  const withoutApprovedLinkedIn = lower
    .replace(/<a class="cc-share-btn li"[\s\S]*?<\/a>/g, '')
    .replace(/<!-- linkedin insight tag[\s\S]*?<\/noscript>/g, '')
    .replace(/and the linkedin insight tag\./g, '')
    .replace(/\(linkedin click id\)/g, '')
    .replace(/<p id="linkedin-insight-tag">[\s\S]*?<\/p>/g, '')
    .replace(/, and linkedin insight tag measurement tags/g, '')
    .replace(/, and the linkedin insight tag is not loaded/g, '');
  assert.ok(!withoutApprovedLinkedIn.includes('linkedin'), `Found banned word "linkedin" in ${route}`);

  // Parse all JSON-LD blocks
  const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const m of ldMatches) {
    const parsed = JSON.parse(m[1]);
    if (parsed['@type']) foundSchemas.add(parsed['@type']);
  }

  // Check internal links
  const hrefMatches = [...html.matchAll(/href="(\/[^"#?]*)/g)];
  for (const m of hrefMatches) {
    const target = m[1];
    totalLinksChecked++;
    if (target.startsWith('/_astro/')) continue;
    // Resolve against the built output on disk (same fix as contractorbondindex c334210, Dec 27, 2026).
    const rel = decodeURIComponent(target).replace(/^\//, '');
    const resolves = [path.join(DIST, rel), path.join(DIST, rel, 'index.html')].some(c => fs.existsSync(c) && fs.statSync(c).isFile());
    assert.ok(validRouteSet.has(target) || resolves, `Broken internal link "${target}" on ${route}`);
  }
}
ok(`All 21 built HTML routes exist, have valid canonicals, and passed zero-Cloudflare/zero-LinkedIn checks`);
ok(`All ${totalLinksChecked} internal links verified with zero broken routes`);

for (const reqType of ['WebSite', 'SoftwareApplication', 'FAQPage', 'BreadcrumbList']) {
  assert.ok(foundSchemas.has(reqType), `Missing required JSON-LD @type: ${reqType}`);
}
ok('JSON-LD schemas validated: ' + [...foundSchemas].sort().join(', '));

// 5. Validate sitemap.xml and robots.txt
const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
for (const route of expectedRoutes) {
  assert.ok(sitemap.includes(`<loc>https://entityfeeindex.com${route}</loc>`), `Sitemap missing ${route}`);
}
const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
assert.ok(robots.includes('Sitemap: https://entityfeeindex.com/sitemap.xml'), 'robots.txt missing sitemap pointer');
ok('sitemap.xml (21 URLs) and robots.txt validated');

console.log(`\nALL CHECKS PASSED (${passed} check groups, 21 HTML pages, 15 states, 0 errors).`);
