'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

const CATEGORIES = [
  { id: 'tobacco', label: 'Tobacco', color: 'bg-red-100 text-red-800' },
  { id: 'weapons', label: 'Weapons & Defense', color: 'bg-red-100 text-red-800' },
  { id: 'fossil_fuels', label: 'Fossil Fuels', color: 'bg-orange-100 text-orange-800' },
  { id: 'gambling', label: 'Gambling', color: 'bg-red-100 text-red-800' },
  { id: 'esg', label: 'ESG Positive', color: 'bg-green-100 text-green-800' },
  { id: 'ai', label: 'AI & Tech', color: 'bg-blue-100 text-blue-800' },
]

export default function CustomizePage() {
  const params = useParams()
  const index = params.index as string
  const [excluded, setExcluded] = useState<Set<string>>(new Set())
  const [tilts, setTilts] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)

  const toggleExclude = (categoryId: string) => {
    setExcluded((prev) => {
      const next = new Set(prev)
      next.has(categoryId) ? next.delete(categoryId) : next.add(categoryId)
      return next
    })
  }

  const toggleTilt = (categoryId: string) => {
    setTilts((prev) => {
      const next = new Set(prev)
      next.has(categoryId) ? next.delete(categoryId) : next.add(categoryId)
      return next
    })
  }

  const handlePreview = async () => {
    setLoading(true)
    // Will call API and navigate to preview
    try {
      const response = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          index,
          exclude_categories: Array.from(excluded),
          tilt_themes: Array.from(tilts),
          tilt_strength: 1.5,
        }),
      })
      if (response.ok) {
        // Store in sessionStorage and redirect
        const data = await response.json()
        sessionStorage.setItem('portfolio_data', JSON.stringify(data))
        window.location.href = `/invest/${index}/preview`
      }
    } catch (error) {
      console.error('Failed to optimize:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2">Customize Your {index.toUpperCase()}</h1>
      <p className="text-gray-600 mb-6">Exclude what you don't like, tilt toward themes you care about.</p>

      <div className="mb-8">
        <h2 className="text-lg font-bold mb-4">Exclude Categories</h2>
        <div className="grid grid-cols-2 gap-3">
          {CATEGORIES.filter((c) => !['esg', 'ai'].includes(c.id)).map((cat) => (
            <button
              key={cat.id}
              onClick={() => toggleExclude(cat.id)}
              className={`p-3 rounded-lg font-medium transition ${
                excluded.has(cat.id)
                  ? 'bg-red-200 border-2 border-red-500'
                  : 'bg-gray-100 border-2 border-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-lg font-bold mb-4">Tilt Toward</h2>
        <div className="grid grid-cols-2 gap-3">
          {CATEGORIES.filter((c) => ['esg', 'ai'].includes(c.id)).map((cat) => (
            <button
              key={cat.id}
              onClick={() => toggleTilt(cat.id)}
              className={`p-3 rounded-lg font-medium transition ${
                tilts.has(cat.id)
                  ? 'bg-green-200 border-2 border-green-500'
                  : 'bg-gray-100 border-2 border-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <Link href="/invest" className="flex-1 py-3 px-4 text-center bg-gray-200 rounded-lg font-bold">
          Back
        </Link>
        <button
          onClick={handlePreview}
          disabled={loading}
          className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Loading...' : 'Preview Portfolio'}
        </button>
      </div>
    </div>
  )
}
