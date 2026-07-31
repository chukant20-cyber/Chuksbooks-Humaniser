/** Canonical origin for absolute URLs in metadata, sitemap and previews. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://feetsbyadjoa.ng";

export const SITE_NAME = "Feets by Adjoa";
