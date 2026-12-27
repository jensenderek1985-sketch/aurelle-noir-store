# AURELLE NOIR — Canada + United States launch plan

## Confirmed business choices
- Initial customer markets: Canada and the United States.
- Business location supplied by the owner: British Columbia, Canada.
- Operating model supplied by the owner: online-only from home, with no shop or established commercial business premises.
- Expected first-12-month sales supplied by the owner: not more than CAD $10,000.
- Tax registration status supplied by the owner: not currently registered.
- Previous 12-month sales: owner reports no sales, retail or wholesale.
- Store platform: React + Vite on Cloudflare Pages.
- Payment provider integration: PayPal, currently intended for sandbox testing first.
- Supplier integration: CJdropshipping API candidate search; products are not yet approved for sale.

## Tax launch hold
**Do not set `STORE_TAX_CONFIGURED=true` and do not enable live checkout based only on the owner's current answers.**

The owner's answers appear consistent with several BC PST small-seller conditions: home-based online-only operation without established business premises, no sales in the previous 12 months, and estimated sales of no more than CAD $10,000 in the next 12 months. Final eligibility still depends on all statutory conditions, including selling only eligible goods/services and not operating as an excluded type of seller. If eligible, a BC small seller is not required to register for, charge or collect PST, but generally pays PST on purchases for resale.

GST/HST small-supplier status is separate. Its threshold, associated-person rules and timing must be assessed independently. Not being registered does not, by itself, establish that no sales tax, GST/HST, PST, state sales tax, collection, filing, or remittance obligation applies.

Before taking orders:
1. Confirm the legal business structure, exact business location, and where inventory is stored or shipped from.
2. Confirm that the product catalogue contains only goods eligible under the BC small-seller rules and that no other exclusion applies.
3. Confirm GST/HST small-supplier status, including the applicable revenue tests and timing.
4. Have a US sales-tax professional assess state-by-state economic / physical nexus, registration and collection obligations for the planned sales model.
5. Record the resulting jurisdictions, effective dates, registration numbers (if any), filing cadence and the tax calculation method.
6. Configure checkout tax calculation only after those determinations are documented and tested.

Do not add a generic flat tax rate or claim that tax is included / not applicable without confirmation.

## Shipping market setup
Enable destination eligibility for:
- Canada (country code `CA`)
- United States (country code `US`)

Before enabling checkout, configure and test:
- Shipping origin / warehouse for each approved SKU and destination.
- Carrier service, rate, currency, delivery estimate and tracking availability.
- Product-specific restrictions and excluded postal / ZIP codes.
- Whether duties, customs brokerage and import taxes are prepaid (DDP) or payable by the customer (DAP); disclose this clearly before payment.
- A returns address and practical return / damaged-item process for both markets.
- Final landed cost and margin in the actual checkout currency.

The current PayPal shared module uses CAD for all orders. US-market checkout must not be advertised as USD until multi-currency pricing, totals, tax and PayPal order creation are implemented and tested end-to-end. Do not merely change the currency label in the UI.

## Catalogue and fulfillment hold
The six products currently shown in `src/App.jsx` and `functions/_shared/paypal.js` are demo catalogue entries, not verified supplier listings. Do not accept payment for them.

For every product, confirm supplier product and variant IDs, SKU, stock, exact product specifications, approved product imagery, shipping cost and origin, delivery estimate, sample quality, returns and final landed cost.

For cosmetics, verify the complete ingredient list, product classification, applicable Canadian notification and labelling requirements, and any applicable US cosmetic requirements before listing. A CJ search result is a sourcing lead, not compliance approval or proof of inventory.

## Payment and security hold
Keep all three server-side gates false until the following are complete:
- `STORE_CHECKOUT_ENABLED`
- `STORE_SHIPPING_CONFIGURED`
- `STORE_TAX_CONFIGURED`

Keep `VITE_CHECKOUT_ENABLED` false until sandbox checkout has passed. Keep PayPal in sandbox. Never put CJ or PayPal secrets in frontend code, Vite variables, source control, or chat.

Before live payments, implement and test server-side order records, authoritative server-side prices, shipping and tax totals, verified PayPal capture, duplicate-capture protection, order-to-CJ fulfillment handling, failure recovery, refunds and customer notifications. A successful PayPal capture alone does not submit a CJ fulfillment order.

## Current status
This file records the owner's selected markets, British Columbia home-based online operating model, expected first-year sales estimate, no sales in the previous 12 months, and tax-registration answer. The owner appears likely to meet key BC PST small-seller conditions, subject to confirming product eligibility and all other statutory conditions. GST/HST and US state sales-tax obligations remain separate checks. This file does not configure Cloudflare shipping rates, register the business for tax, configure tax calculation, verify suppliers, or make checkout live.
