(() => {
  if (!window.CMS || !window.h) return;
  CMS.registerPreviewStyle("/admin/preview.css");
  for (const collection of [
    "products",
    "platforms",
    "categories",
    "banners",
    "blog",
  ]) {
    CMS.registerPreviewTemplate(
      collection,
      ({ entry, getAsset, widgetFor }) => {
        const field = (name) => entry.getIn(["data", name]);
        const path = field("image_url") || field("image") || field("logo");
        const image = path
          ? h("img", { src: getAsset(path).toString(), alt: "" })
          : null;
        const title = field("title") || "Untitled";
        const body = widgetFor(collection === "blog" ? "body" : "description");
        if (collection !== "products")
          return h("article", {}, image, h("h2", {}, title), body);
        const price = field("show_price") && field("offer_price");
        const original = field("original_price");
        const discount =
          price > 0 && original > price
            ? Math.floor((100 * (original - price)) / original)
            : 0;
        const href = field("affiliate_url");
        return h(
          "div",
          {},
          h(
            "article",
            {},
            h("span", { className: "brand" }, field("platform_id")),
            image,
            h("h2", {}, title),
            price
              ? h(
                  "p",
                  {},
                  "₹" + price,
                  original > price ? h("del", {}, " ₹" + original) : null,
                )
              : null,
            discount ? h("p", { className: "pill" }, discount + "% OFF") : null,
            field("is_featured")
              ? h("p", { className: "brand" }, "Featured")
              : null,
            /^https:\/\/[^\s]+$/.test(href || "")
              ? h(
                  "a",
                  {
                    className: "shop",
                    href,
                    target: "_blank",
                    rel: "noopener noreferrer sponsored",
                  },
                  "Test affiliate link ↗",
                )
              : h("span", { className: "pill" }, "Add an HTTPS affiliate link"),
          ),
          h("article", {}, h("h2", {}, "Product details"), body),
        );
      },
    );
  }
})();
