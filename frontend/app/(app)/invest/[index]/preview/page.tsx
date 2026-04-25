'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PortfolioTreemap } from '@/components/PortfolioTreemap'

interface PortfolioData {
  original_weights: Record<string, number>
  optimized_weights: Record<string, number>
  removed_tickers?: string[]
  tilted_tickers?: string[]
  stats?: any
  backtest?: any
}

export default function PreviewPage() {
  const [data, setData] = useState<PortfolioData | null>(null)
  const [backtestData, setBacktestData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = sessionStorage.getItem('portfolio_data')
    if (stored) {
      const parsed = JSON.parse(stored)
      setData(parsed)
      // Fetch backtest
      fetchBacktest(parsed)
    }
  }, [])

  const fetchBacktest = async (portfolioData: PortfolioData) => {
    try {
      const response = await fetch('/api/backtest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          original_weights: portfolioData.original_weights,
          optimized_weights: portfolioData.optimized_weights,
          period: '5y',
        }),
      })
      const backtest = await response.json()
      setBacktestData(backtest)
    } catch (error) {
      console.error('Backtest failed:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-4xl mb-4">📊</div>
          <p className="text-lg font-bold">Analyzing your portfolio...</p>
        </div>
      </div>
    )
  }

  if (!data) {
    return <div className="p-6">Error loading portfolio data</div>
  }

  const originalCAGR = backtestData?.metrics?.original?.cagr || 0
  const optimizedCAGR = backtestData?.metrics?.optimized?.cagr || 0
  const diff = ((optimizedCAGR - originalCAGR) * 100).toFixed(1)
  const diffColor = parseFloat(diff) > 0 ? 'text-green-600' : 'text-red-600'

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Your Custom Portfolio</h1>

      {backtestData && (
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-1">Expected Annual Return (5-year backtest)</p>
            <div className={`text-3xl font-bold ${diffColor}`}>
              {diff}% {parseFloat(diff) > 0 ? '📈' : '📉'}
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Custom: {(optimizedCAGR * 100).toFixed(1)}% vs Original: {(originalCAGR * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      )}

      {data && (
        <PortfolioTreemap
          original={data.original_weights}
          optimized={data.optimized_weights}
          tilted={data.tilted_tickers || []}
          excluded={data.removed_tickers || []}
          width={600}
          height={350}
        />
      )}

      <div className="mb-6" />

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-xs text-gray-600 mb-1">Volatility</p>
          <p className="text-lg font-bold">
            {(backtestData?.metrics?.optimized?.volatility * 100).toFixed(1)}%
          </p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-xs text-gray-600 mb-1">Max Drawdown</p>
          <p className="text-lg font-bold">
            {(backtestData?.metrics?.optimized?.max_drawdown * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="bg-white border-2 border-gray-200 rounded-lg p-4 mb-6">
        <h2 className="font-bold mb-3">Top Holdings</h2>
        <div className="space-y-2">
          {Object.entries(data.optimized_weights)
            .sort(([, a], [, b]) => (b as number) - (a as number))
            .slice(0, 5)
            .map(([ticker, weight]) => (
              <div key={ticker} className="flex justify-between">
                <span className="font-medium">{ticker}</span>
                <span className="text-gray-600">{((weight as number) * 100).toFixed(2)}%</span>
              </div>
            ))}
        </div>
      </div>

      <div className="flex gap-3">
        <Link
          href={`/invest`}
          className="flex-1 py-3 px-4 text-center bg-gray-200 rounded-lg font-bold"
        >
          Back
        </Link>
        <button
          onClick={() => {
            sessionStorage.setItem('confirmed_portfolio', JSON.stringify(data))
            window.location.href = `/invest/confirm`
          }}
          className="flex-1 py-3 px-4 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700"
        >
          Invest Now
        </button>
      </div>
    </div>
  )
}
