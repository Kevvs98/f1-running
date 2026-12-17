import type { MetadataRoute } from "next";

// App privada detrás de login: no indexar hasta tener landing pública.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
