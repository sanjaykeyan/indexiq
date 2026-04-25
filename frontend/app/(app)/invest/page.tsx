'use client'

import Link from 'next/link'

const INDICES = [
  { id: 'sp500', name: 'S&P 500', description: '500 largest US companies', icon: '🇺🇸' },
  { id: 'nasdaq100', name: 'NASDAQ 100', description: 'Tech-heavy 100 companies', icon: '💻' },
  { id: 'dow30', name: 'Dow Jones 30', description: '30 blue-chip companies', icon: '🏛️' },
]

export default function InvestPage() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Create Your Custom ETF</h1>
        <p className="text-gray-600">Pick an index, remove what you don't like, invest smarter.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {INDICES.map((index) => (
          <Link
            key={index.id}
            href={`/invest/${index.id}`}
            className="p-6 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-3xl mb-2">{index.icon}</div>
                <h2 className="text-2xl font-bold">{index.name}</h2>
                <p className="text-gray-600">{index.description}</p>
              </div>
              <div className="text-3xl">→</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
