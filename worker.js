import { onRequestPost as cjPost, onRequest as cjRequest } from './functions/api/cj-product-search.js'
import { onRequestPost as createPayPalOrder } from './functions/api/create-paypal-order.js'
import { onRequestPost as capturePayPalOrder } from './functions/api/capture-paypal-order.js'
import { json } from './functions/_shared/paypal.js'

const apiRoutes = {
  '/api/cj-product-search': { POST: cjPost, other: cjRequest },
  '/api/create-paypal-order': { POST: createPayPalOrder },
  '/api/capture-paypal-order': { POST: capturePayPalOrder },
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)

    if (url.pathname.startsWith('/api/')) {
      const route = apiRoutes[url.pathname]
      if (!route) return json(404, { error: 'API route not found.' })

      const handler = route[request.method] || route.other
      if (!handler) return json(405, { error: 'Method not allowed.' })

      try {
        return await handler({
          request,
          env,
          params: {},
          data: {},
          waitUntil: ctx.waitUntil.bind(ctx),
          passThroughOnException: ctx.passThroughOnException.bind(ctx),
        })
      } catch {
        return json(500, { error: 'The store API encountered an unexpected error.' })
      }
    }

    return env.ASSETS.fetch(request)
  },
}
