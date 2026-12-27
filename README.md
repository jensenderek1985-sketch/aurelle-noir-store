# AURELLE NOIR

AURELLE NOIR is a mobile-first beauty and self-care storefront built with React, Vite and Cloudflare Pages Functions.

## Current storefront

- Responsive luxury-inspired storefront
- Search and category filters
- Product detail quick view
- Persistent shopping bag and quantity controls
- CAD price display
- PayPal order creation and capture functions (launch-gated)
- Cloudflare Pages deployment configuration

## Preview catalogue

The six products and CAD prices in `src/App.jsx` are demonstration content. They are not yet linked to a supplier, verified inventory, or fulfillment feed. Product photography is currently sourced from Unsplash for layout preview and must be replaced with supplier-approved product images before commercial launch.

## Cloudflare Pages setup

The repository is configured for Cloudflare Pages Git integration:

- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Functions: `/functions` at the repository root (Cloudflare Pages Functions)

Connect this repository to a **new, separate Cloudflare Pages project**. Do not change or repoint the existing WellnessHub site.

## Checkout launch gates

Checkout is intentionally disabled until the store's real operating details are confirmed. The Cloudflare Pages Functions require all of the following environment variables to be set to `true` before creating PayPal orders:

- `STORE_CHECKOUT_ENABLED`
- `STORE_SHIPPING_CONFIGURED`
- `STORE_TAX_CONFIGURED`

Also configure:

- `PAYPAL_CLIENT_ID`: PayPal REST app client ID.
- `PAYPAL_CLIENT_SECRET`: PayPal REST app secret. Keep this server-side.
- `PAYPAL_ENVIRONMENT`: `sandbox` for testing or `live` only after successful sandbox testing and launch approval.

Set the public build variable `VITE_CHECKOUT_ENABLED=true` only when the server-side gates are also configured. Never put PayPal secrets in Vite variables or frontend code.

## Still required before taking real orders

1. Select suppliers and confirm product costs, stock, shipping origin, delivery estimates and return handling.
2. Replace demonstration product names, prices, descriptions and photos with supplier-approved product data.
3. Configure shipping rates and applicable Canadian tax treatment.
4. Publish accurate shipping, returns, privacy and terms policies plus a working customer-support contact.
5. Test the full PayPal sandbox flow, order capture, refunds and fulfillment notifications.
6. Enable live checkout only after these checks pass.

The storefront is a working front-end preview, not yet a fully operational dropshipping business. Do not accept live orders until the outstanding items above are complete.

## CJdropshipping integration

This is a custom React + Cloudflare Pages storefront, not Shopify. The CJ connection uses the official CJ API. See [CJ_DROPSHIPPING_SETUP.md](./CJ_DROPSHIPPING_SETUP.md) for account setup, Canadian product checks and launch steps.

The protected sourcing endpoint is `/api/cj-product-search`. Configure the server-side Cloudflare Pages variables `CJ_API_KEY` and `STORE_ADMIN_TOKEN` before using it. It returns Canadian-warehouse, verified-inventory product candidates for review; it does not automatically publish products.

Do not add CJ credentials to frontend code or Vite variables. Do not publish cosmetic products until formulation, ingredients, Canadian labelling, notification responsibilities, shipping and landed costs have been checked.

PayPal order creation and capture both remain blocked until all three server-side launch gates are true: `STORE_CHECKOUT_ENABLED`, `STORE_SHIPPING_CONFIGURED`, and `STORE_TAX_CONFIGURED`.


## Canada + United States launch status

The owner selected Canada and the United States as the initial shipping markets and confirmed that the business is not currently registered for sales tax. This does **not** establish that tax collection or registration is unnecessary. Review `CANADA_US_LAUNCH_PLAN.md` before configuring tax or opening checkout.

Shipping, tax, supplier catalogue, returns, and order-fulfillment verification remain launch blockers. Keep all three server-side checkout gates false and PayPal in sandbox until these checks are complete. US checkout must not be advertised in USD while the current payment backend is CAD-only.
