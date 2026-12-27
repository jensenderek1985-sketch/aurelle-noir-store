# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.


## PayPal checkout setup

The Netlify Functions create and capture CAD PayPal orders. Before enabling checkout, add these environment variables in Netlify:

- `PAYPAL_CLIENT_ID`: PayPal REST app client ID.
- `PAYPAL_CLIENT_SECRET`: PayPal REST app secret. Keep this server-side; never add it to frontend code.
- `PAYPAL_ENVIRONMENT`: `sandbox` for testing or `live` after the business account and checkout are approved.

Deploy the site after setting the variables. Test a complete sandbox order before switching to live. Product prices are validated on the server, not trusted from the browser.

Taxes, inventory, supplier connections, shipping rules, refunds, order emails, and fulfillment are not configured yet. Confirm applicable tax treatment and business details before accepting live orders.
