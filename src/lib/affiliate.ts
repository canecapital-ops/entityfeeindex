import type { AffiliateVendor } from './data';

export interface OutboundContext {
  page: string;
  placement: string;
  state?: string;
}

/**
 * Returns vendor tracking URL with SubID when affiliate tracking is activated,
 * or clean official vendor URL while trackingUrl is null (zero fabricated IDs).
 */
export function buildOutboundUrl(
  vendor: AffiliateVendor,
  ctx: OutboundContext,
  subIdParam = 'subid'
): { href: string; subId: string; isTracked: boolean } {
  const subId = ['efi', ctx.page, ctx.state || 'all', ctx.placement]
    .join('_')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');

  // Tailor Brands (HasOffers, approved Dec 23, 2026): keep the approved tracking URL verbatim
  // (no subid appended). HasOffers sub-id params are aff_sub*, not the site-wide "subid".
  if (vendor.trackingUrl && vendor.id === 'tailor-brands') {
    return { href: vendor.trackingUrl.trim(), subId, isTracked: true };
  }

  if (vendor.trackingUrl) {
    const url = new URL(vendor.trackingUrl);
    url.searchParams.set(subIdParam, subId);
    return { href: url.toString(), subId, isTracked: true };
  }

  return { href: vendor.officialUrl, subId, isTracked: false };
}

/** Exact FTC disclosure sentence required by the Tailor Brands affiliate program (Dec 23, 2026). */
export const TAILOR_BRANDS_FTC_LINE = 'I may earn commissions if you purchase through my link.';
