import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { preview } from "vite";

const executablePath = process.env.NC_BROWSER;
if (!process.env.NC_PLAYWRIGHT || !executablePath)
  throw new Error(
    "Set NC_PLAYWRIGHT to your Playwright package entry and NC_BROWSER to a Chromium executable.",
  );
const { chromium } = createRequire(import.meta.url)(process.env.NC_PLAYWRIGHT);
const server = await preview({
  preview: { host: "127.0.0.1", port: 4175, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ["--disable-background-networking", "--no-sandbox"],
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.route("https://fonts.googleapis.com/**", (route) => route.abort());
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const base = "http://127.0.0.1:4175";
  const response = await page.goto(base);
  assert.equal(response.status(), 200);
  await page
    .getByRole("heading", {
      name: "Best Deals & Offers from Your Favourite Stores",
    })
    .waitFor();
  assert.equal(await page.locator(".store-card").count(), 6);
  await page.locator(".hero img").evaluate((img) => img.decode());
  await page
    .locator(".product-image img")
    .first()
    .evaluate((img) => img.decode());
  const card = page.locator(".product").first();
  await card.getByRole("button", { name: "Save deal" }).click();
  assert.equal(
    await card
      .getByRole("button", { name: "Remove from saved deals" })
      .getAttribute("aria-pressed"),
    "true",
  );
  await page.goto(base + "/saved/");
  await page.locator(".product").first().waitFor();
  await page.locator(".product-title").first().click();
  await page
    .getByRole("heading", { name: "boAt Airdopes 141 Wireless Earbuds" })
    .waitFor();
  const shop = page.locator(".detail .shop");
  assert.equal(await shop.getAttribute("href"), "https://www.amazon.in/");
  assert.match(await shop.getAttribute("rel"), /sponsored/);
  await page.getByRole("button", { name: "Share", exact: true }).click();
  await page.getByRole("link", { name: "WhatsApp", exact: true }).waitFor();
  assert.match(
    await page
      .getByRole("link", { name: "Telegram", exact: true })
      .getAttribute("href"),
    /^https:\/\/t.me\//,
  );
  await page.goto(base + "/recent/");
  await page.locator(".product-title").first().waitFor();
  await page.goto(base + "/deals/?q=headphones");
  await page.getByRole("heading", { name: /search results for/i }).waitFor();
  await page.getByLabel("Sort by").selectOption("high");
  assert.equal(new URL(page.url()).searchParams.get("sort"), "high");
  await page.getByLabel("Store").selectOption("flipkart");
  await page.getByRole("heading", { name: "No deals found" }).waitFor();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.locator(".product").first().waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await page.getByRole("navigation", { name: "Mobile navigation" }).waitFor();
  await page.getByRole("button", { name: "Toggle menu" }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Categories" })
    .click();
  await page.getByRole("heading", { name: "Shop by Category" }).waitFor();
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  const sitemap = await (await page.request.get(base + "/sitemap.xml")).text();
  assert.match(sitemap, /<urlset/);
  assert.match(sitemap, /\/category\/electronics/);
  assert.doesNotMatch(sitemap, /boAt|bo-at|boat-airdopes/);
  const admin = await (await page.request.get(base + "/admin/")).text();
  assert.match(admin, /NammaCashback Content Studio/);
  assert.deepEqual(errors, []);
  if (process.env.NC_SCREENSHOT) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(base);
    await page.locator(".hero img").evaluate((img) => img.decode());
    await page.screenshot({
      path: join(process.env.NC_SCREENSHOT, "nammacashback-desktop.png"),
    });
  }
  console.log("Storefront smoke checks passed at desktop and mobile widths.");
} finally {
  await browser?.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
