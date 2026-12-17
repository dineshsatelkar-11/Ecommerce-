import { useState, useEffect } from 'react'
import type { Page } from '../App'
import {
  getOrders, updateOrderStatus, getProducts, saveProducts,
  getShop, saveShop, getOffer, saveOffer, getCustomers, addCustomer, formatPrice, type Order, type Product, type Offer, type Customer,
} from '../lib/store'
import { PRODUCTS, SIZE_OPTIONS, COLOR_OPTIONS } from '../data/products'
import { getDeliveryCharge } from '../lib/store'

const ADMIN_PIN = '9689'

type Props = { onNavigate: (p: Page) => void }

export function Admin({ onNavigate }: Props) {
  const [authed, setAuthed] = useState(false)
  const [pin, setPin] = useState('')
  const [tab, setTab] = useState<'dashboard' | 'orders' | 'products' | 'customers' | 'settings'>('dashboard')
  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [shop, setShop] = useState(getShop())
  const [offer, setOffer] = useState(getOffer())
  const [customers, setCustomers] = useState<Customer[]>([])
  const [newCust, setNewCust] = useState({ name: '', phone: '', city: '' })

  useEffect(() => {
    if (authed) {
      setOrders(getOrders())
      setProducts(getProducts())
      setCustomers(getCustomers())
    }
  }, [authed, tab])

  const login = () => {
    if (pin === ADMIN_PIN) setAuthed(true)
    else alert('Wrong PIN')
  }

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream px-4">
        <div className="bg-white border border-border rounded-2xl p-8 w-full max-w-sm shadow-sm">
          <h1 className="font-serif text-2xl text-center mb-6">Admin Login</h1>
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && login()}
            placeholder="Enter PIN"
            className="w-full border border-border rounded-xl px-4 py-3 mb-4 text-center tracking-widest text-lg"
            maxLength={6}
          />
          <button onClick={login} className="w-full bg-madder text-white py-3 rounded-full font-medium">Unlock</button>
          <button onClick={() => onNavigate({ name: 'home' })} className="w-full text-center text-sm text-ink-muted mt-4">
            ← Back to shop
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-ink text-cream px-4 py-4 flex items-center justify-between">
        <h1 className="font-serif text-xl">Rayansh Admin</h1>
        <button onClick={() => onNavigate({ name: 'home' })} className="text-sm text-cream/70 hover:text-cream">
          Exit admin
        </button>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex gap-2 mb-8">
          {(['dashboard', 'orders', 'products', 'customers', 'settings'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-full text-sm font-medium capitalize ${
                tab === t ? 'bg-madder text-white' : 'bg-white border border-border'
              }`}
            >
              {t}
            </button>
          ))}
        </div>


        {tab === 'dashboard' && (
          <div>
            <h2 className="font-serif text-2xl mb-6">Dashboard</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-white border border-border rounded-xl p-5">
                <p className="text-sm text-ink-muted">Total Orders</p>
                <p className="text-3xl font-semibold mt-1">{orders.length}</p>
              </div>
              <div className="bg-white border border-border rounded-xl p-5">
                <p className="text-sm text-ink-muted">Total Sales</p>
                <p className="text-3xl font-semibold mt-1 text-madder">
                  {formatPrice(orders.reduce((s, o) => s + o.total, 0))}
                </p>
              </div>
              <div className="bg-white border border-border rounded-xl p-5">
                <p className="text-sm text-ink-muted">Pending Orders</p>
                <p className="text-3xl font-semibold mt-1">{orders.filter(o => o.status === 'pending').length}</p>
              </div>
              <div className="bg-white border border-border rounded-xl p-5">
                <p className="text-sm text-ink-muted">Active Products</p>
                <p className="text-3xl font-semibold mt-1">{products.filter(p => p.active).length}</p>
              </div>
            </div>
            <div className="bg-white border border-border rounded-xl p-5">
              <h3 className="font-medium mb-3">Low Stock Products</h3>
              {products.filter(p => (p.stock ?? 0) <= 5 && p.active).length === 0 && (
                <p className="text-ink-muted text-sm">All products have good stock.</p>
              )}
              {products.filter(p => (p.stock ?? 0) <= 5 && p.active).map(p => (
                <div key={p.id} className="flex justify-between py-2 border-b border-border last:border-0 text-sm">
                  <span>{p.name}</span>
                  <span className="text-madder font-medium">{p.stock ?? 0} left</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl mb-4">Orders ({orders.length})</h2>
            {orders.length === 0 && <p className="text-ink-muted">No orders yet.</p>}
            {orders.map((o) => (
              <div key={o.id} className="bg-white border border-border rounded-xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="font-semibold">{o.id}</p>
                    <p className="text-sm text-ink-muted">{new Date(o.createdAt).toLocaleString('en-IN')}</p>
                  </div>
                  <select
                    value={o.status}
                    onChange={(e) => {
                      updateOrderStatus(o.id, e.target.value as Order['status'])
                      setOrders(getOrders())
                    }}
                    className="border border-border rounded-lg px-3 py-1.5 text-sm"
                  >
                    {['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <p className="text-sm"><strong>{o.customer.name}</strong> · {o.customer.phone}</p>
                <p className="text-sm text-ink-muted">{o.customer.address}, {o.customer.pincode}</p>
                <p className="text-sm mt-1">Payment: {o.customer.payment}</p>
                <div className="mt-3 text-sm space-y-1">
                  {o.items.map((i) => (
                    <div key={`${i.productId}-${i.size}`}>
                      {i.name} ({i.size}) × {i.qty} — {formatPrice(i.price * i.qty)}
                    </div>
                  ))}
                </div>
                <p className="font-semibold text-madder mt-2">Total: {formatPrice(o.total)}</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'products' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-2xl">Products ({products.length})</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const id = 'rf-' + Date.now().toString().slice(-6)
                    const newP: Product = {
                      id, name: 'New Kurti', mrp: 1499, price: 999, fabric: 'Cotton', color: 'Cream',
                      sizes: ['S','M','L','XL'], description: '', image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&h=800&fit=crop',
                      stock: 5, active: true
                    }
                    const next = [newP, ...products]
                    saveProducts(next)
                    setProducts(next)
                  }}
                  className="text-sm bg-madder text-white px-3 py-1.5 rounded-lg"
                >
                  + Add product
                </button>
                <button
                  onClick={() => { if(confirm('Reset all products to defaults?')) { saveProducts(PRODUCTS); setProducts(PRODUCTS) } }}
                  className="text-sm text-ink-muted border border-border px-3 py-1.5 rounded-lg"
                >
                  Reset defaults
                </button>
              </div>
            </div>
            <div className="space-y-4">
              {products.map((p) => (
                <ProductEditor key={p.id} product={p} onChange={(updated) => {
                  const next = products.map(x => x.id === updated.id ? updated : x)
                  saveProducts(next)
                  setProducts(next)
                }} onDelete={() => {
                  if(confirm('Delete this product?')) {
                    const next = products.filter(x => x.id !== p.id)
                    saveProducts(next)
                    setProducts(next)
                  }
                }} />
              ))}
            </div>
          </div>
        )}


        {tab === 'customers' && (
          <div>
            <h2 className="font-serif text-2xl mb-4">Customers</h2>
            <div className="bg-white border border-border rounded-xl p-4 mb-6 grid sm:grid-cols-4 gap-3">
              <input placeholder="Name" value={newCust.name} onChange={e => setNewCust({...newCust, name: e.target.value})} className="border rounded-lg px-3 py-2" />
              <input placeholder="Phone" value={newCust.phone} onChange={e => setNewCust({...newCust, phone: e.target.value})} className="border rounded-lg px-3 py-2" />
              <input placeholder="City" value={newCust.city} onChange={e => setNewCust({...newCust, city: e.target.value})} className="border rounded-lg px-3 py-2" />
              <button
                onClick={() => {
                  if (!newCust.name || !newCust.phone) return alert('Name and phone required')
                  addCustomer(newCust)
                  setCustomers(getCustomers())
                  setNewCust({ name: '', phone: '', city: '' })
                }}
                className="bg-madder text-white rounded-lg font-medium"
              >Add Customer</button>
            </div>
            <div className="space-y-2">
              {customers.length === 0 && <p className="text-ink-muted">No customers yet.</p>}
              {customers.map(c => (
                <div key={c.id} className="bg-white border border-border rounded-xl p-4 flex justify-between">
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-sm text-ink-muted">{c.phone} · {c.city}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="max-w-md">
            <h2 className="font-serif text-2xl mb-6">Shop settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Shop name</label>
                <input value={shop.name} onChange={(e) => setShop({ ...shop, name: e.target.value })}
                  className="w-full border border-border rounded-xl px-4 py-3" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">WhatsApp (with country code)</label>
                <input value={shop.whatsapp} onChange={(e) => setShop({ ...shop, whatsapp: e.target.value })}
                  className="w-full border border-border rounded-xl px-4 py-3" placeholder="919689148028" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">City</label>
                <input value={shop.city} onChange={(e) => setShop({ ...shop, city: e.target.value })}
                  className="w-full border border-border rounded-xl px-4 py-3" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">UPI ID (optional)</label>
                <input value={shop.upi} onChange={(e) => setShop({ ...shop, upi: e.target.value })}
                  className="w-full border border-border rounded-xl px-4 py-3" />
              </div>

              
              <hr className="my-6 border-border" />
              <h3 className="font-serif text-xl mb-3">Delivery & GST</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Delivery Charge (₹)</label>
                  <input type="number" value={shop.deliveryCharge ?? 40} onChange={e => setShop({...shop, deliveryCharge: Number(e.target.value)})}
                    className="w-full border border-border rounded-xl px-4 py-3" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Free Delivery Above (₹)</label>
                  <input type="number" value={shop.freeDeliveryAbove ?? 999} onChange={e => setShop({...shop, freeDeliveryAbove: Number(e.target.value)})}
                    className="w-full border border-border rounded-xl px-4 py-3" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Default GST %</label>
                <input type="number" value={shop.defaultGstPercent ?? 5} onChange={e => setShop({...shop, defaultGstPercent: Number(e.target.value)})}
                  className="w-full border border-border rounded-xl px-4 py-3" />
              </div>
<hr className="my-6 border-border" />
              <h3 className="font-serif text-xl mb-3">Offer / Discount Popup</h3>
              <label className="flex items-center gap-2 mb-3">
                <input type="checkbox" checked={offer.active} onChange={e => setOffer({...offer, active: e.target.checked})} />
                Show offer popup to customers
              </label>
              <div>
                <label className="block text-sm font-medium mb-1">Offer title</label>
                <input value={offer.title} onChange={e => setOffer({...offer, title: e.target.value})}
                  className="w-full border border-border rounded-xl px-4 py-3" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <textarea value={offer.message} onChange={e => setOffer({...offer, message: e.target.value})}
                  className="w-full border border-border rounded-xl px-4 py-3" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Discount %</label>
                  <input type="number" value={offer.discountPercent ?? ''} onChange={e => setOffer({...offer, discountPercent: e.target.value ? Number(e.target.value) : undefined})}
                    className="w-full border border-border rounded-xl px-4 py-3" placeholder="10" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Code (optional)</label>
                  <input value={offer.code ?? ''} onChange={e => setOffer({...offer, code: e.target.value})}
                    className="w-full border border-border rounded-xl px-4 py-3" placeholder="RAYANSH10" />
                </div>
              </div>
              <button
                onClick={() => { saveShop(shop); saveOffer(offer); alert('Settings & offer saved') }}
                className="bg-madder text-white px-8 py-3 rounded-full font-medium"
              >
                Save settings
              </button>
            </div>
            <p className="text-xs text-ink-muted mt-8">
              Admin PIN: 9689 · Data is stored in this browser for now.
              For multi-device + Neon database, we can upgrade later.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}


function ProductEditor({ product, onChange, onDelete }: { product: Product; onChange: (p: Product) => void; onDelete: () => void }) {
  const [edit, setEdit] = useState(false)
  const [form, setForm] = useState(product)

  useEffect(() => { setForm(product) }, [product])

  if (!edit) {
    return (
      <div className="bg-white border border-border rounded-xl p-4 flex gap-4">
        <img src={product.image} alt="" className="w-20 h-24 object-cover rounded-lg" />
        <div className="flex-1 min-w-0">
          <p className="font-medium">{product.name}</p>
          <p className="text-madder font-semibold">{formatPrice(product.price)} · Stock: {product.stock ?? '—'}</p>
          <p className="text-xs text-ink-muted">{product.fabric} · {product.sizes.join(', ')}</p>
          <div className="flex gap-2 mt-2">
            <button onClick={() => setEdit(true)} className="text-sm text-madder">Edit</button>
            <button onClick={onDelete} className="text-sm text-red-600">Delete</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white border border-border rounded-xl p-4 space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <input className="border rounded-lg px-3 py-2" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Name" />
        <input className="border rounded-lg px-3 py-2" type="number" value={form.mrp ?? form.price} onChange={e => setForm({...form, mrp: Number(e.target.value)})} placeholder="MRP (₹)" />
        <input className="border rounded-lg px-3 py-2" type="number" value={form.price} onChange={e => setForm({...form, price: Number(e.target.value)})} placeholder="Selling Price (₹)" />
        <input className="border rounded-lg px-3 py-2" type="number" value={form.stock ?? 0} onChange={e => setForm({...form, stock: Number(e.target.value)})} placeholder="Stock" />
        <input className="border rounded-lg px-3 py-2" type="number" value={form.gstPercent ?? 5} onChange={e => setForm({...form, gstPercent: Number(e.target.value)})} placeholder="GST %" />
        <input className="border rounded-lg px-3 py-2" value={form.fabric} onChange={e => setForm({...form, fabric: e.target.value})} placeholder="Fabric" />
        <div>
          <label className="text-xs text-ink-muted">Color</label>
          <select className="w-full border rounded-lg px-3 py-2" value={form.color} onChange={e => setForm({...form, color: e.target.value})}>
            {COLOR_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-ink-muted">Extra discount % (on top of master offer)</label>
          <input className="w-full border rounded-lg px-3 py-2" type="number" min="0" max="50"
            value={form.extraDiscountPercent ?? ''}
            onChange={e => setForm({...form, extraDiscountPercent: e.target.value ? Number(e.target.value) : undefined})}
            placeholder="e.g. 5" />
        </div>
      </div>
      <div>
        <label className="text-xs text-ink-muted block mb-1">Sizes (multi-select)</label>
        <div className="flex flex-wrap gap-2">
          {SIZE_OPTIONS.map(s => (
            <label key={s} className={`px-3 py-1.5 rounded-full border text-sm cursor-pointer ${form.sizes.includes(s) ? 'bg-madder text-white border-madder' : 'border-border'}`}>
              <input type="checkbox" className="hidden" checked={form.sizes.includes(s)}
                onChange={() => {
                  const sizes = form.sizes.includes(s) ? form.sizes.filter(x => x !== s) : [...form.sizes, s]
                  setForm({...form, sizes})
                }} />
              {s}
            </label>
          ))}
        </div>
      </div>
      <input className="w-full border rounded-lg px-3 py-2" value={form.image} onChange={e => setForm({...form, image: e.target.value})} placeholder="Image URL" />
      <textarea className="w-full border rounded-lg px-3 py-2" rows={2} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Description" />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.active} onChange={e => setForm({...form, active: e.target.checked})} />
        Active (visible in shop)
      </label>
      <div className="flex gap-2">
        <button onClick={() => { onChange(form); setEdit(false) }} className="bg-madder text-white px-4 py-2 rounded-lg text-sm">Save</button>
        <button onClick={() => { setForm(product); setEdit(false) }} className="border px-4 py-2 rounded-lg text-sm">Cancel</button>
      </div>
    </div>
  )
}

