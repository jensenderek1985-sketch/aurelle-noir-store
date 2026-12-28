export const CURRENCY = 'CAD'

export const CATALOG = {
  1: { name: 'Lumière Vitamin C Serum', price: 52 },
  2: { name: 'Barrier Repair Peptide Cream', price: 48 },
  3: { name: 'Cloudmilk Cleansing Oil', price: 36 },
  4: { name: 'Rose Quartz Eye Cream', price: 42 },
  5: { name: 'Satin Glow Body Oil', price: 39 },
  6: { name: 'Silk Touch Sleep Mask', price: 29 },
}

export function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

export function checkoutConfigured(env) {
  return env.STORE_CHECKOUT_ENABLED === 'true'
    && env.STORE_SHIPPING_CONFIGURED === 'true'
    && env.STORE_TAX_CONFIGURED === 'true'
}

export function paypalBaseUrl(env) {
  return env.PAYPAL_ENVIRONMENT === 'live' || env.PAYPAL_ENV === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com'
}

export async function getPayPalAccessToken(env) {
  const clientId = env.PAYPAL_CLIENT_ID
  const clientSecret = env.PAYPAL_CLIENT_SECRET
  if (!clientId || !clientSecret) throw new Error('PayPal credentials are not configured in Cloudflare.')
  const credentials = btoa(clientId + ':' + clientSecret)
  const response = await fetch(paypalBaseUrl(env) + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + credentials, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  })
  const data = await response.json()
  if (!response.ok || !data.access_token) throw new Error('PayPal authentication failed. Check the Cloudflare secrets and environment.')
  return data.access_token
}
