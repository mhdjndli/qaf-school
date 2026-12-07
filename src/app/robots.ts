import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/sunday-camp/pay/"],
      },
    ],
    sitemap: "https://qafschool.com/sitemap.xml",
  };
}
