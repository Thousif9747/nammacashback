export interface Platform {
  id: string;
  slug: string;
  title: string;
  description: string;
  website: string;
  domains: string[];
  logo?: string;
  button_label?: string;
  homepage?: boolean;
  seo_title?: string;
  seo_description?: string;
  enabled: boolean;
  order: number;
}
export interface Category {
  id: string;
  slug: string;
  title: string;
  description: string;
  image?: string;
  icon?: string;
  homepage?: boolean;
  seo_title?: string;
  seo_description?: string;
  enabled: boolean;
  order: number;
}
export interface Product {
  id: string;
  slug: string;
  title: string;
  platform_id: string;
  category_id: string;
  brand?: string;
  image_url: string;
  additional_images?: string[];
  original_price?: number;
  offer_price?: number;
  show_price?: boolean;
  price_verified_at?: string;
  description: string;
  highlights?: string[];
  affiliate_url: string;
  keywords?: string[];
  is_featured?: boolean;
  is_trending?: boolean;
  status: "active" | "draft" | "archived";
  expires_at?: string;
  published_at: string;
  updated_at?: string;
  seo_title?: string;
  seo_description?: string;
  demo?: boolean;
}
export interface ContentPage {
  slug: string;
  title: string;
  body: string;
  status?: string;
  published_at?: string;
  image?: string;
  seo_description?: string;
}
export interface Banner {
  slug: string;
  title: string;
  description?: string;
  image: string;
  mobile_image?: string;
  href?: string;
  button?: string;
  placement: string;
  platform_id?: string;
  category_id?: string;
  starts_at?: string;
  ends_at?: string;
  enabled: boolean;
  order: number;
}
export interface Settings {
  name: string;
  tagline: string;
  description: string;
  announcement?: string;
  logo?: string;
  favicon?: string;
  email?: string;
  phone?: string;
  address?: string;
  facebook?: string;
  footer_text?: string;
  seo_title?: string;
  seo_description?: string;
  social_image?: string;
  home_sections?: string[];
  whatsapp?: string;
  telegram?: string;
  instagram?: string;
  blog_enabled: boolean;
  show_demo: boolean;
  disclosure: string;
  hero_title: string;
  hero_description: string;
}
export const site = Object.values(
  import.meta.glob<Settings>("../content/settings/site.json", {
    eager: true,
    import: "default",
  }),
)[0];
export const faqs = Object.values(
  import.meta.glob<{ items: { question: string; answer: string }[] }>(
    "../content/settings/faq.json",
    { eager: true, import: "default" },
  ),
)[0].items;
export const platforms = Object.values(
  import.meta.glob<Platform>("../content/platforms/*.json", {
    eager: true,
    import: "default",
  }),
)
  .filter((x) => x.enabled)
  .sort((a, b) => a.order - b.order);
export const categories = Object.values(
  import.meta.glob<Category>("../content/categories/*.json", {
    eager: true,
    import: "default",
  }),
)
  .filter((x) => x.enabled)
  .sort((a, b) => a.order - b.order);
const all = Object.values(
  import.meta.glob<Product>("../content/products/*.json", {
    eager: true,
    import: "default",
  }),
);
export const pages = Object.values(
  import.meta.glob<ContentPage>("../content/pages/*.json", {
    eager: true,
    import: "default",
  }),
);
export const posts = Object.values(
  import.meta.glob<ContentPage>("../content/blog/*.json", {
    eager: true,
    import: "default",
  }),
)
  .filter(
    (x) =>
      x.status === "published" &&
      (!x.published_at || Date.parse(x.published_at) <= Date.now()),
  )
  .sort(
    (a, b) =>
      Date.parse(b.published_at || "") - Date.parse(a.published_at || ""),
  );
export const banners = Object.values(
  import.meta.glob<Banner>("../content/banners/*.json", {
    eager: true,
    import: "default",
  }),
)
  .filter((x) => x.enabled)
  .sort((a, b) => a.order - b.order);
const showDemo =
  import.meta.env.VITE_SHOW_DEMO === undefined
    ? site.show_demo
    : import.meta.env.VITE_SHOW_DEMO === "true";
export const getProducts = (now = Date.now()) =>
  all
    .filter(
      (p) =>
        p.status === "active" &&
        (!p.demo || showDemo) &&
        Date.parse(p.published_at) <= now &&
        (!p.expires_at || Date.parse(p.expires_at) > now) &&
        platforms.some((s) => s.id === p.platform_id) &&
        categories.some((c) => c.id === p.category_id),
    )
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));
export const getExpiredProduct = (slug: string | undefined, now: number) =>
  all.find(
    (p) =>
      p.slug === slug &&
      p.status === "active" &&
      (!p.demo || showDemo) &&
      Date.parse(p.published_at) <= now &&
      p.expires_at &&
      Date.parse(p.expires_at) <= now,
  );
export const getBanners = (placement: string, now = Date.now()) =>
  banners.filter(
    (b) =>
      b.placement === placement &&
      (!b.starts_at || Date.parse(b.starts_at) <= now) &&
      (!b.ends_at || Date.parse(b.ends_at) > now),
  );
export const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount);
export const discount = (p: Product) =>
  p.show_price &&
  p.original_price &&
  p.offer_price &&
  p.original_price > p.offer_price
    ? Math.floor((100 * (p.original_price - p.offer_price)) / p.original_price)
    : 0;
export const match = (p: Product, q: string) =>
  q
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((term) =>
      [
        p.title,
        p.brand,
        p.description,
        ...(p.keywords || []),
        platforms.find((s) => s.id === p.platform_id)?.title,
        categories.find((c) => c.id === p.category_id)?.title,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
