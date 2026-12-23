# RK ARVIN MOVERS website

Bilingual (English `/`, Bahasa Malaysia `/ms/`) website with a content manager and lead CRM at `/admin/`.
Next.js 16, TypeScript, Tailwind CSS. Data is stored in JSON files; no database.

## Run it locally

```bash
npm install
```
```bash
npm run seed
```
```bash
npm run dev
```

Before `npm run dev`, copy `.env.example` to `.env` and set `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
Open http://localhost:3000 and http://localhost:3000/admin/. There is no default password.

## Environment variables

All settings live in `.env` (never commit or share it). The website and the `seed`, `backup` and `restore`
scripts all read it.

- `ADMIN_EMAIL`, `ADMIN_PASSWORD`: the main admin login. To change it, edit `.env` and restart the server.
  Extra Editor or Sales accounts can be added under Admin → Users.
- `SITE_URL`: your real address in production; canonical links, hreflang, sitemap and social sharing use it.
- Everything else (email, webhook, Meta CAPI, CAPTCHA) is optional.

## Deployment

**You need a server with a persistent disk (a VPS) running ONE instance.**
Serverless hosting such as Vercel or Netlify functions will lose leads and uploads.

On a VPS:

```bash
npm ci
```
```bash
npm run build
```
Create `.env` on the server with `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SITE_URL=https://yourdomain.my` and
`DATA_DIR=/var/lib/rk-arvin`, then:

```bash
npm run seed
```
```bash
npm start
```

Keep it alive with systemd or pm2 (`pm2 start ecosystem.config.mjs`) and put Nginx, Caddy, or Hostinger's proxy in front for HTTPS. The proxy must redirect http to
https, keep the `Host` header, and set `X-Forwarded-Proto` and `X-Real-IP` (login and form rate limits use it).
Keep `DATA_DIR` outside your git/deploy directory (e.g. `/var/lib/rk-arvin` or `/home/<user>/rk-arvin-data`) so code updates never overwrite CMS changes, uploads, or backups, and never scale `next start` beyond 1 instance. A health check is exposed at `/api/health/`. Do not expose port 3000 directly.

## Using the admin

| Screen | What you do there |
| --- | --- |
| Dashboard, Leads | Lead records. The website has no form now, so nothing new arrives unless the form is added back |
| Home sections | Edit, reorder, hide, duplicate, delete sections and their photos |
| Pages | All other pages, both languages, SEO titles and descriptions |
| Settings | Contact details, logos, menus, button text, colours, SEO, tracking IDs, lead retention |
| Media | All photos; warns before deleting one in use |
| History | Roll back to any of the last 20 published versions |
| Users & backups | Admin, Editor and Sales accounts, restore backups, activity log |

**Save draft → Preview → Publish.** Changes go live without a rebuild. Alt text is the exception: it saves immediately.

**Gallery:** Home sections → Gallery → add item → upload photo → Publish. Use Hide to remove it.
**Testimonials:** add real customer comments only; the section stays hidden while empty.

## Backup and restore

Every save keeps the previous file in `DATA_DIR/backups/` (last 30 per store). Full copy including photos:

```bash
npm run backup
```

Restore one store (list first, then pass a file name):

```bash
npm run restore -- leads
```

Schedule `npm run backup` daily and copy the result off the server; full backups contain personal data, so
protect them. Deleting a lead also removes the automatic lead backups, but not full copies you made yourself.

## Ad tracking

Admin → Settings → Tracking, then Publish. Leave a field empty to keep that tool off.

- **Use either GTM, or the GA4 and Google Ads fields, for a given tag.** Setting both counts events twice.
- Events: `phone_click`, `whatsapp_click`, `vehicle_enquiry`, `service_enquiry`, `card_call_click`.
- In GA4 mark `phone_click` and `whatsapp_click` as key events, and create Google Ads conversions from them.
- There is no cookie banner: configured tags load for every visitor. Check that this suits the countries you advertise in.
- Search Console: paste the HTML-tag verification code into Settings → SEO, then submit `/sitemap.xml`.
- The website has no enquiry form. The lead API is closed unless `LEAD_FORM_ENABLED=1`.

## Checks

```bash
npm run lint && npm run typecheck && npm test
```
```bash
npm run build && npm run test:e2e
```

Browser tests use the installed Google Chrome and a temporary data folder.

## Images and logo

- `assets/source/` holds the original photos; `npm run images` rebuilds `seed/images/` and fails above 150 KB.
- `public/brand/` holds the logo set: `logo-header.svg`, `logo-footer.svg`, `logo-horizontal.svg`,
  `logo-stacked.svg`, `logo-mark.svg`, `icon.svg` and PNG icons; `public/favicon.ico`.

## Structure

```
src/app/(en), (ms), (admin)   pages        src/app/api          route handlers
src/components/site, admin    UI           src/lib              data layer, auth, leads, images
seed/                         first-run content in both languages
scripts/                      seed, backup, restore, images
tests/                        unit/API, browser, screenshot checks
```
