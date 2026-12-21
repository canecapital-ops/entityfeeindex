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

  if (vendor.trackingUrl) {
    const url = new URL(vendor.trackingUrl);
    url.searchParams.set(subIdParam, subId);
    return { href: url.toString(), subId, isTracked: true };
  }

  return { href: vendor.officialUrl, subId, isTracked: false };
}
