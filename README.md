# NammaCashback

NammaCashback is a static affiliate deals directory. Customers browse and save offers, then follow links to the retailer. Decap CMS publishes content to GitHub, and Netlify builds the public site from that repository.

## Run locally

1. Install Node.js 22 and run `npm ci`.
2. Run `npm run dev` and open the Vite URL printed in the terminal.
3. Run `npm run check` to validate all content and type-check the app.
4. Run `npm run build`, then `npm run preview` to check the production output.

Local development displays labelled demonstration listings. The Netlify production context hides them. Set `VITE_SHOW_DEMO=false` for another production host. The generated sample photographs are illustrative. Replace them with authorised retailer or manufacturer assets before publishing actual product listings.

For Google Search Console HTML-tag verification, set `VITE_GOOGLE_SITE_VERIFICATION` to the token from Search Console and rebuild.

## Connect GitHub and Netlify

1. Create a GitHub repository, push this project to its production branch and grant write access only to people who will manage the catalogue.
2. Decap is configured for `Thousif9747/nammacashback` on `main`. If the repository changes, update `public/admin/config.yml`. Set `site_url` and `display_url` to your public HTTPS address.
3. In Netlify, import the repository. Use the repository root, `npm run build` and publish directory `dist`. Keep auto-publishing enabled.
4. Register a GitHub OAuth App with the callback `https://api.netlify.com/auth/done`. In Netlify, open **Project configuration → Security → OAuth → Install Provider → GitHub** and enter its Client ID and Client Secret. Keep the secret in Netlify’s provider settings. [Netlify OAuth setup](https://docs.netlify.com/manage/security/secure-access-to-sites/oauth-provider-tokens/) · [Decap GitHub backend](https://decapcms.org/docs/github-backend/)
5. Add the existing domain in Netlify under Domain management. Apply the DNS records Netlify displays and verify HTTPS. Set the build environment variable `VITE_SITE_URL` to the final HTTPS origin and rebuild. Optionally set `VITE_GA_MEASUREMENT_ID` to your GA4 measurement ID.
6. Sign in at `/admin/`, publish a test product and confirm the Netlify deploy and public listing. Confirm that a GitHub account without repository write access cannot publish. Check your Netlify plan’s build and usage limits in the project dashboard.

## Project layout

- `src/` contains the React routes, components, style system, analytics and typed content loader.
- `content/` holds individual JSON entries. Give products, stores and categories stable IDs and slugs. Use timezone-aware ISO timestamps such as `2026-11-29T09:30:00+05:30`.
- `public/admin/` holds the GitHub-backed Decap configuration and content previews.
- `public/uploads/` is the CMS media path. Upload reasonably sized JPEG, PNG or WebP files. The supplied app icons and assets ship with the build.
- `scripts/validate.mjs` validates content before bundling. Read the filename and message in the deploy log, correct the entry in Decap and publish it again. Netlify serves the previous successful deploy if a new build fails.
- `scripts/prerender.mjs` renders the catalogue, editorial pages and metadata and builds the sitemap and robots file. The public site refreshes expiry and banner schedules while it is open. Prerendered crawler output and the sitemap reflect build time. Trigger a rebuild to refresh them after scheduled changes.
- `public/manifest.webmanifest` and `public/sw.js` provide installation metadata and an offline fallback. The service worker leaves CMS requests alone.
- `netlify.toml` configures static serving, the custom 404 and response headers.

The built-in Decap dashboard handles collections, uploads, preview and editorial publishing. Decap provides its own navigation and workflow interface. Local preview mode can use Decap’s separately launched, loopback-only [local proxy](https://decapcms.org/docs/working-with-a-local-git-repository/). Run `npx decap-server` beside Vite only when testing writes to a local checkout. Production uses GitHub OAuth.

See the [client guide](CLIENT-GUIDE.md) for publishing and the [verification checklist](VERIFICATION.md) for launch checks.
