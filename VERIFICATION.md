# Verification checklist

## Local

- Run `npm run check` and `npm run build`.
- Check the home page, store and category directories, detail pages, blog and legal pages.
- Verify search suggestions, URL filters, sorting, mobile menu, wishlists across refresh, recently viewed, and share links.
- Verify product calls to action carry the original retailer URL and the sponsored relationship.
- Inspect the emitted sitemap, canonical tags and sharing metadata with an HTTPS site origin.
- Resize to phone, tablet and desktop widths. Check that bottom navigation clears content and that the focus indicator remains visible.

To repeat the automated browser smoke checks, build with demo listings enabled and an HTTPS test origin. Set `NC_PLAYWRIGHT` to an installed Playwright package and `NC_BROWSER` to a Chromium executable, then run `node scripts/smoke.mjs`. The script starts and stops its own local preview.

## After account and domain setup

- Sign in to Decap as a repository collaborator and publish a product with an uploaded image. Verify the Git commit, Netlify deploy and public route.
- Sign out, then confirm an account without write access cannot publish.
- Check the custom domain, TLS, direct route refreshes and custom 404 on Netlify.
- Verify the selected demo settings on the live site.
- Verify GA4 Realtime and click reporting if enabled.
- Check the PWA install prompt and offline fallback on a supported device. Verify social previews using the platform preview tools.
- Replace sample imagery and review live affiliate and privacy text with the site operator.
