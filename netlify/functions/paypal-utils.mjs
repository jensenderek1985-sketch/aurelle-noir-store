export const CURRENCY = 'CAD'

export const CATALOG = {
  1: { name: 'Lumière Vitamin C Serum', price: 52 },
  2: { name: 'Barrier Repair Peptide Cream', price: 48 },
  3: { name: 'Cloudmilk Cleansing Oil', price: 36 },
  4: { name: 'Satin Glow Body Oil', price: 39 },
  5: { name: 'Rose Quartz Eye Cream', price: 42 },
  6: { name: 'Silk Touch Sleep Mask', price: 29 },
}

export function json(statusCode, body) {
  return { statusCode, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) }
}

export function paypalBaseUrl() {
  return process.env.PAYPAL_ENVIRONMENT === 'live' || process.env.PAYPAL_ENV === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com'
}

export async function getPayPalAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET
  if (!clientId || !clientSecret) throw new Error('PayPal credentials are not configured in Netlify.')
  const credentials = Buffer.from(clientId + ':' + clientSecret).toString('base64')
  const response = await fetch(paypalBaseUrl() + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + credentials, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  })
  const data = await response.json()
  if (!response.ok || !data.access_token) throw new Error('PayPal authentication failed. Check the Netlify credentials and environment.')
  return data.access_token
}
