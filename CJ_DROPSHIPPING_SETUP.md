# AURELLE NOIR × CJdropshipping

## Current integration approach

AURELLE NOIR is a custom React + Vite storefront deployed on Cloudflare Pages. It is not a Shopify store. Use the official CJ API for this custom site; do not install the Shopify app or change the existing WellnessHub site.

Official developer documentation:
- API overview: https://developers.cjdropshipping.com/en/api/introduction.html
- Development flow: https://developers.cjdropshipping.com/en/api/start/development.html
- API key setup: https://developers.cjdropshipping.com/en/api/start/apikey.html
- Product synchronization: https://developers.cjdropshipping.com/en/api/start/Products-Synchronization-Processing.html
- Product API: https://developers.cjdropshipping.com/en/api/api2/api/product.html
- Logistics API: https://developers.cjdropshipping.com/en/api/api2/api/logistic.html

## Cloudflare Pages environment variables

In the Cloudflare dashboard, open Workers & Pages → your AURELLE NOIR Pages project → Settings → Variables and Secrets. Add secrets for both Production and Preview as appropriate. Secrets are read by Functions through `context.env` and must never be added as `VITE_` variables.

Add these in the AURELLE NOIR Cloudflare Pages project's environment-variable settings. Never commit their values or place them in Vite variables.

- `CJ_API_KEY`: API key created in the CJ account under Apps → API → Add API → API Key.
- `STORE_ADMIN_TOKEN`: a long, random private token used to protect the sourcing endpoint.
- Keep existing PayPal variables server-side: `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_ENVIRONMENT=sandbox`.
- Keep checkout launch gates false until shipping, tax, product and policy checks are complete.

## CJ product candidate search

A protected Cloudflare Pages Function is available at `/api/cj-product-search`.

POST JSON (choose `CA` or `US`):
```json
{ "keyword": "facial cleanser", "destinationCountry": "CA", "page": 1, "size": 20 }
```

Header:
```
x-store-admin-token: <STORE_ADMIN_TOKEN>
```

The function authenticates server-side, searches CJ's Product List V2 for the selected Canada (`CA`) or United States (`US`) destination, requests verified warehouse inventory, and returns candidate product metadata. The access token and API key are never returned to the browser. Results are not published automatically.

## Product approval checklist

For each candidate, record and verify:
- CJ product ID, variant ID, SKU and supplier listing URL.
- Full INCI ingredient list and exact formulation from the manufacturer.
- Product safety documents and manufacturing / supplier identity.
- Canadian bilingual label, metric net quantity, dealer contact details, warnings and directions where applicable.
- Cosmetic Ingredient Hotlist screening and product classification.
- Who is legally the importer / manufacturer for the transaction.
- Cosmetic Notification Form responsibility and submission timing.
- Canadian shipping origin, available method, delivery estimate, tracking and all landed costs.
- Sample inspection, packaging quality, returns / defect handling and stock reliability.

Health Canada reference pages:
- Cosmetic notification: https://www.canada.ca/en/health-canada/services/consumer-product-safety/cosmetics/notification-cosmetics.html
- Cosmetic notification guide: https://www.canada.ca/en/health-canada/services/consumer-product-safety/cosmetics/notification-cosmetics/guide.html
- Cosmetic labelling: https://www.canada.ca/en/health-canada/services/consumer-product-safety/cosmetics/labelling.html
- Importing cosmetics: https://www.canada.ca/en/health-canada/services/consumer-product-safety/legislation-guidelines/guidelines-policies/importing-exporting-commercial/document.html

Health Canada says manufacturers and importers must notify it within 10 days after first sale in Canada. Notification is not product approval. Cosmetics also need compliant ingredient information and labels. Do not publish cosmetic products until their specific compliance information is verified.

## Launch sequence

1. Add CJ API key and admin token to Cloudflare Pages environment variables.
2. Deploy and test the protected candidate-search function.
3. Source a small initial range and order samples.
4. Approve products and calculate landed cost and CAD retail prices.
5. Import only approved products into the public catalogue.
6. Configure shipping, tax, returns, privacy and support.
7. Test CJ order submission and tracking in a sandbox / test process before live fulfillment.
8. Enable PayPal live checkout only after end-to-end verification.
