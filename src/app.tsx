import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Crown,
  Flame,
  Grid2X2,
  Heart,
  Home,
  Menu,
  Percent,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Store,
  Tag,
  X,
  Zap,
} from "lucide-react";
import Markdown from "react-markdown";
import {
  categories,
  discount,
  getBanners,
  getExpiredProduct,
  getProducts,
  match,
  pages,
  platforms,
  posts,
  site,
  faqs,
  type Banner,
  type Product,
} from "./data";
import {
  Cards,
  CategoryMark,
  Empty,
  Logo,
  Price,
  Save,
  SearchBox,
  Share,
  Shop,
  StoreMark,
  useLocalList,
  type CardActions,
} from "./ui";
import { event } from "./analytics";

const nav = [
  { to: "/", name: "Home", icon: Home },
  { to: "/deals", name: "Deals", icon: Tag },
  { to: "/stores", name: "Stores", icon: Store },
  { to: "/categories", name: "Categories", icon: Grid2X2 },
];
function Header({ products, count }: { products: Product[]; count: number }) {
  const [menu, setMenu] = useState(false),
    [search, setSearch] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [location]);
  const links = [
    ...nav,
    ...(site.blog_enabled
      ? [{ to: "/blog", name: "Blog", icon: BookOpen }]
      : []),
  ];
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header>
        {site.announcement && (
          <div className="announcement">{site.announcement}</div>
        )}
        <div className="nav wrap">
          <button
            className="icon menu"
            aria-label="Toggle menu"
            aria-expanded={menu}
            onClick={() => {
              setMenu((x) => !x);
              setSearch(false);
            }}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <Logo />
          <nav
            className={menu ? "main-nav open" : "main-nav"}
            aria-label="Main navigation"
          >
            {links.map((i) => (
              <NavLink key={i.to} end={i.to === "/"} to={i.to}>
                {i.name}
              </NavLink>
            ))}
          </nav>
          <div className="nav-actions">
            <button
              className="icon top-search"
              aria-label="Toggle search"
              aria-expanded={search}
              onClick={() => {
                setSearch((x) => !x);
                setMenu(false);
              }}
            >
              {search ? <X size={20} /> : <Search size={20} />}
            </button>
            <NavLink to="/saved" aria-label="Saved deals" className="saved-nav">
              <Heart size={18} /> <span>Saved</span>
              {count > 0 && <small>{count}</small>}
            </NavLink>
          </div>
        </div>
        {search && (
          <div className="header-search wrap">
            <SearchBox products={products} />
          </div>
        )}
      </header>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {[...nav, { to: "/saved", name: "Saved", icon: Heart }].map(
          ({ to, name, icon: Icon }) => (
            <NavLink key={to} end={to === "/"} to={to}>
              <Icon size={19} />
              {name}
            </NavLink>
          ),
        )}
      </nav>
    </>
  );
}
function Section({
  title,
  to,
  label = "View all",
  children,
}: {
  title: React.ReactNode;
  to?: string;
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="section">
      <div className="section-head">
        <h2>{title}</h2>
        {to && (
          <Link to={to}>
            {label} <ArrowRight size={17} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
function Stores({ home = false }: { home?: boolean }) {
  return (
    <div className="store-grid">
      {platforms
        .filter((s) => !home || s.homepage !== false)
        .slice(0, home ? 6 : platforms.length)
        .map((s) => (
          <Link className="store-card" key={s.id} to={"/stores/" + s.slug}>
            <StoreMark store={s} />
            <span>
              {s.button_label || "Shop Deals"} <ChevronRight size={14} />
            </span>
          </Link>
        ))}
    </div>
  );
}
function Categories({ home = false }: { home?: boolean }) {
  return (
    <div className="category-grid">
      {categories
        .filter((c) => !home || c.homepage !== false)
        .slice(0, home ? 6 : categories.length)
        .map((c) => (
          <Link className="category-card" key={c.id} to={"/category/" + c.slug}>
            <span>
              <CategoryMark category={c} />
            </span>
            <b>{c.title}</b>
          </Link>
        ))}
    </div>
  );
}
function BannerLink({ banner: b }: { banner: Banner }) {
  if (!b.href) return null;
  return b.href.startsWith("/") ? (
    <Link className="button" to={b.href}>
      {b.button || "Explore deals"} <ArrowRight size={17} />
    </Link>
  ) : (
    <a className="button" href={b.href} rel="noopener noreferrer">
      {b.button || "View offer"} <ArrowUpRight size={17} />
    </a>
  );
}
function Hero({
  products,
  banners,
}: {
  products: Product[];
  banners: Banner[];
}) {
  const [index, setIndex] = useState(0);
  const b = banners[index % banners.length];
  return (
    <section className="hero">
      <picture>
        {b?.mobile_image && (
          <source media="(max-width: 650px)" srcSet={b.mobile_image} />
        )}
        <img
          src={b?.image || "/images/hero.webp"}
          alt=""
          fetchPriority="high"
        />
      </picture>
      <div className="hero-shade" />
      <div className="hero-content">
        <div className="hero-pill">
          <Zap size={15} fill="currentColor" /> Shop • Save • Discover Deals
        </div>
        <h1>{b?.title || site.hero_title}</h1>
        <p>{b?.description || site.hero_description}</p>
        <SearchBox products={products} />
        <div className="hero-bottom">
          {b?.href ? (
            <BannerLink banner={b} />
          ) : (
            <Link className="hero-link" to="/deals">
              Explore deals <ArrowRight size={17} />
            </Link>
          )}
          {banners.length > 1 &&
            banners.map((slide, i) => (
              <button
                key={slide.slug}
                title={slide.title}
                aria-label={"Show banner " + (i + 1)}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                className="dot"
              />
            ))}
        </div>
      </div>
      {!b && (
        <div className="floating-stores" aria-hidden="true">
          {platforms.slice(0, 3).map((s) => (
            <span key={s.id}>
              <StoreMark store={s} />
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
function Promotions({ banners }: { banners: Banner[] }) {
  return (
    <>
      {banners.map((b) => (
        <section className="promo" key={b.slug}>
          <picture>
            {b.mobile_image && (
              <source media="(max-width:650px)" srcSet={b.mobile_image} />
            )}
            <img loading="lazy" src={b.image} alt="" />
          </picture>
          <div>
            <h2>{b.title}</h2>
            <p>{b.description}</p>
            <BannerLink banner={b} />
          </div>
        </section>
      ))}
    </>
  );
}
function HomePage({
  products,
  actions,
  now,
}: {
  products: Product[];
  actions: CardActions;
  now: number;
}) {
  const [chip, setChip] = useState("");
  const groups = [
    {
      title: "Featured Deals",
      items: products.filter((p) => p.is_featured),
      to: "/deals?featured=1",
    },
    ...platforms.slice(0, 2).map((s) => ({
      title: s.title + " Deals",
      items: products.filter((p) => p.platform_id === s.id),
      to: "/stores/" + s.slug,
    })),
    ...categories
      .filter((c) => ["fashion", "electronics", "home-kitchen"].includes(c.id))
      .map((c) => ({
        title: c.title + " Deals",
        items: products.filter((p) => p.category_id === c.id),
        to: "/category/" + c.slug,
      })),
  ];
  const trending = products.filter(
    (p) => p.is_trending && (!chip || p.category_id === chip),
  );
  const sections: Record<string, React.ReactNode> = {
    benefits: (
      <>
        <div className="benefits">
          {[
            [Crown, "Curated Deals", "Handpicked for you"],
            [Percent, "Big Savings", "Discover offers"],
            [ShieldCheck, "Trusted Stores", "Shop on familiar platforms"],
            [Zap, "Easy Shopping", "Visit retailers directly"],
          ].map(([Icon, title, detail]) => {
            const Symbol = Icon as typeof Crown;
            return (
              <div key={String(title)}>
                <span>
                  <Symbol size={23} />
                </span>
                <div>
                  <b>{String(title)}</b>
                  <small>{String(detail)}</small>
                </div>
              </div>
            );
          })}
        </div>
      </>
    ),
    stores: (
      <>
        <Section
          title="Top Shopping Stores"
          to="/stores"
          label="View all stores"
        >
          <Stores home />
        </Section>
      </>
    ),
    trending: (
      <>
        <Section
          title={
            <>
              Trending Deals Today <Flame size={23} className="flame" />
            </>
          }
          to="/deals?trending=1"
          label="View all deals"
        >
          <div className="chips">
            <button
              className={!chip ? "active" : ""}
              onClick={() => setChip("")}
            >
              All Deals
            </button>
            {categories.slice(0, 6).map((c) => (
              <button
                className={chip === c.id ? "active" : ""}
                key={c.id}
                onClick={() => setChip(c.id)}
              >
                {c.title}
              </button>
            ))}
            <Link to="/categories">
              More <ChevronDown size={15} />
            </Link>
          </div>
          {trending.length ? (
            <Cards products={trending.slice(0, 4)} {...actions} />
          ) : (
            <Empty
              title="No trending deals in this category"
              text="Browse all deals for more offers."
            />
          )}
        </Section>
      </>
    ),
    categories: (
      <>
        <Section
          title="Shop by Category"
          to="/categories"
          label="View all categories"
        >
          <Categories home />
        </Section>
      </>
    ),
    latest: (
      <>
        {products.length > 0 && (
          <Section
            title="Today's Latest Deals"
            to="/deals"
            label="View all deals"
          >
            <Cards products={products.slice(0, 4)} {...actions} />
          </Section>
        )}
      </>
    ),
    promotions: <Promotions banners={getBanners("promo", now)} />,
    collections: (
      <>
        {groups
          .filter((g) => g.items.length)
          .map((g) => (
            <Section key={g.title} title={g.title} to={g.to}>
              <Cards products={g.items.slice(0, 4)} {...actions} />
            </Section>
          ))}
      </>
    ),
    how: (
      <>
        <section className="how">
          <div>
            <ShoppingBag size={28} />
            <h2>How It Works</h2>
            <p>
              Discover handpicked offers and shop directly from your favourite
              stores.
            </p>
          </div>
          <ol>
            <li>
              <Search />
              <b>Discover</b>
              <small>Find deals and products</small>
            </li>
            <li>
              <ArrowUpRight />
              <b>Click</b>
              <small>Visit the retailer</small>
            </li>
            <li>
              <ShoppingBag />
              <b>Shop & Save</b>
              <small>Complete your purchase</small>
            </li>
          </ol>
        </section>
      </>
    ),
    community: (
      <>
        {(site.whatsapp || site.telegram || site.instagram) && (
          <section className="community">
            <h2>Never Miss a Great Deal</h2>
            <p>Follow our community for the latest shopping offers.</p>
            {[
              [site.whatsapp, "Join WhatsApp"],
              [site.telegram, "Join Telegram"],
              [site.instagram, "Follow on Instagram"],
            ].map(
              ([href, label]) =>
                href && (
                  <a
                    key={label}
                    className="button"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {label} <ArrowUpRight size={16} />
                  </a>
                ),
            )}
          </section>
        )}
      </>
    ),
    faq: (
      <>
        <Section title="Frequently Asked Questions">
          <div className="faq">
            {faqs.map((f) => (
              <details key={f.question}>
                <summary>
                  {f.question}
                  <ChevronDown size={18} />
                </summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </Section>
      </>
    ),
  };
  const order = site.home_sections || Object.keys(sections);
  return (
    <div className="wrap home">
      <Hero products={products} banners={getBanners("hero", now)} />
      {order.map((key) => (
        <div className={"home-section home-section-" + key} key={key}>
          {sections[key]}
        </div>
      ))}
    </div>
  );
}
function Intro({
  title,
  description,
  crumb,
}: {
  title: string;
  description?: string;
  crumb?: string;
}) {
  return (
    <div className="intro">
      <div className="crumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        {crumb || title}
      </div>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}
function Deals({
  products,
  actions,
  scope,
}: {
  products: Product[];
  actions: CardActions;
  scope?: {
    title: string;
    description: string;
    store?: string;
    category?: string;
    visual?: React.ReactNode;
    banners?: Banner[];
  };
}) {
  const [params, setParams] = useSearchParams();
  const [count, setCount] = useState(12);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => setCount(12), [params, scope?.store, scope?.category]);
  const q = params.get("q") || "",
    store = scope?.store || params.get("store") || "",
    cat = scope?.category || params.get("category") || "",
    sort = params.get("sort") || "latest",
    min = Number(params.get("min")) || 0,
    max = Number(params.get("max")) || Infinity,
    minDiscount = Number(params.get("off")) || 0;
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };
  const filtered = products.filter(
    (p) =>
      (!q || match(p, q)) &&
      (!store || p.platform_id === store) &&
      (!cat || p.category_id === cat) &&
      (!params.has("trending") || p.is_trending) &&
      (!params.has("featured") || p.is_featured) &&
      (!minDiscount || discount(p) >= minDiscount) &&
      (!(min || max !== Infinity) ||
        (p.show_price &&
          p.offer_price &&
          p.offer_price >= min &&
          p.offer_price <= max)),
  );
  filtered.sort((a, b) =>
    sort === "featured"
      ? Number(!!b.is_featured) - Number(!!a.is_featured)
      : sort === "trending"
        ? Number(!!b.is_trending) - Number(!!a.is_trending)
        : sort === "discount"
          ? discount(b) - discount(a)
          : sort === "low"
            ? ((a.show_price && a.offer_price) || Infinity) -
              ((b.show_price && b.offer_price) || Infinity)
            : sort === "high"
              ? ((b.show_price && b.offer_price) || 0) -
                ((a.show_price && a.offer_price) || 0)
              : 0,
  );
  return (
    <div className="wrap inner">
      <Intro
        title={
          scope?.title ||
          (q
            ? "Search results for “" + q + "”"
            : params.has("trending")
              ? "Trending Deals"
              : params.has("featured")
                ? "Featured Deals"
                : "Explore All Deals")
        }
        description={
          scope?.description ||
          "Find offers from your favourite shopping platforms."
        }
      />
      {scope?.banners && <Promotions banners={scope.banners} />}
      {scope?.visual && <div className="listing-visual">{scope.visual}</div>}
      <SearchBox key={q} products={products} initial={q} />
      <button
        className="button secondary filter-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((x) => !x)}
      >
        <SlidersHorizontal size={17} /> Filters
      </button>
      <div className="listing-layout">
        <aside
          className={"filters " + (expanded ? "expanded" : "")}
          aria-label="Deal filters"
        >
          {!scope?.store && (
            <label>
              Store
              <select
                value={store}
                onChange={(e) => update("store", e.target.value)}
              >
                <option value="">All stores</option>
                {platforms.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!scope?.category && (
            <label>
              Category
              <select
                value={cat}
                onChange={(e) => update("category", e.target.value)}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Min price
            <input
              type="number"
              min="0"
              placeholder="₹0"
              value={params.get("min") || ""}
              onChange={(e) => update("min", e.target.value)}
            />
          </label>
          <label>
            Max price
            <input
              type="number"
              min="0"
              placeholder="Any"
              value={params.get("max") || ""}
              onChange={(e) => update("max", e.target.value)}
            />
          </label>
          <label>
            Minimum discount
            <select
              value={params.get("off") || ""}
              onChange={(e) => update("off", e.target.value)}
            >
              <option value="">Any discount</option>
              {[10, 25, 50, 75].map((n) => (
                <option key={n} value={n}>
                  {n}% or more
                </option>
              ))}
            </select>
          </label>
          <label>
            Sort by
            <select
              value={sort}
              onChange={(e) => update("sort", e.target.value)}
            >
              <option value="latest">Newest</option>
              <option value="featured">Featured</option>
              <option value="trending">Trending</option>
              <option value="discount">Biggest discount</option>
              <option value="low">Price low to high</option>
              <option value="high">Price high to low</option>
            </select>
          </label>
          {params.size > 0 && (
            <button className="clear" onClick={() => setParams({})}>
              Clear filters
            </button>
          )}
        </aside>
        <div className="listing-results">
          <p className="result-count" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "deal" : "deals"}
          </p>
          {filtered.length ? (
            <Cards products={filtered.slice(0, count)} {...actions} />
          ) : (
            <Empty />
          )}
          {count < filtered.length && (
            <div className="load">
              <button
                className="button"
                onClick={() => setCount((x) => x + 12)}
              >
                Load more deals
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
function Listing({
  type,
  products,
  actions,
}: {
  type: "stores" | "categories";
  products: Product[];
  actions: CardActions;
}) {
  const { slug } = useParams();
  const entity = (type === "stores" ? platforms : categories).find(
    (x) => x.slug === slug,
  );
  if (slug)
    return entity ? (
      <Deals
        products={products}
        actions={actions}
        scope={{
          title: entity.title + " Deals",
          description: entity.description,
          banners: getBanners(type === "stores" ? "store" : "category").filter(
            (b) =>
              type === "stores"
                ? b.platform_id === entity.id
                : b.category_id === entity.id,
          ),
          ...(type === "stores"
            ? {
                store: entity.id,
                visual: (
                  <StoreMark store={entity as (typeof platforms)[number]} />
                ),
              }
            : {
                category: entity.id,
                visual: (
                  <>
                    <CategoryMark
                      category={entity as (typeof categories)[number]}
                    />
                    {platforms
                      .filter((s) =>
                        products.some(
                          (p) =>
                            p.category_id === entity.id &&
                            p.platform_id === s.id,
                        ),
                      )
                      .map((s) => (
                        <Link to={"/stores/" + s.slug} key={s.id}>
                          {s.title}
                        </Link>
                      ))}
                  </>
                ),
              }),
        }}
      />
    ) : (
      <Missing />
    );
  return (
    <div className="wrap inner">
      <Intro
        title={type === "stores" ? "Top Shopping Stores" : "Shop by Category"}
        description={
          type === "stores"
            ? "Discover deals from familiar online retailers."
            : "Find products in your favourite categories."
        }
      />
      {type === "stores" ? <Stores /> : <Categories />}
    </div>
  );
}
function Deal({
  products,
  actions,
  view,
  now,
}: {
  products: Product[];
  actions: CardActions;
  view: (id: string) => void;
  now: number;
}) {
  const { slug } = useParams(),
    p = products.find((x) => x.slug === slug);
  useEffect(() => {
    if (p) {
      view(p.id);
      event("view_item", { item_id: p.id });
    }
  }, [p?.id]);
  const expired = getExpiredProduct(slug, now);
  if (p)
    return (
      <DealContent key={p.id} p={p} products={products} actions={actions} />
    );
  if (!expired) return <Missing />;
  const related = products
    .filter((item) => item.category_id === expired.category_id)
    .slice(0, 4);
  return (
    <div className="wrap inner">
      <Intro title={expired.title} description="This offer has expired." />
      {related.length > 0 ? (
        <Section title="Related Deals">
          <Cards products={related} {...actions} />
        </Section>
      ) : (
        <Empty
          title="Find a current deal"
          text="Explore the latest offers from our stores."
        />
      )}
    </div>
  );
}
function DealContent({
  p,
  products,
  actions,
}: {
  p: Product;
  products: Product[];
  actions: CardActions;
}) {
  const [image, setImage] = useState(p.image_url);
  const s = platforms.find((x) => x.id === p.platform_id),
    c = categories.find((x) => x.id === p.category_id),
    off = discount(p);
  const related = products
    .filter((x) => x.id !== p.id && x.category_id === p.category_id)
    .slice(0, 4);
  return (
    <div className="wrap inner">
      <div className="crumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        <Link to="/deals">Deals</Link>
        {c && (
          <>
            <ChevronRight size={14} />
            <Link to={"/category/" + c.slug}>{c.title}</Link>
          </>
        )}
      </div>
      <div className="detail">
        <div className="gallery">
          <img className="main-image" src={image} alt={p.title} />
          {!!p.additional_images?.length && (
            <div className="thumbs">
              {[p.image_url, ...p.additional_images].map((src, i) => (
                <button
                  key={src}
                  aria-pressed={image === src}
                  aria-label={"View image " + (i + 1)}
                  onClick={() => setImage(src)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="detail-copy">
          <div className="detail-store">
            {s && (
              <Link to={"/stores/" + s.slug}>
                <StoreMark store={s} />
              </Link>
            )}
            <Save
              p={p}
              saved={actions.saved.includes(p.id)}
              toggle={actions.toggle}
            />
          </div>
          <h1>{p.title}</h1>
          <Price p={p} />
          <div className="tags">
            {off > 0 && <span className="discount">{off}% OFF</span>}
            {p.demo && <span className="demo">Demonstration product</span>}
          </div>
          <Markdown>{p.description}</Markdown>
          {!!p.highlights?.length && (
            <ul>
              {p.highlights.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          )}
          <Shop p={p} />
          <p className="fineprint">
            {p.demo
              ? "This listing illustrates the storefront. Sample prices are for demonstration."
              : "You’ll visit the retailer to complete your purchase. Prices and availability may change."}
          </p>
          <Share p={p} />
        </div>
      </div>
      {related.length > 0 && (
        <Section title="Related Deals">
          <Cards products={related} {...actions} />
        </Section>
      )}
    </div>
  );
}
function Missing() {
  return (
    <div className="wrap inner">
      <Intro title="Page unavailable" />
      <Empty
        title="We couldn’t find this page"
        text="The deal may have expired or the address may have changed."
      />
    </div>
  );
}
function Editorial({ blog = false }: { blog?: boolean }) {
  const { slug } = useParams();
  if (blog && !site.blog_enabled) return <Missing />;
  if (blog && !slug)
    return (
      <div className="wrap inner">
        <Intro
          title="Shopping Blog"
          description="Guides for finding offers and shopping smarter."
        />
        <div className="editorial-grid">
          {posts.map((p) => (
            <Link key={p.slug} to={"/blog/" + p.slug}>
              {p.image && <img src={p.image} alt="" />}
              <h2>{p.title}</h2>
              <p>{p.seo_description}</p>Read article <ArrowRight size={16} />
            </Link>
          ))}
        </div>
        {!posts.length && (
          <Empty
            title="No articles yet"
            text="Explore the latest deals in the meantime."
          />
        )}
      </div>
    );
  const page = (blog ? posts : pages).find((p) => p.slug === slug);
  return page ? (
    <div className="wrap inner">
      <Intro title={page.title} />
      <article className="editorial">
        {page.image && <img src={page.image} alt="" />}
        <Markdown>{page.body}</Markdown>
        {slug === "contact" && site.email && (
          <a href={"mailto:" + site.email}>{site.email}</a>
        )}
        {slug === "contact" && site.phone && (
          <p>
            <a href={"tel:" + site.phone.replace(/[^+0-9]/g, "")}>
              {site.phone}
            </a>
          </p>
        )}
        {slug === "contact" && site.address && <p>{site.address}</p>}
      </article>
    </div>
  ) : (
    <Missing />
  );
}
function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Logo />
            <p>{site.footer_text || site.description}</p>
            {site.email && <a href={"mailto:" + site.email}>{site.email}</a>}
          </div>
          <div>
            <h3>Explore</h3>
            {nav.map((n) => (
              <Link key={n.to} to={n.to}>
                {n.name}
              </Link>
            ))}
            <Link to="/recent">Recently viewed</Link>
          </div>
          <div>
            <h3>Popular Stores</h3>
            {platforms.slice(0, 5).map((s) => (
              <Link key={s.id} to={"/stores/" + s.slug}>
                {s.title}
              </Link>
            ))}
          </div>
          <div>
            <h3>Popular Categories</h3>
            {categories.slice(0, 5).map((c) => (
              <Link key={c.id} to={"/category/" + c.slug}>
                {c.title}
              </Link>
            ))}
          </div>
          <div>
            <h3>Information</h3>
            {pages.map((p) => (
              <Link key={p.slug} to={"/pages/" + p.slug}>
                {p.title}
              </Link>
            ))}
            {site.whatsapp && <a href={site.whatsapp}>WhatsApp</a>}
            {site.telegram && <a href={site.telegram}>Telegram</a>}
            {site.instagram && <a href={site.instagram}>Instagram</a>}
            {site.facebook && <a href={site.facebook}>Facebook</a>}
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getUTCFullYear()} {site.name}
          </span>
          <span>{site.disclosure}</span>
        </div>
      </div>
    </footer>
  );
}
export function metadata(path: string, now?: number) {
  const [, root, slug] = path.split("/");
  const product =
    root === "deals" && getProducts(now).find((p) => p.slug === slug);
  const item =
    root === "stores"
      ? platforms.find((p) => p.slug === slug)
      : root === "category"
        ? categories.find((p) => p.slug === slug)
        : undefined;
  const page = (root === "blog" ? posts : pages).find((p) => p.slug === slug);
  const title =
    (product && (product.seo_title || product.title)) ||
    item?.seo_title ||
    item?.title ||
    page?.title ||
    (
      {
        deals: "All Deals",
        stores: "Shopping Stores",
        categories: "Shop by Category",
        blog: "Shopping Blog",
        saved: "Saved Deals",
        recent: "Recently Viewed",
      } as Record<string, string>
    )[root] ||
    site.seo_title ||
    site.tagline;
  return {
    title: title + " | " + site.name,
    description:
      (product && (product.seo_description || product.description)) ||
      item?.seo_description ||
      item?.description ||
      page?.seo_description ||
      site.seo_description ||
      site.description,
    image:
      (product && product.image_url) ||
      page?.image ||
      site.social_image ||
      "/images/hero.webp",
    noindex:
      root === "saved" ||
      root === "recent" ||
      !!(product && product.demo) ||
      (!!slug && !product && !item && !page),
  };
}
export function App({ initialTime }: { initialTime: number }) {
  const [now, setNow] = useState(initialTime);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    refresh();
    const id = setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const [saved, setSaved] = useLocalList("nc-saved"),
    [recent, setRecent] = useLocalList("nc-recent");
  const products = getProducts(now),
    location = useLocation();
  useEffect(() => {
    const m = metadata(location.pathname);
    document.title = m.title;
    for (const [name, content] of Object.entries({
      description: m.description,
      robots: m.noindex ? "noindex,follow" : "index,follow",
      "og:title": m.title,
      "og:description": m.description,
      "og:image": new URL(m.image, locationOrigin()).href,
      "og:url": new URL(location.pathname, locationOrigin()).href,
    })) {
      const key = name.startsWith("og:") ? "property" : "name";
      let node = document.head.querySelector<HTMLMetaElement>(
        "meta[" + key + '="' + name + '"]',
      );
      if (!node) {
        node = document.createElement("meta");
        node.setAttribute(key, name);
        document.head.append(node);
      }
      node.content = content;
    }
    let canonical = document.head.querySelector<HTMLLinkElement>(
      "link[rel=canonical]",
    );
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = new URL(location.pathname, locationOrigin()).href;
    event("page_view", {
      page_path: location.pathname + location.search,
      page_title: m.title,
    });
  }, [location.pathname, location.search]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  const actions = {
    saved,
    toggle: (p: Product) => {
      event(saved.includes(p.id) ? "remove_from_wishlist" : "add_to_wishlist", {
        item_id: p.id,
      });
      setSaved((old) =>
        old.includes(p.id) ? old.filter((x) => x !== p.id) : [p.id, ...old],
      );
    },
  };
  const view = (id: string) =>
    setRecent((old) => [id, ...old.filter((x) => x !== id)].slice(0, 12));
  function personal(ids: string[], title: string) {
    const ordered = ids.flatMap((id) => products.filter((p) => p.id === id));
    return (
      <div className="wrap inner">
        <Intro title={title} />
        {ordered.length ? (
          <Cards products={ordered} {...actions} />
        ) : (
          <Empty
            title={
              title === "Saved Deals"
                ? "Your saved list is empty"
                : "No recently viewed deals"
            }
            text={
              title === "Saved Deals"
                ? "Tap a heart to save a deal for later."
                : "Open a deal to find it here later."
            }
          />
        )}
      </div>
    );
  }
  return (
    <>
      <Header products={products} count={saved.length} />
      <main id="main">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage products={products} actions={actions} now={now} />
            }
          />
          <Route
            path="/deals"
            element={<Deals products={products} actions={actions} />}
          />
          <Route
            path="/deals/:slug"
            element={
              <Deal
                products={products}
                actions={actions}
                view={view}
                now={now}
              />
            }
          />
          <Route
            path="/stores/:slug?"
            element={
              <Listing type="stores" products={products} actions={actions} />
            }
          />
          <Route
            path="/categories"
            element={
              <Listing
                type="categories"
                products={products}
                actions={actions}
              />
            }
          />
          <Route
            path="/category/:slug"
            element={
              <Listing
                type="categories"
                products={products}
                actions={actions}
              />
            }
          />
          <Route path="/saved" element={personal(saved, "Saved Deals")} />
          <Route path="/recent" element={personal(recent, "Recently Viewed")} />
          <Route path="/blog/:slug?" element={<Editorial blog />} />
          <Route path="/pages/:slug" element={<Editorial />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
function locationOrigin() {
  return import.meta.env.VITE_SITE_URL || window.location.origin;
}
