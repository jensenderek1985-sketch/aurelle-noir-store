const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
})

const paypalBase = () => process.env.PAYPAL_ENVIRONMENT === 'live'
  ? 'https://api-m.paypal.com'
  : 'https://api-m.sandbox.paypal.com'

async function getAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID
  const secret = process.env.PAYPAL_CLIENT_SECRET
  if (!clientId || !secret) throw new Error('PayPal is not configured yet.')
  const credentials = Buffer.from(clientId + ':' + secret).toString('base64')
  const response = await fetch(paypalBase() + '/v1/oauth2/token', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + credentials,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })
  const data = await response.json()
  if (!response.ok || !data.access_token) throw new Error('Unable to connect to PayPal.')
  return data.access_token
}

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed.' })
  try {
    const { orderId } = JSON.parse(event.body || '{}')
    if (typeof orderId !== 'string' || !/^[A-Z0-9-]{8,80}$/i.test(orderId)) {
      return json(400, { error: 'A valid PayPal order reference is required.' })
    }
    const accessToken = await getAccessToken()
    const response = await fetch(paypalBase() + '/v2/checkout/orders/' + encodeURIComponent(orderId) + '/capture', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + accessToken,
        'Content-Type': 'application/json',
        'PayPal-Request-Id': 'capture-' + orderId,
      },
    })
    const capture = await response.json()
    if (!response.ok || capture.status !== 'COMPLETED') {
      console.error('PayPal capture was not completed:', capture)
      return json(502, { error: 'Payment could not be confirmed. Please contact support before retrying.' })
    }
    return json(200, { status: capture.status, orderId: capture.id })
  } catch (error) {
    console.error('Payment capture error:', error)
    return json(500, { error: error.message || 'Payment confirmation failed.' })
  }
}
