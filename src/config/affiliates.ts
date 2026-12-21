// EntityFeeIndex affiliate switch (Cane Capital LLC).
//
// doola (PartnerStack): the doola offer banner (src/components/DoolaOfferBanner.astro) renders ONLY when
// DOOLA_AFFILIATE_URL is a non-empty https URL. While it is empty, no doola link or placeholder appears anywhere.
//
// TO GO LIVE: paste the PartnerStack affiliate link from doola between the quotes below, then run
//   cd /workspace/cane-capital/properties && ./deploy-gh-pages.sh entity-compliance
// and commit + push this file to main.

export const DOOLA_AFFILIATE_URL = "";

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
