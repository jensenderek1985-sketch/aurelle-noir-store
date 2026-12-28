import { json } from '../_shared/paypal.js'

const CJ_BASE_URL = 'https://developers.cjdropshipping.com/api2.0/v1'
let tokenCache = null

async function getCJAccessToken(env) {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 60_000) return tokenCache.value
  if (!env.CJ_API_KEY) throw new Error('CJ_API_KEY is not configured in Cloudflare.')

  const response = await fetch(CJ_BASE_URL + '/authentication/getAccessToken', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey: env.CJ_API_KEY }),
  })
  const payload = await response.json()
  if (!response.ok || ![0, 200].includes(Number(payload.code)) || !payload.data?.accessToken) {
    throw new Error('CJ authentication failed. Check the API key in Cloudflare.')
  }
  const expiry = Date.parse(payload.data.accessTokenExpiryDate)
  tokenCache = {
    value: payload.data.accessToken,
    expiresAt: Number.isFinite(expiry) ? expiry : Date.now() + 60 * 60 * 1000,
  }
  return tokenCache.value
}

export async function onRequestPost({ request, env }) {
  const adminTokens = [env.STORE_ADMIN_TOKEN, env.ADMIN_API_TOKEN, env.ADMIN_SECRET].filter(Boolean)
  const suppliedToken = request.headers.get('x-store-admin-token')
  if (!adminTokens.length || !suppliedToken || !adminTokens.some((token) => suppliedToken === token)) {
    return json(401, { error: 'Access denied. Enter the private STORE_ADMIN_TOKEN configured in Cloudflare. This is not your CJ_API_KEY. If the admin token is not configured, add it as a Cloudflare secret first.' })
  }

  try {
    const body = await request.json()
    const keyword = typeof body.keyword === 'string' ? body.keyword.trim() : ''
    const page = Number(body.page || 1)
    const size = Number(body.size || 20)
    const destinationCountry = typeof body.destinationCountry === 'string' ? body.destinationCountry.toUpperCase() : 'CA'
    if (!['CA', 'US'].includes(destinationCountry)) {
      return json(400, { error: 'Destination country must be CA or US.' })
    }
    if (keyword.length < 2 || keyword.length > 60) {
      return json(400, { error: 'Enter a search keyword between 2 and 60 characters.' })
    }
    if (!Number.isInteger(page) || page < 1 || page > 1000 || !Number.isInteger(size) || size < 1 || size > 20) {
      return json(400, { error: 'Invalid page or page size.' })
    }

    const accessToken = await getCJAccessToken(env)
    const query = new URLSearchParams({
      keyWord: keyword, page: String(page), size: String(size),
      countryCode: destinationCountry, verifiedWarehouse: '1', startWarehouseInventory: '1',
    })
    const response = await fetch(CJ_BASE_URL + '/product/listV2?' + query.toString(), {
      headers: { 'CJ-Access-Token': accessToken },
    })
    const payload = await response.json()
    if (!response.ok || ![0, 200].includes(Number(payload.code))) {
      return json(502, { error: 'CJ product search failed. Try again or check the CJ API account.' })
    }

    const content = payload.data?.content || []
    const products = content.flatMap((group) => group.productList || []).map((product) => ({
      cjProductId: product.id, sku: product.sku, name: product.nameEn,
      image: product.bigImage, priceUsd: product.sellPrice,
      discountedPriceUsd: product.nowPrice || product.discountPrice,
      verifiedInventory: product.totalVerifiedInventory ?? product.warehouseInventoryNum,
      category: product.threeCategoryName || '', source: 'CJdropshipping', reviewStatus: 'pending',
    }))
    return json(200, {
      source: 'CJdropshipping', destinationCountry, currency: 'USD',
      page, totalPages: payload.data?.totalPages || 0,
      totalRecords: payload.data?.totalRecords || 0, products,
      note: 'Search results are sourcing candidates only. Verify ingredients, Canadian labelling, product claims, shipping and final landed cost before publishing.',
    })
  } catch (error) {
    return json(500, { error: error.message || 'Unable to search CJ products.' })
  }
}

export async function onRequest({ request }) {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' })
  return json(405, { error: 'Method not allowed' })
}
