import { useEffect, useState } from 'react'
import './App.css'

const formatPrice = (amount) => new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 2 }).format(amount)

const products = [
  {
    id: 1,
    name: 'Noir Silk Gown',
    category: 'Evening',
    price: 890,
    image: '/images/gown.svg',
  },
  {
    id: 2,
    name: 'Sculpted Wool Coat',
    category: 'Outerwear',
    price: 1240,
    image: '/images/coat.svg',
  },
  {
    id: 3,
    name: 'Pearl Column Dress',
    category: 'Signature',
    price: 760,
    image: '/images/dress.svg',
  },
  {
    id: 4,
    name: 'Midnight Tailleur',
    category: 'Ready to Wear',
    price: 980,
    image: '/images/tailleur.svg',
  },
]

function Icon({ name, size = 20 }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></>,
    bag: <><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
    menu: <><path d="M3 6h18M3 12h18M3 18h18"/></>,
    close: <><path d="m5 5 14 14M19 5 5 19"/></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5"/></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function App() {
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [checkoutStatus, setCheckoutStatus] = useState('')
  const [checkoutBusy, setCheckoutBusy] = useState(false)

  useEffect(() => {
    try {
      const savedCart = window.localStorage.getItem('aurelle-noir-cart')
      if (savedCart) setCart(JSON.parse(savedCart))
    } catch {
      window.localStorage.removeItem('aurelle-noir-cart')
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem('aurelle-noir-cart', JSON.stringify(cart))
  }, [cart])

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category}`.toLowerCase().includes(searchTerm.trim().toLowerCase())
  )

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const orderId = params.get('token')
    if (params.get('paypal') === 'return' && orderId) {
      setCheckoutStatus('Confirming your PayPal payment…')
      fetch('/.netlify/functions/capture-paypal-order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId }) })
        .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Payment capture failed'); return data })
        .then(() => { setCart([]); setCartOpen(false); setCheckoutStatus('Payment successful. Thank you for your order!') })
        .catch((error) => setCheckoutStatus(error.message || 'We could not confirm the payment. Please contact support.'))
        .finally(() => { window.history.replaceState({}, '', window.location.pathname) })
    } else if (params.get('paypal') === 'cancel') {
      setCheckoutStatus('Payment was cancelled. Your bag is still saved.')
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = cartOpen || menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [cartOpen, menuOpen])

  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id)
      return existing
        ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { ...product, quantity: 1 }]
    })
  }

  const removeFromCart = (id) => setCart((current) => current.filter((item) => item.id !== id))
  const changeQuantity = (id, amount) => setCart((current) => current
    .map((item) => item.id === id ? { ...item, quantity: item.quantity + amount } : item)
    .filter((item) => item.quantity > 0))
  const beginCheckout = async () => {
    if (!cart.length || checkoutBusy) return
    setCheckoutBusy(true)
    setCheckoutStatus('Connecting to PayPal…')
    try {
      const response = await fetch('/.netlify/functions/create-paypal-order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: cart.map(({ id, quantity }) => ({ id, quantity })) }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not start checkout')
      if (!data.approvalUrl) throw new Error('PayPal did not return an approval link')
      window.location.assign(data.approvalUrl)
    } catch (error) {
      setCheckoutStatus(error.message || 'Checkout is temporarily unavailable.')
      setCheckoutBusy(false)
    }
  }

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div className="store">
      <div className="announcement">Complimentary delivery and returns on all orders</div>

      <header className="header">
        <button className="icon-button menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Icon name="menu" /></button>
        <nav className="nav nav-left" aria-label="Primary">
          <a href="#new">New Arrivals</a>
          <a href="#collection">Collections</a>
          <a href="#maison">The Maison</a>
        </nav>
        <a className="brand" href="#" aria-label="Aurelle Noir home">
          <span>AURELLE</span>
          <small>NOIR</small>
        </a>
        <nav className="nav nav-right" aria-label="Utilities">
          <button className="text-button">Enquire</button>
          <button className="icon-button" onClick={() => setSearchOpen((open) => !open)} aria-label={searchOpen ? "Close search" : "Open search"} aria-expanded={searchOpen}><Icon name="search" /></button>
          <button className="bag-button" onClick={() => setCartOpen(true)} aria-label={`Shopping bag with ${cartCount} items`}>
            <Icon name="bag" />
            <span>{cartCount}</span>
          </button>
        </nav>
      </header>

      {searchOpen && <form className="search-panel" onSubmit={(event) => { event.preventDefault(); document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }) }}>
        <label htmlFor="product-search">Search the collection</label>
        <input id="product-search" autoFocus value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search pieces or categories" />
        <button type="button" className="icon-button" onClick={() => { setSearchOpen(false); setSearchTerm('') }} aria-label="Close search"><Icon name="close" /></button>
      </form>}
      {checkoutStatus && cart.length === 0 && <div className="checkout-alert" role="status">{checkoutStatus}</div>}
      <main>
        <section className="hero-section" id="new">
          <img
            className="hero-image"
            src="/images/hero.svg"
            alt="Model wearing an elegant black evening gown"
          />
          <div className="hero-overlay" />
          <div className="hero-copy">
            <p className="eyebrow">The Winter Edition · 2026</p>
            <h1>After<br />Dark</h1>
            <a className="hero-link" href="#collection">Discover the collection <Icon name="arrow" /></a>
          </div>
          <div className="hero-index"><span>01</span><i /><span>04</span></div>
        </section>

        <section className="collection" id="collection">
          <div className="section-heading">
            <div>
              <p className="eyebrow dark">The Selection</p>
              <h2>New Icons</h2>
            </div>
            <a href="#collection">View all <Icon name="arrow" /></a>
          </div>

          <div className="product-grid">
            {filteredProducts.map((product, index) => (
              <article className="product-card" key={product.id}>
                <div className="product-image-wrap">
                  <img src={product.image} alt={product.name} />
                  {index === 0 && <span className="product-tag">Exclusive</span>}
                  <button className="quick-add" onClick={() => addToCart(product)}>Add to bag</button>
                </div>
                <div className="product-meta">
                  <div>
                    <p>{product.category}</p>
                    <h3>{product.name}</h3>
                  </div>
                  <span>{formatPrice(product.price)}</span>
                </div>
              </article>
            ))}
            {filteredProducts.length === 0 && <p className="no-results">No pieces match that search. Try another name or category.</p>}
          </div>
        </section>

        <section className="maison" id="maison">
          <div className="maison-image">
            <img src="/images/atelier.svg" alt="Aurelle Noir atelier" />
          </div>
          <div className="maison-copy">
            <p className="eyebrow dark">The Maison</p>
            <h2>Designed with intention.<br />Made with reverence.</h2>
            <p>Every Aurelle piece begins in our atelier, where form, fabric and feeling become one. Crafted in limited numbers, for a lifetime of moments.</p>
            <a href="#maison">Our story <Icon name="arrow" /></a>
          </div>
        </section>
      </main>

      <footer>
        <a className="brand footer-brand" href="#"><span>AURELLE</span><small>NOIR</small></a>
        <p>Paris · London · New York</p>
        <p>© 2026 Aurelle Noir</p>
      </footer>

      {cartOpen && <button className="backdrop" onClick={() => setCartOpen(false)} aria-label="Close bag" />}
      <aside className={`cart-drawer ${cartOpen ? 'open' : ''}`} aria-hidden={!cartOpen}>
        <div className="drawer-header">
          <h2>Shopping Bag <span>({cartCount})</span></h2>
          <button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><Icon name="close" /></button>
        </div>
        <div className="cart-items">
          {cart.length === 0 ? (
            <p className="empty-bag">Your bag is currently empty.</p>
          ) : cart.map((item) => (
            <div className="cart-item" key={item.id}>
              <img src={item.image} alt="" />
              <div>
                <p>{item.category}</p>
                <h3>{item.name}</h3>
                <div className="quantity-control"><button onClick={() => changeQuantity(item.id, -1)} aria-label={`Decrease ${item.name} quantity`}>−</button><span>Qty {item.quantity}</span><button onClick={() => changeQuantity(item.id, 1)} aria-label={`Increase ${item.name} quantity`}>+</button></div>
                <button onClick={() => removeFromCart(item.id)}>Remove</button>
              </div>
              <strong>{formatPrice(item.price * item.quantity)}</strong>
            </div>
          ))}
        </div>
        {cart.length > 0 && (
          <div className="cart-footer">
            <div><span>Subtotal</span><strong>{formatPrice(total)}</strong></div>
            <p className="checkout-note">Prices are in CAD. Taxes, if applicable, are not included in this subtotal.</p>
            {checkoutStatus && <p className="checkout-note" role="status">{checkoutStatus}</p>}
            <button className="checkout" onClick={beginCheckout} disabled={checkoutBusy}>{checkoutBusy ? 'Connecting…' : 'Continue with PayPal'}</button>
          </div>
        )}
      </aside>

      {menuOpen && <button className="backdrop" onClick={() => setMenuOpen(false)} aria-label="Close menu" />}
      <aside className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        <div className="drawer-header">
          <a className="brand" href="#"><span>AURELLE</span><small>NOIR</small></a>
          <button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><Icon name="close" /></button>
        </div>
        <nav>
          <a href="#new" onClick={() => setMenuOpen(false)}>New Arrivals</a>
          <a href="#collection" onClick={() => setMenuOpen(false)}>Collections</a>
          <a href="#maison" onClick={() => setMenuOpen(false)}>The Maison</a>
        </nav>
      </aside>
    </div>
  )
}

export default App
