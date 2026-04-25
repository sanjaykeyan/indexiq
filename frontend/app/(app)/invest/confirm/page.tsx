'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface PortfolioData {
  original_weights: Record<string, number>
  optimized_weights: Record<string, number>
}

export default function ConfirmPage() {
  const [data, setData] = useState<PortfolioData | null>(null)
  const [investmentAmount, setInvestmentAmount] = useState(1000)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [orders, setOrders] = useState<any[]>([])

  useEffect(() => {
    const stored = sessionStorage.getItem('confirmed_portfolio')
    if (stored) {
      setData(JSON.parse(stored))
    }
  }, [])

  const handleInvest = async () => {
    if (!data) return
    setLoading(true)

    try {
      const response = await fetch('/api/trade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          portfolio_weights: data.optimized_weights,
          investment_amount: investmentAmount,
        }),
      })

      if (response.ok) {
        const result = await response.json()
        setOrders(result.orders || [])
        setSubmitted(true)
        sessionStorage.clear()
      }
    } catch (error) {
      console.error('Trade failed:', error)
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-12">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-3xl font-bold mb-2">Portfolio Invested!</h1>
        <p className="text-gray-600 mb-6">Your custom ETF has been created and your orders are being processed.</p>

        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 mb-6">
          <p className="text-sm text-gray-600 mb-2">Total Invested</p>
          <p className="text-3xl font-bold text-blue-600">${investmentAmount.toLocaleString()}</p>
        </div>

        {orders.length > 0 && (
          <div className="text-left mb-6">
            <h2 className="font-bold mb-3">Your Orders</h2>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {orders.map((order, idx) => (
                <div key={idx} className="flex justify-between text-sm bg-gray-50 p-2 rounded">
                  <span>{order.ticker}</span>
                  <span>{order.shares?.toFixed(4)} shares @ ${order.dollar_amount?.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <Link href="/invest" className="inline-block py-3 px-6 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700">
          Back to Invest
        </Link>
      </div>
    )
  }

  if (!data) {
    return <div className="p-6">Error loading portfolio data</div>
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Ready to Invest?</h1>

      <div className="mb-6">
        <label className="block text-sm font-bold mb-2">Investment Amount</label>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold">$</span>
          <input
            type="number"
            value={investmentAmount}
            onChange={(e) => setInvestmentAmount(Number(e.target.value))}
            className="flex-1 text-2xl font-bold border-b-2 border-gray-300 py-2 outline-none"
          />
        </div>
        <p className="text-xs text-gray-600 mt-2">Min: $100, Max: $1,000,000</p>
      </div>

      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
        <h2 className="font-bold mb-3">Your Portfolio Breakdown</h2>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {Object.entries(data.optimized_weights)
            .sort(([, a], [, b]) => (b as number) - (a as number))
            .slice(0, 10)
            .map(([ticker, weight]) => {
              const dollars = investmentAmount * (weight as number)
              return (
                <div key={ticker} className="flex justify-between text-sm">
                  <span className="font-medium">{ticker}</span>
                  <span className="text-gray-600">
                    {((weight as number) * 100).toFixed(2)}% = ${dollars.toFixed(2)}
                  </span>
                </div>
              )
            })}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => window.history.back()}
          className="flex-1 py-3 px-4 bg-gray-200 rounded-lg font-bold hover:bg-gray-300"
        >
          Back
        </button>
        <button
          onClick={handleInvest}
          disabled={loading}
          className="flex-1 py-3 px-4 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 disabled:bg-gray-400"
        >
          {loading ? 'Processing...' : 'Confirm & Invest'}
        </button>
      </div>
    </div>
  )
}
