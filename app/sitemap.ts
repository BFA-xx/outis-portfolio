import type { MetadataRoute } from "next";
import { identity, projects } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/technocore", ...projects.map((p) => `/work/${p.slug}`)].map((path) => ({ url: `${identity.url}${path}` }));
}
