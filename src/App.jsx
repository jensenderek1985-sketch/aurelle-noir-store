import { useEffect, useMemo, useState } from 'react'
import './App.css'

const money = (value) => new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(value)

const products = [
  { id: 1, name: 'Lumière Vitamin C Serum', category: 'Skincare', price: 52, compareAt: 62, tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=85', description: 'A lightweight daily serum for a simple, fresh-feeling skincare ritual. Apply as directed after cleansing.', size: '30 ml' },
  { id: 2, name: 'Barrier Repair Peptide Cream', category: 'Skincare', price: 48, tag: 'New', image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=900&q=85', description: 'A silky-feel face cream made for a comforting morning or evening routine. Apply to clean skin as directed.', size: '50 ml' },
  { id: 3, name: 'Cloudmilk Cleansing Oil', category: 'Skincare', price: 36, image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85', description: 'A gentle-feel first cleanse to help lift away the day. Massage onto dry skin and rinse as directed.', size: '100 ml' },
  { id: 4, name: 'Rose Quartz Eye Cream', category: 'Skincare', price: 42, image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85', description: 'A considered finishing step for your daily skincare ritual. Apply a small amount around the eye area as directed.', size: '15 ml' },
  { id: 5, name: 'Satin Glow Body Oil', category: 'Body care', price: 39, tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=85', description: 'A lightweight body oil for a soft, luminous-looking finish. Smooth over damp skin after bathing.', size: '100 ml' },
  { id: 6, name: 'Silk Touch Sleep Mask', category: 'Accessories', price: 29, image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=85', description: 'A simple bedtime accessory to bring a little polish to your wind-down routine.', size: 'One size' },
]

const categories = ['All', 'Skincare', 'Body care', 'Self care', 'Accessories']

function Icon({ name, size = 20 }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></>,
    bag: <><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
    menu: <><path d="M3 6h18M3 12h18M3 18h18"/></>,
    close: <><path d="m5 5 14 14M19 5 5 19"/></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function App() {
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState(null)
  const [checkoutStatus, setCheckoutStatus] = useState('')
  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [sourcingOpen, setSourcingOpen] = useState(new URLSearchParams(window.location.search).get('sourcing') === '1')
  const [adminToken, setAdminToken] = useState('')
  const [cjKeyword, setCjKeyword] = useState('serum')
  const [cjCountry, setCjCountry] = useState('CA')
  const [cjResults, setCjResults] = useState([])
  const [cjStatus, setCjStatus] = useState('')
  const [cjBusy, setCjBusy] = useState(false)
  const checkoutEnabled = import.meta.env.VITE_CHECKOUT_ENABLED === 'true'

  useEffect(() => {
    try {
      const saved = localStorage.getItem('aurelle-noir-cart')
      if (saved) setCart(JSON.parse(saved))
    } catch { localStorage.removeItem('aurelle-noir-cart') }
  }, [])
  useEffect(() => { localStorage.setItem('aurelle-noir-cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const orderId = params.get('token')
    if (params.get('paypal') === 'return' && orderId) {
      setCheckoutStatus('Confirming your payment…')
      fetch('/api/capture-paypal-order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId }) })
        .then(async (r) => { const data = await r.json(); if (!r.ok) throw new Error(data.error || 'Payment confirmation failed'); return data })
        .then(() => { setCart([]); setCheckoutStatus('Payment confirmed. Thank you for shopping AURELLE NOIR.') })
        .catch((e) => setCheckoutStatus(e.message))
        .finally(() => window.history.replaceState({}, '', window.location.pathname))
    } else if (params.get('paypal') === 'cancel') {
      setCheckoutStatus('Checkout was cancelled. Your bag is still saved.')
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])
  useEffect(() => {
    if (sourcingOpen) document.getElementById('sourcing-workspace')?.scrollIntoView({ behavior: 'smooth' })
  }, [sourcingOpen])
  useEffect(() => {
    document.body.style.overflow = cartOpen || menuOpen || !!selected ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [cartOpen, menuOpen, selected])

  const visibleProducts = useMemo(() => products.filter((p) => (category === 'All' || p.category === category) && (p.name + ' ' + p.category).toLowerCase().includes(searchTerm.trim().toLowerCase())), [category, searchTerm])
  const count = cart.reduce((n, item) => n + item.quantity, 0)
  const total = cart.reduce((n, item) => n + item.price * item.quantity, 0)

  const addToCart = (product) => {
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id)
      return existing ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...items, { ...product, quantity: 1 }]
    })
    setSelected(null)
    setCartOpen(true)
  }
  const changeQuantity = (id, amount) => setCart((items) => items.map((item) => item.id === id ? { ...item, quantity: item.quantity + amount } : item).filter((item) => item.quantity > 0))
  const searchCJ = async (event) => {
    event.preventDefault()
    if (!adminToken.trim() || cjKeyword.trim().length < 2 || cjBusy) return
    setCjBusy(true); setCjStatus('Searching verified CJ inventory…'); setCjResults([])
    try {
      const response = await fetch('/api/cj-product-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-store-admin-token': adminToken },
        body: JSON.stringify({ keyword: cjKeyword.trim(), destinationCountry: cjCountry, page: 1, size: 20 }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'CJ search failed')
      setCjResults(data.products || [])
      setCjStatus((data.products || []).length ? 'Found ' + data.products.length + ' candidates for ' + cjCountry + '. Review each before publishing.' : 'No matching products returned. Try another keyword.')
    } catch (error) {
      setCjStatus(error.message || 'Unable to search CJdropshipping.')
    } finally { setCjBusy(false) }
  }

  const checkout = async () => {
    if (!cart.length || checkoutBusy) return
    setCheckoutBusy(true); setCheckoutStatus('Connecting to PayPal…')
    try {
      const response = await fetch('/api/create-paypal-order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: cart.map(({ id, quantity }) => ({ id, quantity })) }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Checkout could not start')
      if (!data.approvalUrl) throw new Error('PayPal did not return a checkout link')
      window.location.assign(data.approvalUrl)
    } catch (error) { setCheckoutStatus(error.message || 'Checkout is unavailable right now.'); setCheckoutBusy(false) }
  }

  return (
    <div className="store">
      <div className="announcement">A little ritual. A lasting feeling. <span>Thoughtful beauty and self-care essentials</span></div>
      <header className="header">
        <button className="icon-button menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Icon name="menu"/></button>
        <nav className="nav nav-left" aria-label="Main navigation"><a href="#shop">Shop all</a><a href="#story">Our philosophy</a><a href="#ritual">The ritual</a></nav>
        <a className="brand" href="#" aria-label="AURELLE NOIR home"><span>AURELLE</span><small>NOIR</small></a>
        <nav className="nav nav-right" aria-label="Shopping tools">
          <button className="text-button" onClick={() => { setSourcingOpen(true); setTimeout(() => document.getElementById('sourcing-workspace')?.scrollIntoView({ behavior: 'smooth' }), 0) }}>Source products</button><button className="text-button" onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}>Explore</button>
          <button className="icon-button" onClick={() => setSearchOpen((v) => !v)} aria-label="Toggle search"><Icon name="search"/></button>
          <button className="bag-button" onClick={() => setCartOpen(true)} aria-label={'Shopping bag, ' + count + ' items'}><Icon name="bag"/><span>{count}</span></button>
        </nav>
      </header>

      {searchOpen && <form className="search-panel" onSubmit={(e) => { e.preventDefault(); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }) }}>
        <label htmlFor="search-products">Find your ritual</label><input id="search-products" autoFocus value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search skincare, body care…" />
        <button className="icon-button" type="button" onClick={() => { setSearchOpen(false); setSearchTerm('') }} aria-label="Close search"><Icon name="close"/></button>
      </form>}
      {checkoutStatus && !cartOpen && <div className="checkout-alert" role="status">{checkoutStatus}</div>}
      {sourcingOpen && <section id="sourcing-workspace" className="collection" aria-label="Private CJ product sourcing" style={{ paddingTop: 28, paddingBottom: 28 }}>
        <div className="section-heading"><div><p className="eyebrow dark">Private sourcing workspace</p><h2>CJdropshipping candidates</h2></div><button className="text-button" onClick={() => setSourcingOpen(false)}>Close</button></div>
        <p>Searches live CJ listings for Canada or the United States. Results are candidates only and are not added to the public shop.</p>
        <form onSubmit={searchCJ} style={{ display: 'grid', gap: 12, maxWidth: 620 }}>
          <label>Private store admin token (not your CJ API key)<input type="password" autoComplete="off" value={adminToken} onChange={(e) => setAdminToken(e.target.value)} placeholder="Enter the STORE_ADMIN_TOKEN from Cloudflare" /><small>Use the separate private token saved in Cloudflare as STORE_ADMIN_TOKEN. Your CJ API key belongs only in Cloudflare and must never be entered here.</small></label>
          <label>Product keyword<input value={cjKeyword} onChange={(e) => setCjKeyword(e.target.value)} minLength={2} maxLength={60} placeholder="e.g. vitamin C serum" /></label>
          <label>Ship to<select value={cjCountry} onChange={(e) => setCjCountry(e.target.value)}><option value="CA">Canada</option><option value="US">United States</option></select></label>
          <button className="checkout" type="submit" disabled={cjBusy || !adminToken.trim() || cjKeyword.trim().length < 2}>{cjBusy ? 'Searching…' : 'Search CJ inventory'}</button>
        </form>
        {cjStatus && <p role="status" style={{ marginTop: 16 }}>{cjStatus}</p>}
        {cjResults.length > 0 && <div className="product-grid" style={{ marginTop: 20 }}>{cjResults.map((item) => <article className="product-card" key={item.cjProductId || item.sku}>
          {item.image && <img src={item.image} alt={item.name || 'CJ product'} loading="lazy" style={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover' }} />}
          <div className="product-meta"><div><p>{item.category || 'CJ candidate'}</p><h3>{item.name || 'Unnamed product'}</h3><small>SKU: {item.sku || 'Not provided'}</small></div><strong>{item.discountedPriceUsd || item.priceUsd || 'Price unavailable'} USD</strong></div>
          <small>Verified inventory reported: {item.verifiedInventory ?? 'Not provided'}</small>
          <p><strong>Pending review.</strong> Confirm ingredients, labels, claims, shipping cost and landed price before publishing.</p>
        </article>)}</div>}
      </section>}

      <main>
        <section className="hero-section">
          <img className="hero-image" src="https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=2200&q=90" alt="Minimal luxury skincare bottles arranged in warm natural light"/>
          <div className="hero-overlay"/>
          <div className="hero-copy"><p className="eyebrow">The art of everyday care</p><h1>Beauty,<br/>in your<br/><em>own</em> time.</h1><p className="hero-subtitle">Thoughtful essentials for the moments<br/>that belong entirely to you.</p><a className="hero-link" href="#shop">Discover the collection <Icon name="arrow"/></a></div>
          <div className="hero-note">AURELLE NOIR · EST. 2026</div>
        </section>

        <section className="intro-strip" id="story"><p>LESS, BUT BETTER.</p><h2>Make space for<br/><i>yourself.</i></h2><span>Considered beauty and self-care essentials, chosen to bring a little intention to the everyday.</span></section>

        <section className="collection" id="shop">
          <div className="section-heading"><div><p className="eyebrow dark">The edit</p><h2>Everyday indulgence</h2></div><span className="product-count">{visibleProducts.length} pieces</span></div>
          <div className="category-row">{categories.map((item) => <button key={item} className={category === item ? 'category active' : 'category'} onClick={() => setCategory(item)}>{item}</button>)}</div>
          <div className="product-grid">
            {visibleProducts.map((product) => <article className="product-card" key={product.id}>
              <button className="product-image-wrap" onClick={() => setSelected(product)} aria-label={'View ' + product.name}>
                <img src={product.image} alt={product.name} loading="lazy"/>{product.tag && <span className="product-tag">{product.tag}</span>}<span className="quick-view">Quick view <Icon name="plus" size={15}/></span>
              </button>
              <div className="product-meta"><div><p>{product.category}</p><h3>{product.name}</h3><small>{product.size}</small></div><strong>{money(product.price)}</strong></div>
              <button className="add-inline" onClick={() => addToCart(product)}>Add to bag <Icon name="arrow" size={15}/></button>
            </article>)}
            {visibleProducts.length === 0 && <p className="no-results">No pieces found. Try a different search.</p>}
          </div>
        </section>

        <section className="ritual" id="ritual"><div className="ritual-photo"><img src="https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1200&q=85" alt="Body oil and self-care essentials"/></div><div className="ritual-copy"><p className="eyebrow dark">A softer kind of luxury</p><h2>Small rituals.<br/><i>Beautifully</i> yours.</h2><p>There is no perfect routine. Just the little things that help you feel more like yourself. Start with one product, take your time, and make the moment your own.</p><a href="#shop">Find your essentials <Icon name="arrow"/></a></div></section>

        <section className="promise"><p className="eyebrow">The AURELLE NOIR promise</p><div className="promise-grid"><div><span>01</span><h3>Thoughtful selection</h3><p>A focused edit of beauty and self-care essentials.</p></div><div><span>02</span><h3>Clear, considered care</h3><p>Useful product details, straightforward pricing and no inflated promises.</p></div><div><span>03</span><h3>Support that listens</h3><p>Questions about an order? Our team is here to help.</p></div></div></section>
      </main>

      <footer className="footer" id="contact"><div className="footer-top"><a className="brand footer-brand" href="#"><span>AURELLE</span><small>NOIR</small></a><p>Beauty for the moments that are yours.</p><span>Customer support details coming soon</span></div><div className="footer-bottom"><span>© 2026 AURELLE NOIR</span><span>Shipping, returns and privacy information will be published before orders open.</span><span>Prices in CAD</span></div><p className="disclaimer">Sample product range and indicative prices for store preview. Supplier details, final product specifications, shipping rates, taxes and policies must be confirmed before launch. Product descriptions are for general information only. Always review ingredients and directions before use.</p></footer>

      {(cartOpen || menuOpen || selected) && <button className="backdrop" onClick={() => { setCartOpen(false); setMenuOpen(false); setSelected(null) }} aria-label="Close overlay"/>}
      <aside className={'cart-drawer ' + (cartOpen ? 'open' : '')} aria-hidden={!cartOpen}>
        <div className="drawer-header"><h2>Your bag <span>({count})</span></h2><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><Icon name="close"/></button></div>
        <div className="cart-items">{cart.length === 0 ? <p className="empty-bag">Your bag is waiting for a little something.</p> : cart.map((item) => <div className="cart-item" key={item.id}><img src={item.image} alt=""/><div><p>{item.category}</p><h3>{item.name}</h3><div className="quantity-control"><button onClick={() => changeQuantity(item.id, -1)} aria-label="Decrease quantity">−</button><span>{item.quantity}</span><button onClick={() => changeQuantity(item.id, 1)} aria-label="Increase quantity">+</button></div></div><strong>{money(item.price * item.quantity)}</strong></div>)}</div>
        {cart.length > 0 && <div className="cart-footer"><div><span>Subtotal</span><strong>{money(total)}</strong></div><p>Checkout is paused while supplier fulfillment, shipping rates, tax settings and store policies are finalized. No orders are being accepted yet.</p>{checkoutStatus && <p role="status">{checkoutStatus}</p>}<button className="checkout" onClick={checkout} disabled={!checkoutEnabled || checkoutBusy}>{checkoutBusy ? 'Connecting…' : checkoutEnabled ? 'Continue with PayPal' : 'Checkout opening soon'}</button><small>PayPal checkout will be enabled after launch checks.</small></div>}
      </aside>
      <aside className={'mobile-menu ' + (menuOpen ? 'open' : '')}><div className="drawer-header"><a className="brand" href="#"><span>AURELLE</span><small>NOIR</small></a><button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><Icon name="close"/></button></div><nav><a href="#shop" onClick={() => setMenuOpen(false)}>Shop all</a><a href="#story" onClick={() => setMenuOpen(false)}>Our philosophy</a><a href="#ritual" onClick={() => setMenuOpen(false)}>The ritual</a><a href="#sourcing-workspace" onClick={(e) => { e.preventDefault(); setSourcingOpen(true); setMenuOpen(false) }}>Private sourcing</a></nav></aside>
      {selected && <div className="product-modal" role="dialog" aria-modal="true" aria-label={selected.name}><button className="modal-close icon-button" onClick={() => setSelected(null)} aria-label="Close product"><Icon name="close"/></button><img src={selected.image} alt={selected.name}/><div className="modal-copy"><p className="eyebrow dark">{selected.category} · {selected.size}</p><h2>{selected.name}</h2><strong>{money(selected.price)}</strong><p>{selected.description}</p><button className="checkout" onClick={() => addToCart(selected)}>Add to bag</button></div></div>}
    </div>
  )
}
export default App
