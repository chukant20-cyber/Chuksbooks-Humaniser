# Feets by Adjoa

Storefront for a bespoke footwear studio in Port Harcourt, Rivers State.
Customers browse the catalogue, narrow it down with an AI design assistant,
upload a foot photo for sizing, and submit an order that reaches Adjoa on
WhatsApp and by email. Adjoa manages orders from a built-in admin dashboard.

Next.js 16 (App Router) · TypeScript · Tailwind + shadcn/ui · Prisma + SQLite

## Getting started

```bash
bun install
cp .env.example .env      # then fill it in — see below
bun run db:push           # create the SQLite database
bun run dev               # http://localhost:3000
```

The admin dashboard is the same page at `/#admin`.

## Configuration

Every variable is documented in `.env.example`. Three matter before the site
can run:

| Variable | Why |
| --- | --- |
| `ADMIN_USERNAME` | Admin dashboard login |
| `ADMIN_PASSWORD_HASH` | Password digest — generate it, see below |
| `ADMIN_SESSION_SECRET` | Signs session cookies and photo URLs. Required in production |

```bash
bun run scripts/hash-password.ts 'a-long-password'   # → ADMIN_PASSWORD_HASH
openssl rand -hex 32                                 # → ADMIN_SESSION_SECRET
```

Order notifications over SMTP and the WhatsApp Business API are optional. Until
they're configured the site falls back to `wa.me` and `mailto:` links, which
still work — they just need a tap to send.

## Data that must persist

`DATA_DIR` (default `./data`) holds the SQLite database and customer foot
photos. `output: "standalone"` replaces the build directory on every deploy, so
in production point `DATA_DIR` at a mounted volume or both are lost.

Neither is in version control, and neither should be: orders and foot photos
are customer personal data.

## Notes for anyone working on this

- Admin credentials are compared server-side only. Nothing under `src/lib`
  that reads `process.env` for auth may be imported from a `"use client"`
  file, or the secret ends up in the browser bundle.
- Foot photos are stored outside `public/` and served from
  `/api/uploads/[filename]` behind a signature or an admin session.
- The order view page is reachable only with the order's own `viewToken`.
- Uploads are re-encoded through sharp; the client's MIME type and file
  extension are never trusted.
