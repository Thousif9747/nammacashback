import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Search,
  ShoppingBag,
  Share2,
  Smartphone,
  Headphones,
  Shirt,
  CookingPot,
  Refrigerator,
  Sparkles,
  Dumbbell,
  BookOpen,
  Baby,
  Footprints,
  Laptop,
  Apple,
  Watch,
  Grid2X2,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  site,
  platforms,
  categories,
  discount,
  money,
  match,
  type Product,
  type Platform,
  type Category,
} from "./data";
import { event } from "./analytics";

export function useLocalList(key: string) {
  const [items, set] = useState<string[]>([]);
  useEffect(() => {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(data)) set(data.filter((x) => typeof x === "string"));
    } catch {}
  }, [key]);
  const update = (make: (old: string[]) => string[]) =>
    set((old) => {
      const next = make(old);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
      return next;
    });
  return [items, update] as const;
}
export function Logo() {
  return (
    <Link to="/" className="logo" aria-label={site.name + " home"}>
      <img src={site.logo || "/icons/bag.svg"} alt="" />
      <span>
        <strong>
          Namma<span>Cashback</span>
        </strong>
        <small>{site.tagline}</small>
      </span>
    </Link>
  );
}
export function StoreMark({ store }: { store: Platform }) {
  return store.logo ? (
    <img
      className="store-logo"
      src={store.logo}
      alt={store.title}
      loading="lazy"
    />
  ) : (
    <b className={"store-mark " + store.slug}>{store.title}</b>
  );
}
const icons = {
  Smartphone,
  Headphones,
  Shirt,
  CookingPot,
  Refrigerator,
  Sparkles,
  Dumbbell,
  BookOpen,
  Baby,
  Footprints,
  Laptop,
  Apple,
  Watch,
  Grid2X2,
};
export function CategoryMark({ category }: { category: Category }) {
  const Icon = icons[category.icon as keyof typeof icons] || Grid2X2;
  return category.image ? (
    <img src={category.image} alt="" loading="lazy" />
  ) : (
    <Icon size={29} strokeWidth={1.7} />
  );
}
export function SearchBox({
  products,
  initial = "",
  suggest = true,
}: {
  products: Product[];
  initial?: string;
  suggest?: boolean;
}) {
  const [query, setQuery] = useState(initial);
  const [open, setOpen] = useState(false);
  const [recent, update] = useLocalList("nc-searches");
  const navigate = useNavigate();
  const q = query.trim();
  function submit(e: FormEvent) {
    e.preventDefault();
    if (q) {
      update((old) => [q, ...old.filter((x) => x !== q)].slice(0, 6));
      event("search", { search_term: q });
    }
    setOpen(false);
    navigate(q ? "/deals?q=" + encodeURIComponent(q) : "/deals");
  }
  const suggestions = q ? products.filter((p) => match(p, q)).slice(0, 5) : [];
  const storeMatches = q
    ? platforms
        .filter((p) => p.title.toLowerCase().includes(q.toLowerCase()))
        .slice(0, 3)
    : [];
  const categoryMatches = q
    ? categories
        .filter((p) => p.title.toLowerCase().includes(q.toLowerCase()))
        .slice(0, 3)
    : [];
  return (
    <div
      className="search-wrap"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <form className="search" onSubmit={submit} role="search">
        <Search size={19} />
        <input
          type="search"
          aria-label="Search deals"
          placeholder="Search for products, brands or stores..."
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
        />
        <button aria-label="Submit search">
          <Search size={20} />
        </button>
      </form>
      {suggest && open && (q || recent.length > 0) && (
        <div className="suggestions">
          <small>{q ? "Suggestions" : "Recent searches"}</small>
          {suggestions.map((p) => (
            <Link
              key={p.id}
              onClick={() => setOpen(false)}
              to={"/deals/" + p.slug}
            >
              {p.title}
            </Link>
          ))}
          {storeMatches.map((p) => (
            <Link
              key={p.id}
              onClick={() => setOpen(false)}
              to={"/stores/" + p.slug}
            >
              {p.title} · Store
            </Link>
          ))}
          {categoryMatches.map((p) => (
            <Link
              key={p.id}
              onClick={() => setOpen(false)}
              to={"/category/" + p.slug}
            >
              {p.title} · Category
            </Link>
          ))}
          {!q &&
            recent.map((s) => (
              <Link
                key={s}
                onClick={() => setOpen(false)}
                to={"/deals?q=" + encodeURIComponent(s)}
              >
                {s}
              </Link>
            ))}
          {q && (
            <Link
              onClick={() => setOpen(false)}
              to={"/deals?q=" + encodeURIComponent(q)}
            >
              See results for “{q}” <ArrowRight size={15} />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
export function Shop({ p }: { p: Product }) {
  const s = platforms.find((s) => s.id === p.platform_id);
  return (
    <a
      className="button shop"
      href={p.affiliate_url}
      target="_blank"
      rel="sponsored noopener noreferrer"
      onClick={() =>
        event("affiliate_click", {
          product_id: p.id,
          product_title: p.title,
          platform: p.platform_id,
          category: p.category_id,
          source_page: window.location.pathname,
        })
      }
    >
      {p.demo
        ? "Browse " + s?.title
        : p.show_price && p.offer_price
          ? "Shop on " + s?.title
          : "Check Latest Price"}{" "}
      <ArrowUpRight size={16} />
    </a>
  );
}
export function Save({
  p,
  saved,
  toggle,
}: {
  p: Product;
  saved: boolean;
  toggle: (p: Product) => void;
}) {
  return (
    <button
      className={"icon save " + (saved ? "saved" : "")}
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved deals" : "Save deal"}
      onClick={() => toggle(p)}
    >
      <Heart size={18} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
export function Price({ p }: { p: Product }) {
  return p.show_price && p.offer_price ? (
    <div className="price">
      <strong>{money(p.offer_price)}</strong>
      {p.original_price && p.original_price > p.offer_price && (
        <del>{money(p.original_price)}</del>
      )}
      {p.demo && <small>Sample price</small>}
    </div>
  ) : null;
}
export type CardActions = { saved: string[]; toggle: (p: Product) => void };
export function Cards({
  products,
  saved,
  toggle,
}: { products: Product[] } & CardActions) {
  return (
    <div className="products">
      {products.map((p, i) => {
        const s = platforms.find((x) => x.id === p.platform_id);
        const off = discount(p);
        return (
          <motion.article
            layout="position"
            transition={{ duration: 0.19, delay: Math.min(i, 6) * 0.025 }}
            className="product"
            key={p.id}
          >
            <div className="product-top">
              {s && <StoreMark store={s} />}
              <Save p={p} saved={saved.includes(p.id)} toggle={toggle} />
            </div>
            <Link className="product-image" to={"/deals/" + p.slug}>
              <img
                src={p.image_url}
                alt={p.title}
                width="320"
                height="200"
                loading="lazy"
              />
            </Link>
            <div className="product-body">
              <div className="tags">
                {off > 0 && <span className="discount">{off}% OFF</span>}
                {p.demo && <span className="demo">Demo</span>}
              </div>
              <Link className="product-title" to={"/deals/" + p.slug}>
                {p.title}
              </Link>
              <Price p={p} />
              <Shop p={p} />
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
export function Share({ p }: { p: Product }) {
  const [result, setResult] = useState("");
  const [expanded, setExpanded] = useState(false);
  const url =
    typeof window === "undefined"
      ? ""
      : window.location.origin + "/deals/" + p.slug;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setResult("Link copied");
      event("share", { method: "copy", content_id: p.id });
    } catch {
      setResult("Copy the link from your address bar.");
    }
  }
  async function native() {
    try {
      await navigator.share({ title: p.title, url });
      event("share", { method: "native", content_id: p.id });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setResult("Choose a sharing option below.");
    }
  }
  return (
    <div className="share">
      <button
        className="button secondary"
        aria-expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
      >
        <Share2 size={17} /> Share
      </button>
      {expanded && (
        <div className="share-links">
          {typeof navigator.share === "function" && (
            <button onClick={native}>Share to device</button>
          )}
          <button onClick={copy}>Copy link</button>
          <a
            rel="noopener noreferrer"
            target="_blank"
            href={
              "https://wa.me/?text=" + encodeURIComponent(p.title + " " + url)
            }
            onClick={() =>
              event("share", { method: "whatsapp", content_id: p.id })
            }
          >
            WhatsApp
          </a>
          <a
            rel="noopener noreferrer"
            target="_blank"
            href={
              "https://t.me/share/url?url=" +
              encodeURIComponent(url) +
              "&text=" +
              encodeURIComponent(p.title)
            }
            onClick={() =>
              event("share", { method: "telegram", content_id: p.id })
            }
          >
            Telegram
          </a>
        </div>
      )}
      <small role="status">{result}</small>
    </div>
  );
}
export function Empty({
  title = "No deals found",
  text = "Try a different search or clear your filters.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <div className="empty">
      <ShoppingBag size={33} />
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="button" to="/deals">
        Browse deals <ArrowRight size={16} />
      </Link>
    </div>
  );
}
