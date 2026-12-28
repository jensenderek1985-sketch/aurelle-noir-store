# AURELLE NOIR project instructions

## Project and deployment
- This is the AURELLE NOIR storefront.
- The app is a Vite + React project. Install dependencies with `npm install`, run checks with `npm run lint`, and build with `npm run build`.
- Cloudflare Pages build output is `dist`. Cloudflare Pages Functions live in `/functions`.
- Keep the existing Cloudflare Pages deployment as the production target. Do not switch this project back to Netlify.
- Work on a feature branch, inspect the diff, run lint/build, and only merge or deploy after the owner approves.

## Cloudflare
- Use the Cloudflare MCP server configured in `.vscode/mcp.json` for Cloudflare account and Pages operations.
- Use Cloudflare Skills for current platform-specific guidance. Install them in this workspace with `npx skills add https://github.com/cloudflare/skills`.
- Use the existing Wrangler configuration if one is present; otherwise confirm the Pages project settings before changing deployment configuration.
- Prefer least-privilege Cloudflare OAuth permissions. Never create or delete production resources without explicit approval.

## CJdropshipping and store safety
- CJ API credentials and store admin tokens are secrets. Never commit them, print them, place them in frontend code, or expose them in logs.
- Store server-side credentials as Cloudflare Worker/Pages secrets (for example, `CJ_API_KEY` and `STORE_ADMIN_TOKEN`) only after confirming the correct production project and environment.
- Never ask the owner to paste API keys into chat or commit them to GitHub.
- Keep demo catalogue data clearly separate from live CJdropshipping inventory. Do not claim products, stock, shipping rates, or fulfilment are live until the CJ integration has been authenticated and tested.
- Keep live checkout/payment processing disabled until product data, shipping, taxes, policies, and the payment provider have been verified end to end.
- Do not invent product prices, delivery estimates, legal policies, or payment status. Flag missing information for owner review.

## General
- Preserve the existing design and working behavior unless a change is needed for an approved task.
- Validate changes with lint and production build. Report exact results and any remaining manual authorization steps.
