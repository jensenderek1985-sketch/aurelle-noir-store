const products = {
  1: { name: 'Noir Silk Gown', price: 890 },
  2: { name: 'Sculpted Wool Coat', price: 1240 },
  3: { name: 'Pearl Column Dress', price: 760 },
  4: { name: 'Midnight Tailleur', price: 980 },
}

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
  if (!clientId || !secret) throw new Error('PayPal is not configured yet. Please try again later.')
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
    const payload = JSON.parse(event.body || '{}')
    if (!Array.isArray(payload.items) || payload.items.length < 1 || payload.items.length > 30) {
      return json(400, { error: 'Your bag is empty or contains too many items.' })
    }

    const quantities = new Map()
    for (const item of payload.items) {
      const id = Number(item.id)
      const quantity = Number(item.quantity)
      if (!products[id] || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        return json(400, { error: 'One or more items in your bag are invalid.' })
      }
      quantities.set(id, (quantities.get(id) || 0) + quantity)
    }

    const items = [...quantities.entries()].map(([id, quantity]) => ({
      name: products[id].name,
      quantity: String(quantity),
      unit_amount: { currency_code: 'CAD', value: products[id].price.toFixed(2) },
    }))
    const total = [...quantities.entries()].reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0)
    const origin = process.env.URL || process.env.DEPLOY_PRIME_URL || 'https://aurelle-noir-store.netlify.app'
    const accessToken = await getAccessToken()
    const response = await fetch(paypalBase() + '/v2/checkout/orders', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + accessToken,
        'Content-Type': 'application/json',
        'PayPal-Request-Id': Date.now().toString(36) + '-' + Math.random().toString(36).slice(2),
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{
          description: 'Aurelle Noir order',
          amount: {
            currency_code: 'CAD',
            value: total.toFixed(2),
            breakdown: { item_total: { currency_code: 'CAD', value: total.toFixed(2) } },
          },
          items,
        }],
        application_context: {
          brand_name: 'AURELLE NOIR',
          user_action: 'PAY_NOW',
          return_url: origin + '/?paypal=return&token={token}',
          cancel_url: origin + '/?paypal=cancel',
        },
      }),
    })
    const order = await response.json()
    if (!response.ok) {
      console.error('PayPal order creation failed:', order)
      return json(502, { error: 'PayPal could not create your order. Please try again.' })
    }
    const approvalUrl = order.links?.find((link) => link.rel === 'approve')?.href
    if (!approvalUrl) return json(502, { error: 'PayPal did not provide a checkout link.' })
    return json(200, { orderId: order.id, approvalUrl })
  } catch (error) {
    console.error('Checkout error:', error)
    return json(500, { error: error.message || 'Checkout is temporarily unavailable.' })
  }
}
