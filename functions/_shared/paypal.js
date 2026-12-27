export const CURRENCY = 'CAD'

export const CATALOG = {
  1: { name: 'Velvet Cleansing Balm', price: 34 },
  2: { name: 'Midnight Renewal Serum', price: 58 },
  3: { name: 'Cloud Veil Moisturizer', price: 46 },
  4: { name: 'Satin Glow Body Oil', price: 39 },
  5: { name: 'Noir Ritual Candle', price: 32 },
  6: { name: 'Silk Sleep Set', price: 44 },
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
