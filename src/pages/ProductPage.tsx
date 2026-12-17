import { useState } from 'react'
import type { Page } from '../App'
import { getProducts, addToCart, formatPrice, getDiscountedPrice } from '../lib/store'

type Props = {
  id: string
  onNavigate: (p: Page) => void
  onCartChange: () => void
}

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"]

export function ProductPage({ id, onNavigate, onCartChange }: Props) {
  const product = getProducts().find((p) => p.id === id)
  const [qtys, setQtys] = useState<Record<string, number>>({})
  const [added, setAdded] = useState(false)

  if (!product) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <p>Product not found</p>
        <button onClick={() => onNavigate({ name: 'shop' })} className="text-madder mt-4">Back to shop</button>
      </div>
    )
  }

  const sizes = [...product.sizes].sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b))
  const d = getDiscountedPrice(product)
  const totalPieces = Object.values(qtys).reduce((s, n) => s + (n || 0), 0)
  const totalAmount = totalPieces * d.final

  const setQty = (size: string, val: number) => {
    setQtys((prev) => ({ ...prev, [size]: Math.max(0, val) }))
  }

  const addAll = () => {
    sizes.forEach((size) => {
      const q = qtys[size] || 0
      for (let i = 0; i < q; i++) addToCart(product.id, size)
    })
    onCartChange()
    setAdded(true)
    setQtys({})
    setTimeout(() => setAdded(false), 2000)
  }

  const prepareWhatsApp = () => {
    const lines = sizes
      .filter((s) => (qtys[s] || 0) > 0)
      .map((s) => `${s}: ${qtys[s]} pcs`)
    const msg = encodeURIComponent(
      `*Order from Rayansh Fashion*\n` +
      `${product.name} (${product.color})\n` +
      lines.join('\n') +
      `\nTotal: ${totalPieces} pcs · ${formatPrice(totalAmount)}`
    )
    window.open(`https://wa.me/919689148028?text=${msg}`, '_blank')
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button onClick={() => onNavigate({ name: 'shop' })} className="text-sm text-ink-muted hover:text-madder mb-4">
        ← Back to shop
      </button>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-cream-dark">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div className="mt-3 flex gap-3 text-sm">
            <a href={product.image} download className="text-madder">Download Image</a>
            <button onClick={prepareWhatsApp} className="text-green-700">Share on WhatsApp</button>
          </div>
        </div>

        <div>
          <p className="text-xs uppercase tracking-widest text-brass mb-1">{product.id.toUpperCase()}</p>
          <h1 className="font-serif text-2xl md:text-3xl mb-1">{product.name}</h1>
          <p className="text-sm text-ink-muted mb-3">{product.fabric} · {product.color}</p>

          <div className="mb-4">
            <p className="text-xl font-semibold text-madder">
              Selling {formatPrice(d.final)}
              <span className="text-sm text-ink-muted line-through ml-2">MRP {formatPrice(d.mrp)}</span>
            </p>
            {d.totalDiscount > 0 && <p className="text-green-700 text-sm">{d.totalDiscount}% off</p>}
          </div>

          <p className="text-sm font-medium mb-2">Size-wise Quantity</p>
          <div className="grid grid-cols-2 gap-3 mb-5">
            {sizes.map((size) => (
              <div key={size} className="border border-border rounded-xl p-3 text-center">
                <p className="font-semibold">{size}</p>
                <p className="text-xs text-ink-muted">MRP {formatPrice(d.mrp)}</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <button onClick={() => setQty(size, (qtys[size] || 0) - 1)} className="w-7 h-7 border rounded">−</button>
                  <span className="w-8 text-center font-medium">{qtys[size] || 0}</span>
                  <button onClick={() => setQty(size, (qtys[size] || 0) + 1)} className="w-7 h-7 border rounded">+</button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-cream-dark rounded-xl p-4 mb-4">
            <p className="font-medium">Design Total: <strong>{totalPieces} pcs</strong></p>
            <p className="text-madder font-semibold text-lg">Amount: {formatPrice(totalAmount)}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={addAll}
              disabled={totalPieces === 0}
              className="flex-1 bg-madder text-white py-3 rounded-full font-medium disabled:opacity-50"
            >
              {added ? 'Added to Bag' : 'Add to Bag'}
            </button>
            <button
              onClick={prepareWhatsApp}
              disabled={totalPieces === 0}
              className="flex-1 bg-green-600 text-white py-3 rounded-full font-medium disabled:opacity-50"
            >
              Prepare WhatsApp Order
            </button>
          </div>

          <p className="text-sm text-ink-muted mt-5">{product.description}</p>
        </div>
      </div>
    </div>
  )
}
