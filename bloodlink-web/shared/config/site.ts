/**
 * Canonical origin for metadata, sitemap and share links.
 *
 * Set NEXT_PUBLIC_SITE_URL in production (e.g. https://bloodlink.com.np).
 * Without it, absolute URLs would point at a domain you do not own.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

export const siteName = "Blood Link";
