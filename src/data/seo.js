import { products, seo } from "./siteData.js";

export const SITE_ORIGIN = "https://www.web.kudamalana.lk";
export const indexablePaths = Object.freeze([
  ...Object.keys(seo),
  ...products.map((product) => `/teas/${product.slug}`)
]);

export function getPageMetadata(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const product = products.find((item) => path === `/teas/${item.slug}`);
  const page = seo[path] || (product && {
    title: `${product.name} ${product.grade} | Kudamalana Ceylon Tea`,
    description: product.summary
  });
  if (!page) {
    return {
      title: "Page not found | Kudamalana Tea Estate",
      description: "The requested Kudamalana page could not be found.",
      canonical: null,
      robots: "noindex, follow"
    };
  }
  return { ...page, canonical: `${SITE_ORIGIN}${path}`, robots: "index, follow" };
}
