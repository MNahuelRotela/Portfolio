import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://nahuel-rotela-portfolio.vercel.app";
  return ["/", "/en"].map(path => ({ url: base + path, alternates: { languages: { es: base, en: base + "/en" } } }));
}
