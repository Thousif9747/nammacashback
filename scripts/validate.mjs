import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const errors = [];
const allowedStatus = ["active", "draft", "archived"];
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hostname = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;
const iso =
  /^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)$/;
const check = (ok, ref, msg) => {
  if (!ok) errors.push(ref + " — " + msg);
};
function json(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    errors.push(file + " — " + e.message);
    return {};
  }
}
const collection = (folder) =>
  readdirSync("content/" + folder)
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const ref = "content/" + folder + "/" + file;
      return [ref, json(ref)];
    });
function secure(value) {
  try {
    const u = new URL(value);
    return /^https:\/\/[^\s\\]+$/.test(value) &&
      !u.username &&
      !u.password &&
      !u.port
      ? u
      : null;
  } catch {
    return null;
  }
}
function local(value) {
  return (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !value.includes("%") &&
    !value.split("/").includes("..")
  );
}
function image(value, ref) {
  check(
    secure(value) ||
      (local(value) && existsSync(resolve("public", "." + value))),
    ref,
    "Image must be an HTTPS URL or existing public asset",
  );
  check(
    /\.(?:avif|gif|jpe?g|png|svg|webp|ico)(?:[?#].*)?$/i.test(value || ""),
    ref,
    "Unsupported image file type",
  );
}
function text(value, ref, label) {
  check(
    typeof value === "string" && !!value.trim(),
    ref,
    label + " is required",
  );
  check(
    !/<\/?(?:script|iframe|object|embed|style)(?=[\s/>])|\]\(\s*(?:javascript|data):/i.test(
      value || "",
    ),
    ref,
    label + " contains unsafe markup",
  );
}
function dates(value, ref, label, needed = false) {
  if (value || needed)
    check(
      typeof value === "string" &&
        iso.test(value) &&
        Number.isFinite(Date.parse(value)),
      ref,
      label + " must be an ISO timestamp with timezone",
    );
}
function entities(entries, withId = false) {
  const ids = new Set(),
    slugs = new Set();
  for (const [ref, x] of entries) {
    text(x.title, ref, "Title");
    check(
      slug.test(x.slug || "") && !slugs.has(x.slug),
      ref,
      "Slug must be unique and lowercase",
    );
    slugs.add(x.slug);
    if (withId) {
      check(
        slug.test(x.id || "") && !ids.has(x.id),
        ref,
        "ID must be unique and lowercase",
      );
      ids.add(x.id);
    }
  }
  return ids;
}
const stores = collection("platforms"),
  categories = collection("categories"),
  products = collection("products"),
  banners = collection("banners"),
  pages = collection("pages"),
  posts = collection("blog");
const storeIds = entities(stores, true),
  categoryIds = entities(categories, true);
entities(products, true);
entities(banners);
entities(pages);
entities(posts);
for (const [ref, x] of [...stores, ...categories, ...banners]) {
  check(typeof x.enabled === "boolean", ref, "Enabled must be true or false");
  check(
    Number.isInteger(x.order) && x.order >= 0,
    ref,
    "Order must be a nonnegative integer",
  );
  if (x.logo || x.image) image(x.logo || x.image, ref);
}
for (const [ref, x] of stores) {
  text(x.description, ref, "Description");
  check(secure(x.website), ref, "Retailer site must use HTTPS");
  check(
    Array.isArray(x.domains) &&
      x.domains.length &&
      x.domains.every((d) => typeof d === "string" && hostname.test(d)),
    ref,
    "Enter approved lowercase hostnames without protocols or paths",
  );
}
for (const [ref, x] of categories) text(x.description, ref, "Description");
const used = new Set();
for (const [ref, x] of products) {
  text(x.description, ref, "Description");
  check(storeIds.has(x.platform_id), ref, "Unknown shopping platform");
  check(categoryIds.has(x.category_id), ref, "Unknown category");
  image(x.image_url, ref);
  check(
    !x.additional_images || Array.isArray(x.additional_images),
    ref,
    "Additional images must be a list",
  );
  if (Array.isArray(x.additional_images))
    for (const src of x.additional_images) image(src, ref);
  const affiliate = secure(x.affiliate_url),
    domains = stores.find(([, s]) => s.id === x.platform_id)?.[1].domains;
  check(
    affiliate &&
      Array.isArray(domains) &&
      domains.some(
        (d) => affiliate.hostname === d || affiliate.hostname.endsWith("." + d),
      ),
    ref,
    "Affiliate URL must use HTTPS and an approved retailer or affiliate hostname",
  );
  if (!x.demo && affiliate) {
    check(!used.has(affiliate.href), ref, "Duplicate affiliate URL");
    used.add(affiliate.href);
  }
  for (const name of ["original_price", "offer_price"])
    if (x[name] !== undefined && x[name] !== null && x[name] !== "")
      check(
        Number.isFinite(x[name]) && x[name] > 0,
        ref,
        name + " must be positive",
      );
  check(
    !x.show_price || x.offer_price > 0,
    ref,
    "Displaying prices requires an offer price",
  );
  check(
    !(x.original_price && x.offer_price) || x.offer_price <= x.original_price,
    ref,
    "Offer price must not exceed the original price",
  );
  dates(x.published_at, ref, "Publication time", true);
  dates(x.updated_at, ref, "Updated time", true);
  dates(x.expires_at, ref, "Expiry time");
  dates(
    x.price_verified_at,
    ref,
    "Price verified at",
    !!x.show_price && !x.demo,
  );
  check(
    !x.expires_at || Date.parse(x.expires_at) > Date.parse(x.published_at),
    ref,
    "Expiry must occur after publication",
  );
  check(
    allowedStatus.includes(x.status),
    ref,
    "Status must be active, draft or archived",
  );
}
for (const [ref, x] of banners) {
  image(x.image, ref);
  if (x.mobile_image) image(x.mobile_image, ref);
  if (x.href)
    check(
      local(x.href) || secure(x.href),
      ref,
      "Banner link must be an internal path or HTTPS URL",
    );
  check(
    ["hero", "promo", "store", "category"].includes(x.placement),
    ref,
    "Invalid banner placement",
  );
  if (x.placement === "store")
    check(
      storeIds.has(x.platform_id),
      ref,
      "Store banner requires a valid store ID",
    );
  if (x.placement === "category")
    check(
      categoryIds.has(x.category_id),
      ref,
      "Category banner requires a valid category ID",
    );
  dates(x.starts_at, ref, "Start time");
  dates(x.ends_at, ref, "End time");
  check(
    !x.starts_at ||
      !x.ends_at ||
      Date.parse(x.starts_at) < Date.parse(x.ends_at),
    ref,
    "Banner must end after it starts",
  );
}
for (const [ref, x] of [...pages, ...posts]) {
  text(x.body, ref, "Body");
  if (x.image) image(x.image, ref);
}
for (const [ref, x] of posts) {
  check(["draft", "published"].includes(x.status), ref, "Invalid blog status");
  dates(x.published_at, ref, "Publication time", x.status === "published");
}
const settings = "content/settings/site.json",
  site = json(settings);
for (const key of [
  "name",
  "tagline",
  "description",
  "hero_title",
  "hero_description",
  "disclosure",
])
  text(site[key], settings, key);
for (const key of ["whatsapp", "telegram", "instagram", "facebook"])
  if (site[key]) check(secure(site[key]), settings, key + " must use HTTPS");
if (site.email)
  check(
    /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(site.email),
    settings,
    "Invalid contact email",
  );
for (const key of ["logo", "favicon", "social_image"])
  if (site[key]) image(site[key], settings);
const sectionNames = [
  "benefits",
  "stores",
  "trending",
  "categories",
  "latest",
  "promotions",
  "collections",
  "how",
  "community",
  "faq",
];
if (site.home_sections)
  check(
    Array.isArray(site.home_sections) &&
      site.home_sections.every((name) => sectionNames.includes(name)) &&
      new Set(site.home_sections).size === site.home_sections.length,
    settings,
    "Homepage sections must use known values without duplicates",
  );
const faq = json("content/settings/faq.json");
check(Array.isArray(faq.items), "FAQ", "Questions must be a list");
if (Array.isArray(faq.items))
  for (const item of faq.items) {
    text(item.question, "FAQ", "Question");
    text(item.answer, "FAQ", "Answer");
  }
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else
  console.log(
    "Validated " +
      products.length +
      " products, " +
      stores.length +
      " stores, " +
      categories.length +
      " categories and supporting content.",
  );
