import { useState, useEffect } from 'react'
import { getOffer } from '../lib/store'

export function OfferPopup() {
  const [show, setShow] = useState(false)
  const [offer, setOffer] = useState(getOffer())

  useEffect(() => {
    const o = getOffer()
    setOffer(o)
    if (o.active) {
      // Show after a short delay, and only if not dismissed this session
      const dismissed = sessionStorage.getItem('rf_offer_dismissed')
      if (!dismissed) {
        const t = setTimeout(() => setShow(true), 1200)
        return () => clearTimeout(t)
      }
    }
  }, [])

  if (!show || !offer.active) return null

  const dismiss = () => {
    sessionStorage.setItem('rf_offer_dismissed', '1')
    setShow(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="bg-madder text-white px-6 py-4 text-center">
          <p className="text-xs tracking-widest uppercase opacity-80">Limited Time</p>
          <h2 className="font-serif text-2xl mt-1">{offer.title}</h2>
        </div>
        <div className="p-6 text-center">
          <p className="text-ink-muted mb-4">{offer.message}</p>
          {offer.discountPercent && (
            <p className="text-3xl font-serif text-madder mb-2">{offer.discountPercent}% OFF</p>
          )}
          {offer.code && (
            <p className="text-sm">
              Use code: <span className="font-mono font-semibold bg-cream px-2 py-1 rounded">{offer.code}</span>
            </p>
          )}
          <button
            onClick={dismiss}
            className="mt-6 w-full bg-madder text-white py-3 rounded-full font-medium hover:bg-madder-dark transition"
          >
            Shop now
          </button>
          <button onClick={dismiss} className="mt-3 text-sm text-ink-muted">
            Maybe later
          </button>
        </div>
      </div>
    </div>
  )
}
