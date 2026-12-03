import type { MetadataRoute } from "next";

const BASE_URL = "https://manobota-bondhon.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/donors", "/donations", "/volunteers", "/gallery", "/ai"];

  return pages.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" || path === "/donors" ? "daily" : "weekly",
    priority: path === "" ? 1 : path === "/donors" || path === "/donations" ? 0.9 : 0.7,
  }));
}
