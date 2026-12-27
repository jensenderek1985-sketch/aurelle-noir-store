# AURELLE NOIR

AURELLE NOIR is a mobile-first beauty and self-care storefront built with React, Vite and Netlify Functions.

## Current storefront

- Responsive luxury-inspired storefront
- Search and category filters
- Product detail quick view
- Persistent shopping bag and quantity controls
- CAD price display
- PayPal order creation and capture functions (launch-gated)
- Netlify deployment configuration

## Preview catalogue

The six products and CAD prices in `src/App.jsx` are demonstration content. They are not yet linked to a supplier, verified inventory, or fulfillment feed. Product photography is currently sourced from Unsplash for layout preview and must be replaced with supplier-approved product images before commercial launch.

## Netlify setup

The repository is configured to build with:

- Build command: `npm run build`
- Publish directory: `dist`
- Functions directory: `netlify/functions`

Connect this repository to a **new, separate Netlify site**. Do not point the existing WellnessHub site at this repository.

## Checkout launch gates

Checkout is intentionally disabled until the store's real operating details are confirmed. The Netlify Functions require all of the following environment variables to be set to `true` before creating PayPal orders:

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
