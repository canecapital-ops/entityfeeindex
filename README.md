# EntityFeeIndex.com — 50-State Business Entity, Foreign Qualification & Registered Agent Fee Directory

Operated by **Cane Capital LLC**. Static Astro site engineered for zero-gate utility, primary-source 2026 Secretary of State accuracy, and high-intent B2B formation/registered-agent conversion.

- **Recommended Domain:** `entityfeeindex.com` (RDAP 404 + Google DNS NXDOMAIN verified Dec 20, 2026)
- **Verified Backups:** `statefilingindex.com`, `llccostindex.com`
- **Target Stack (Zero Cloudflare):** Porkbun (domain + DNS) + GitHub + Vercel or GitHub Pages + Google Search Console + Bing IndexNow.

## Local Development & Validation

```bash
npm install
npm run build
npm run validate
```

## Deployment (Vercel or GitHub Pages — Zero Cloudflare)

### Option A: Vercel (Recommended, Free Tier)
1. Push this repo to GitHub under Cane Capital LLC's GitHub org/account.
2. Import the repository in Vercel (`Framework Preset: Astro`, `Build Command: npm run build`, `Output Directory: dist`).
3. Register `entityfeeindex.com` on **Porkbun**, then point Porkbun DNS A/CNAME records to Vercel per Vercel's domain setup.
4. Submit `https://entityfeeindex.com/sitemap.xml` to Google Search Console and Bing Webmaster Tools (plus IndexNow).

### Option B: GitHub Pages (Free Tier)
1. Add a GitHub Actions workflow using `withastro/action` to deploy `dist/` to GitHub Pages.
2. Configure Porkbun DNS A records to GitHub Pages IPs and set custom domain `entityfeeindex.com`.

## Affiliate Tracking Activation (Zero Fabricated IDs)
- All vendor links live in `data/affiliates.json` with `trackingUrl: null` until PartnerStack / Impact / ShareASale approvals are active.
- Once approved, paste each approved affiliate link into `trackingUrl` in `data/affiliates.json` and rebuild. `src/lib/affiliate.ts` automatically appends structured SubIDs (`efi_<page>_<state>_<placement>`) for conversion attribution.

## Nightly Publishing Workflow (Scaling 15 -> 50 States)
1. Verify the next state's official Secretary of State & Department of Revenue fee schedules directly from `.gov` sources.
2. Add `data/states/<state-slug>.json` matching the schema validated by `scripts/validate-site.mjs`.
3. Run `npm run build && npm run validate` and push to `main` — Astro automatically generates `/<state>-llc-cost-calculator/`, updates the homepage fee index & TCO comparator, and adds the URL to `sitemap.xml`.
