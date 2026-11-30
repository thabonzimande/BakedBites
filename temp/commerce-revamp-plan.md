# Baked Bites — Production E-Commerce Revamp

## 1. Overview of current state (pre-change)

- Static catalogue in `lib/baked-bites-catalog.ts`; `getShopProducts` merges gallery images only.
- Cart is React Context with no persistence.
- Orders go to Google Forms; Yoco uses a placeholder payment slug.
- Notion client exists but is unused for inventory.
- Brand UI (cream/terracotta, fonts, marketing pages) stays as-is.

## 2. Overview of final state

- Supabase Postgres is source of truth for products, orders, order_items, stock.
- Cart persists in localStorage via extended Context.
- Guest checkout creates `pending_payment` orders; Yoco Checkout API + webhook confirms payment and decrements stock atomically.
- Confirmation page by `public_token`; Resend emails customer + bakery.
- Minimal `/admin` for order status + stock/price/active edits (Supabase Auth).
- Google Forms path feature-flagged off (`ENABLE_LEGACY_FORMS=false`).

## 3. Files changed

| File | Change |
|------|--------|
| `supabase/migrations/*.sql` | Schema + RLS + seed from catalogue |
| `lib/types/commerce.ts` | Domain types; compatible ShopProduct shape |
| `lib/supabase/*` | Browser / server / admin clients |
| `lib/get-shop-products.ts` | DB read with static fallback |
| `lib/cart-context.tsx` | localStorage hydrate + stock caps |
| `lib/yoco-payment.ts` | Server Checkout API + webhook verify |
| `lib/orders/*` | Create order + confirm payment |
| `lib/email/order-emails.ts` | Resend receipts |
| `app/actions/create-checkout.ts` | Happy-path checkout |
| `app/api/webhooks/yoco/route.ts` | Idempotent payment webhook |
| `app/order/[token]/page.tsx` | Confirmation |
| `app/admin/**` | Auth-gated orders + products |
| `components/cart-checkout-modal.tsx` | Wire to create-checkout |
| `components/shop-page-client.tsx` | URL category/occasion filters |
| `.env.example` | Required env keys |

## 4. Checklist

- [x] Schema + migrations + seed
- [x] Replace `getShopProducts` with DB read (compatible return shape)
- [x] Cart localStorage persistence
- [x] Checkout server action → `pending_payment` + Yoco redirect
- [x] Webhook verification + stock decrement
- [x] Confirmation page + email
- [x] Admin routes (auth, orders, stock)
- [x] Category + occasion URL filters
- [x] Feature-flag Google Forms; leave Notion as unused adapter
- [x] `.env.example`

## 5. Additional ideas (not in scope unless asked)

- PayFast / Paystack adapters
- Customer accounts
- Verified-purchase reviews
- Order TTL cleanup cron
- Supabase Storage image upload UI

## 6. Local cutover steps

1. Create Supabase project; run SQL in `supabase/migrations/` (schema then seed).
2. Copy `.env.example` → `.env.local` and fill keys.
3. Create a Supabase Auth user whose email is in `ADMIN_EMAILS`.
4. Register Yoco webhook → `https://YOUR_DOMAIN/api/webhooks/yoco`; store `YOCO_WEBHOOK_SECRET`.
5. `npm install && npm run dev`
6. Smoke-test: shop filters → cart refresh → checkout → webhook/admin mark paid → stock drops.
