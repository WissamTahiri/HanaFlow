import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? "https://hanaflow.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/api/",
          "/profil",
          "/dashboard",
          "/achievements",
          "/certificats",
          "/stats",
          "/team",
        ],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
