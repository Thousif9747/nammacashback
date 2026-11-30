import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import {
  routes,
  render,
  siteUrl,
  favicon,
  verification,
  structuredData,
} from "../.ssr/ssr.js";

const shell = readFileSync("dist/index.html", "utf8");
const configured = siteUrl || process.env.URL;
const canonical = configured ? new URL(configured).origin : "";
if (canonical && !canonical.startsWith("https://"))
  throw new Error("Set the production site URL to HTTPS");
const escape = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
const now = Date.now(),
  paths = routes(now);
const indexable = [];
function write(path, target, missing = false) {
  const { html, meta } = render(path, now);
  const url = canonical && new URL(path, canonical).href;
  const image = canonical ? new URL(meta.image, canonical).href : meta.image;
  const noindex = missing || meta.noindex;
  const description = meta.description.replace(/[\r\n]+/g, " ").slice(0, 200);
  if (!noindex && url) indexable.push(url);
  const tags = [
    '<link rel="icon" href="' + escape(favicon) + '">',
    '<link rel="apple-touch-icon" href="/icons/icon-192.png">',
    '<meta name="description" content="' + escape(description) + '">',
    '<meta name="robots" content="' +
      (noindex ? "noindex,follow" : "index,follow") +
      '">',
    ...(path === "/" && verification
      ? [
          '<meta name="google-site-verification" content="' +
            escape(verification) +
            '">',
        ]
      : []),
    ...(!noindex && canonical
      ? [
          '<script type="application/ld+json">' +
            JSON.stringify(structuredData(path, canonical, now)).replace(
              /</g,
              "\\u003c",
            ) +
            "</script>",
        ]
      : []),
    ...(url
      ? [
          '<link rel="canonical" href="' + escape(url) + '">',
          '<meta property="og:url" content="' + escape(url) + '">',
        ]
      : []),
    ...Object.entries({
      "og:title": meta.title,
      "og:description": description,
      "og:image": image,
      "og:type": path.startsWith("/blog/") ? "article" : "website",
      "twitter:card": "summary_large_image",
      "twitter:title": meta.title,
      "twitter:description": description,
      "twitter:image": image,
    }).map(
      ([k, v]) =>
        "<meta " +
        (k.startsWith("og:") ? "property" : "name") +
        '="' +
        k +
        '" content="' +
        escape(v) +
        '">',
    ),
  ].join("");
  const document = shell
    .replace(
      /<title>.*?<\/title>/,
      () => "<title>" + escape(meta.title) + "</title>",
    )
    .replace("<!--seo-->", () => tags);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(
    target,
    document.replace(
      '<div id="root"></div>',
      () =>
        '<div id="root" data-render-time="' +
        now +
        '" data-render-path="' +
        escape(path) +
        '">' +
        html +
        "</div>",
    ),
  );
}
for (const path of paths) write(path, join("dist", path, "index.html"));
write("/unavailable", join("dist", "404.html"), true);
writeFileSync(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    indexable
      .map((url) => "<url><loc>" + escape(url) + "</loc></url>")
      .join("") +
    "</urlset>",
);
writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nDisallow: /admin/\n" +
    (canonical ? "Sitemap: " + canonical + "/sitemap.xml\n" : ""),
);
console.log(
  "Prerendered " +
    paths.length +
    " routes." +
    (canonical
      ? ""
      : " Set VITE_SITE_URL to emit absolute sitemap and social URLs."),
);
