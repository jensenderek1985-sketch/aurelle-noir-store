export const CURRENCY = 'CAD'

export const CATALOG = {
  1: { name: 'Noir Silk Gown', price: 890 },
  2: { name: 'Sculpted Wool Coat', price: 1240 },
  3: { name: 'Pearl Column Dress', price: 760 },
  4: { name: 'Midnight Tailleur', price: 980 },
}

export function json(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify(body),
  }
}

export function paypalBaseUrl() {
  return process.env.PAYPAL_ENV === 'live'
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
