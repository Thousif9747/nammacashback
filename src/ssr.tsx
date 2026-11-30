import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { App, metadata } from "./app";
import { site, platforms, categories, getProducts, pages, posts } from "./data";
export const siteUrl = import.meta.env.VITE_SITE_URL as string | undefined;
export const verification = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION as
  | string
  | undefined;
export const favicon = site.favicon || "/icons/bag.svg";
export function structuredData(path: string, origin: string, now: number) {
  const url = new URL(path, origin).href;
  const meta = metadata(path, now);
  const product = path.startsWith("/deals/")
    ? getProducts(now).find((p) => path === "/deals/" + p.slug && !p.demo)
    : undefined;
  const entries: Record<string, unknown>[] = [];
  if (path === "/") {
    entries.push({ "@type": "WebSite", name: site.name, url });
    entries.push({
      "@type": "Organization",
      name: site.name,
      url,
      logo: new URL(site.logo || "/icons/icon-512.png", origin).href,
    });
  } else {
    const parent = path.startsWith("/deals/")
      ? ["Deals", "/deals"]
      : path.startsWith("/stores/")
        ? ["Stores", "/stores"]
        : path.startsWith("/category/")
          ? ["Categories", "/categories"]
          : path.startsWith("/blog/")
            ? ["Blog", "/blog"]
            : null;
    const labels = [
      ["Home", "/"],
      ...(parent ? [parent] : []),
      [meta.title.replace(" | " + site.name, ""), path],
    ];
    entries.push({
      "@type": "BreadcrumbList",
      itemListElement: labels.map(([name, href], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: new URL(href, origin).href,
      })),
    });
  }
  if (product?.show_price && product.offer_price && product.price_verified_at) {
    entries.push({
      "@type": "Product",
      name: product.title,
      image: [new URL(product.image_url, origin).href],
      description: meta.description,
      offers: {
        "@type": "Offer",
        url: product.affiliate_url,
        price: product.offer_price,
        priceCurrency: "INR",
      },
    });
  }
  return { "@context": "https://schema.org", "@graph": entries };
}
export function routes(now: number) {
  return [
    "/",
    "/deals",
    "/stores",
    "/categories",
    "/saved",
    "/recent",
    ...getProducts(now).map((p) => "/deals/" + p.slug),
    ...platforms.map((p) => "/stores/" + p.slug),
    ...categories.map((p) => "/category/" + p.slug),
    ...pages.map((p) => "/pages/" + p.slug),
    ...(site.blog_enabled
      ? ["/blog", ...posts.map((p) => "/blog/" + p.slug)]
      : []),
  ];
}
export function render(path: string, now: number) {
  return {
    html: renderToString(
      <StaticRouter location={path}>
        <App initialTime={now} />
      </StaticRouter>,
    ),
    meta: metadata(path, now),
  };
}
