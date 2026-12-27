// EntityFeeIndex affiliate switch (Cane Capital LLC).
//
// doola (PartnerStack): the doola offer banner (src/components/DoolaOfferBanner.astro) renders ONLY when
// DOOLA_AFFILIATE_URL is a non-empty https URL. While it is empty, no doola link or placeholder appears anywhere.
//
// TO GO LIVE: paste the PartnerStack affiliate link from doola between the quotes below, then run
//   cd /workspace/cane-capital/properties && ./deploy-gh-pages.sh entity-compliance
// and commit + push this file to main.

export const DOOLA_AFFILIATE_URL = "https://partnersps.doola.com/ENTITYFEE";

// Partner coupon code to show with the doola offer.
export const DOOLA_COUPON_CODE = "ENTITYFEE10";

/** True only when a usable doola affiliate URL is configured. */
export function isDoolaLive(): boolean {
  const u = DOOLA_AFFILIATE_URL.trim();
  if (!u) return false;
  try {
    return new URL(u).protocol === "https:";
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Live bridge partners (approved for Cane Capital LLC, Dec 21, 2026).
// Cards: src/components/DbiOfferCard.astro and src/components/Form5472OfferCard.astro.
// Clicks fire Microsoft UET custom events via the listener in src/layouts/BaseLayout.astro:
//   a[data-affiliate="dbi"]        -> "dbi_affiliate_click"
//   a[data-affiliate="5472direct"] -> "form5472_affiliate_click"
// Never publish commission rates on the site.
// ---------------------------------------------------------------------------

/** Delaware Business Incorporators: Delaware & all-50-state company formation + registered agent. */
export const DBI_AFFILIATE_URL = "https://www.delawarebusinessincorporators.com/?rfsn=9467102.813df2";

/** 5472Direct: IRS Form 5472 + pro forma 1120 filing for foreign-owned single-member US LLCs. */
export const FORM5472_AFFILIATE_URL = "https://www.5472direct.com/?via=canecapital";

// 5472Direct partner code (confirmed live by 5472Direct, Dec 27, 2026): new customers get 10% off their
// first Form 5472 filing. Same string as the doola code, but a separate 5472Direct offer: always label it "5472Direct".
export const FORM5472_COUPON_CODE = "ENTITYFEE10";

function isHttps(u: string): boolean {
  try {
    return new URL(u.trim()).protocol === "https:";
  } catch {
    return false;
  }
}

export function isDbiLive(): boolean {
  return DBI_AFFILIATE_URL.trim() !== "" && isHttps(DBI_AFFILIATE_URL);
}

export function isForm5472Live(): boolean {
  return FORM5472_AFFILIATE_URL.trim() !== "" && isHttps(FORM5472_AFFILIATE_URL);
}

// ---------------------------------------------------------------------------
// StartFleet (approved for Cane Capital LLC, Dec 21, 2026): US LLC formation, registered agent,
// EIN and bank-setup guidance for founders living outside the U.S.
// Card: src/components/StartFleetOfferCard.astro; also in the CRO strip.
// Clicks fire Microsoft UET custom event "startfleet_affiliate_click" (listener in BaseLayout).
// The URL must stay verbatim: StartFleet links intentionally carry no data-partner attribute so the
// portfolio attribution script never appends cc_ref to the tracking URL.
// ---------------------------------------------------------------------------
export const STARTFLEET_AFFILIATE_URL = "https://startfleet.io?affp=fy5LsxySRuKD";

export function isStartFleetLive(): boolean {
  return STARTFLEET_AFFILIATE_URL.trim() !== "" && isHttps(STARTFLEET_AFFILIATE_URL);
}

// ---------------------------------------------------------------------------
// Harbor Compliance (Awin, approved Dec 22, 2026, publisher 3195345): registered agent service.
// Card: src/components/HarborOfferCard.astro. Clicks fire Microsoft UET custom event
// "harbor_affiliate_click" (listener in BaseLayout). No data-partner attribute (keeps the Awin URL verbatim).
// Commission rate not confirmed; never publish commission rates on the site.
// ---------------------------------------------------------------------------
export const HARBOR_AFFILIATE_URL = "https://www.awin1.com/cread.php?awinmid=99103&awinaffid=3195345";

export function isHarborLive(): boolean {
  return HARBOR_AFFILIATE_URL.trim() !== "" && isHttps(HARBOR_AFFILIATE_URL);
}

// ---------------------------------------------------------------------------
// LegalZoom (Impact, approved by Alan Dec 23, 2026: "Verify tracking link, add to EntityFeeIndex only once verified").
// Cane Capital LLC Impact account 8492587; "Business Compliance" text link, ad 2842469. Link verified Dec 23, 2026:
// redirects via ojrq.net to legalzoom.com/business/business-operations/compliance-overview.html with irpid=8492587.
// Card: src/components/LegalZoomOfferCard.astro (homepage, 18 state LLC calculators, foreign LLC qualification).
// Clicks fire Microsoft UET custom event "legalzoom_affiliate_click" (listener in BaseLayout).
// Keep the URL verbatim; no data-partner attribute (keeps cc_ref from being appended). Never publish commission rates.
// ---------------------------------------------------------------------------
// Dec 25, 2026 (MOG-110): deep-link the same approved Impact ad to LegalZoom's LLC formation page via Impact's
// "u=" destination override. Verified with browser-UA curl: HTTP 200 on
// legalzoom.com/business/business-formation/llc-overview.html with irclickid, irpid=8492587, ir_adid=2842469 kept.
// Impact forwards "sharedid" (not "subId1") to the landing URL, so the click-ID script sets sharedid for this host.
export const LEGALZOOM_AFFILIATE_URL = "https://impact.legalzoom.com/c/8492587/2842469/26746?u=https%3A%2F%2Fwww.legalzoom.com%2Fbusiness%2Fbusiness-formation%2Fllc-overview.html";

export function isLegalZoomLive(): boolean {
  return LEGALZOOM_AFFILIATE_URL.trim() !== "" && isHttps(LEGALZOOM_AFFILIATE_URL);
}
