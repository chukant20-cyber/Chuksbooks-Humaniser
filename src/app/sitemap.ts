import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * The storefront is a single page with anchored sections, so the sitemap
 * lists the one canonical URL rather than the fragments.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
