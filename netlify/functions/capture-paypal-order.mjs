import { getPayPalAccessToken, json, paypalBaseUrl } from './paypal-utils.mjs'

export default async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' })
  try {
    if (process.env.STORE_CHECKOUT_ENABLED !== 'true' || process.env.STORE_SHIPPING_CONFIGURED !== 'true' || process.env.STORE_TAX_CONFIGURED !== 'true') {
      return json(503, { error: 'Payment capture is paused until shipping, taxes and fulfillment are configured.' })
    }
    const { orderId } = JSON.parse(event.body || '{}')
    if (typeof orderId !== 'string' || !/^[A-Z0-9-]{8,80}$/i.test(orderId)) return json(400, { error: 'Invalid PayPal order reference.' })
    const accessToken = await getPayPalAccessToken()
    const response = await fetch(paypalBaseUrl() + '/v2/checkout/orders/' + encodeURIComponent(orderId) + '/capture', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + accessToken, 'Content-Type': 'application/json', 'PayPal-Request-Id': 'capture-' + orderId },
    })
    const data = await response.json()
    if (!response.ok) return json(502, { error: data.message || 'PayPal could not capture this payment.' })
    const capture = data.purchase_units?.[0]?.payments?.captures?.[0]
    if (data.status !== 'COMPLETED' || capture?.status !== 'COMPLETED') return json(409, { error: 'PayPal has not confirmed a completed payment.' })
    return json(200, { status: 'COMPLETED', orderId: data.id, captureId: capture.id })
  } catch (error) {
    return json(400, { error: error.message || 'Unable to confirm the PayPal payment.' })
  }
}
