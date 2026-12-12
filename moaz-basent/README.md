# Moaz → Basent

A small Arabic love-letter website with a static HTML frontend, a Vercel serverless API, and Neon Postgres.

- RTL responsive Arabic design with soft motion and floating hearts.
- Password verification happens on the server; the password is never shipped to the browser.
- Password hash is stored in Neon using pgcrypto's Blowfish-based crypt.
- The letter is stored in Neon and returned only after a successful unlock.
- Hashed-IP rate limiting: eight attempts per ten-minute window.
- No analytics or third-party tracking.

## Vercel environment variables

Set these for Production, Preview, and Development:
- DATABASE_URL: pooled connection string for the Neon basantlove database.
- RATE_LIMIT_SECRET: long random server-side secret used to hash the client's IP.

Never use a NEXT_PUBLIC_ prefix or commit these values.

## Database

The deployed Neon database has already been initialized and seeded. For a fresh database, run db/schema.sql and insert a row into love_site_config with password_hash = crypt('YOUR_PASSWORD', gen_salt('bf', 12)).

The real password and love letter are stored in Neon, not in this repository. The Vercel function is configured for Frankfurt (fra1), close to the Neon database in aws-eu-central-1.