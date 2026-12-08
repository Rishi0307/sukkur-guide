import { useState } from 'react'

// SIMULATED checkout for the class demo. It never takes money and never asks for card or account numbers.
// Only this account's demo payments go through. Every other account sees "Payment denied".
const APPROVED_EMAILS = ['exploreindus@gmail.com']

const METHODS = [
  { key: 'jazzcash', label: 'JazzCash (mobile wallet)' },
  { key: 'easypaisa', label: 'Easypaisa (mobile wallet)' },
  { key: 'card', label: 'Debit / credit card' },
]

export function DemoBadge() {
  return (
    <p className="text-xs font-semibold text-amber-800 bg-amber-100 rounded-lg px-3 py-2 text-center">
      Demo mode: no real money is charged
    </p>
  )
}

export default function DemoCheckout({ price, email, onSuccess, onClose }) {
  const [method, setMethod] = useState('jazzcash')
  const [stage, setStage] = useState('choose') // choose | processing | done | denied

  const pay = () => {
    setStage('processing')
    const approved = APPROVED_EMAILS.includes(String(email || '').toLowerCase())
    setTimeout(() => setStage(approved ? 'done' : 'denied'), 1800)
  }

  return (
    <div className="fixed inset-0 z-[1000] bg-black/50 flex items-end sm:items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl p-5 shadow-xl">
        <DemoBadge />

        {stage === 'choose' && (
          <>
            <h2 className="mt-4 text-lg font-bold text-slate-900">Checkout</h2>
            <p className="text-sm text-slate-600">AI Trip Plan · PKR {price}</p>
            <fieldset className="mt-4 space-y-2">
              <legend className="text-sm font-medium text-slate-700 mb-1">Pay with</legend>
              {METHODS.map((m) => (
                <label
                  key={m.key}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 ring-1 cursor-pointer ${
                    method === m.key ? 'ring-indus-500 bg-indus-50' : 'ring-slate-200'
                  }`}
                >
                  <input type="radio" name="method" checked={method === m.key} onChange={() => setMethod(m.key)} />
                  <span className="text-sm font-medium">{m.label}</span>
                </label>
              ))}
            </fieldset>
            <p className="mt-3 text-xs text-slate-500">This is a demo screen. No account or card details are collected.</p>
            <div className="mt-4 flex gap-2">
              <button onClick={onClose} className="flex-1 py-3 rounded-xl ring-1 ring-slate-200 font-medium">Cancel</button>
              <button onClick={pay} className="flex-1 py-3 rounded-xl bg-indus-600 text-white font-semibold">
                Pay PKR {price} (Demo)
              </button>
            </div>
          </>
        )}

        {stage === 'processing' && (
          <div className="py-10 text-center">
            <div className="mx-auto w-10 h-10 border-4 border-indus-100 border-t-indus-600 rounded-full animate-spin" />
            <p className="mt-4 font-medium text-slate-700">Processing demo payment…</p>
          </div>
        )}

        {stage === 'denied' && (
          <div className="py-8 text-center">
            <p className="text-5xl">❌</p>
            <p className="mt-3 text-lg font-bold text-slate-900">Payment denied</p>
            <p className="text-sm text-slate-600">Your payment could not be completed. No money was charged.</p>
            <div className="mt-5 flex gap-2">
              <button onClick={onClose} className="flex-1 py-3 rounded-xl ring-1 ring-slate-200 font-medium">Close</button>
              <button onClick={() => setStage('choose')} className="flex-1 py-3 rounded-xl bg-indus-600 text-white font-semibold">Try again</button>
            </div>
          </div>
        )}

        {stage === 'done' && (
          <div className="py-8 text-center">
            <p className="text-5xl">✅</p>
            <p className="mt-3 text-lg font-bold text-slate-900">Payment successful (demo)</p>
            <p className="text-sm text-slate-600">Your full AI trip plan is ready to generate.</p>
            <button onClick={onSuccess} className="mt-5 w-full py-3 rounded-xl bg-indus-600 text-white font-semibold">
              Generate my plan
            </button>
          </div>
        )}
      </div>
    </div>
  )
}