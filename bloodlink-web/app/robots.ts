import type { MetadataRoute } from "next";
import { siteUrl } from "@/shared/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Signed-in surfaces hold personal data and must never be indexed.
      disallow: ["/dashboard/", "/login", "/signup", "/forgot-password"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
