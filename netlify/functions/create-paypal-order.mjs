import { CATALOG, CURRENCY, getPayPalAccessToken, json, paypalBaseUrl } from './paypal-utils.mjs'

export default async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' })
  try {
    if (process.env.STORE_CHECKOUT_ENABLED !== 'true' || process.env.STORE_SHIPPING_CONFIGURED !== 'true' || process.env.STORE_TAX_CONFIGURED !== 'true') {
      return json(503, { error: 'Checkout is paused until shipping, taxes and fulfillment are configured.' })
    }
    const body = JSON.parse(event.body || '{}')
    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 20) {
      return json(400, { error: 'Your shopping bag is empty or invalid.' })
    }

    const items = body.items.map(({ id, quantity }) => {
      const product = CATALOG[Number(id)]
      const qty = Number(quantity)
      if (!product || !Number.isInteger(qty) || qty < 1 || qty > 10) throw new Error('A product or quantity in your bag is invalid.')
      return { name: product.name, unit_amount: { currency_code: CURRENCY, value: product.price.toFixed(2) }, quantity: String(qty), category: 'PHYSICAL_GOODS' }
    })
    const total = body.items.reduce((sum, item) => sum + CATALOG[Number(item.id)].price * Number(item.quantity), 0)
    const siteUrl = process.env.URL || process.env.DEPLOY_PRIME_URL
    if (!siteUrl) throw new Error('The Netlify site URL is not configured.')
    const accessToken = await getPayPalAccessToken()
    const response = await fetch(paypalBaseUrl() + '/v2/checkout/orders', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + accessToken, 'Content-Type': 'application/json', 'PayPal-Request-Id': crypto.randomUUID() },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{
          description: 'Aurelle Noir order',
          amount: {
            currency_code: CURRENCY,
            value: total.toFixed(2),
            breakdown: { item_total: { currency_code: CURRENCY, value: total.toFixed(2) } },
          },
          items,
        }],
        application_context: {
          brand_name: 'Aurelle Noir',
          user_action: 'PAY_NOW',
          return_url: siteUrl + '/?paypal=return',
          cancel_url: siteUrl + '/?paypal=cancel',
        },
      }),
    })
    const data = await response.json()
    if (!response.ok) return json(502, { error: data.message || 'PayPal could not create the order.' })
    const approvalUrl = data.links?.find((link) => link.rel === 'approve')?.href
    if (!approvalUrl) return json(502, { error: 'PayPal did not provide an approval link.' })
    return json(200, { orderId: data.id, approvalUrl })
  } catch (error) {
    return json(400, { error: error.message || 'Unable to start PayPal checkout.' })
  }
}
