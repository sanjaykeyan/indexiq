'use client'

import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import * as d3 from 'd3'

interface TreemapData {
  ticker: string
  weight: number
  isTilted?: boolean
  isExcluded?: boolean
  sector?: string
}

interface PortfolioTreemapProps {
  original: Record<string, number>
  optimized: Record<string, number>
  tilted: string[]
  excluded: string[]
  width?: number
  height?: number
}

export function PortfolioTreemap({
  original,
  optimized,
  tilted,
  excluded,
  width = 800,
  height = 400,
}: PortfolioTreemapProps) {
  const sideWidth = Math.max(width / 2 - 16, 200)
  const sideHeight = height

  const calculateTreemapLayout = (weights: Record<string, number>) => {
    const data = Object.entries(weights)
      .filter(([ticker]) => !excluded.includes(ticker))
      .map(([ticker, weight]) => ({
        name: ticker,
        value: Math.max(weight * 100, 0.1),
        ticker,
      }))

    const root = d3
      .hierarchy({ name: 'root', children: data } as any)
      .sum((d) => d.value)
      .sort((a, b) => (b.value || 0) - (a.value || 0))

    d3.treemap()
      .size([sideWidth, sideHeight])
      .paddingLeft(8)
      .paddingRight(8)
      .paddingTop(8)
      .paddingBottom(8)(root)

    return root.leaves().map((node: any) => ({
      ticker: node.data.ticker,
      x: node.x0,
      y: node.y0,
      width: node.x1 - node.x0,
      height: node.y1 - node.y0,
      value: node.data.value,
    }))
  }

  const originalLayout = useMemo(() => calculateTreemapLayout(original), [original, excluded, sideWidth, sideHeight])
  const optimizedLayout = useMemo(() => calculateTreemapLayout(optimized), [optimized, excluded, sideWidth, sideHeight])

  const getColor = (ticker: string, isTilted: boolean) => {
    if (isTilted) return 'bg-green-400'
    return 'bg-blue-500'
  }

  const getLabelSize = (width: number, height: number) => {
    const area = width * height
    if (area > 5000) return 'text-sm'
    if (area > 1000) return 'text-xs'
    return 'hidden'
  }

  const Treemap = ({
    layout,
    title,
    isTilted,
  }: {
    layout: typeof originalLayout
    title: string
    isTilted: (ticker: string) => boolean
  }) => (
    <div className="flex flex-col">
      <h3 className="text-center font-bold mb-2 text-sm">{title}</h3>
      <div className="relative bg-gray-100 rounded border border-gray-300" style={{ width: sideWidth, height: sideHeight }}>
        {layout.map((cell, idx) => {
          const tilted = isTilted(cell.ticker)
          return (
            <motion.div
              key={cell.ticker}
              initial={{ opacity: 0, scale: 0.5, x: sideWidth / 2, y: sideHeight / 2 }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{
                type: 'spring',
                stiffness: 200,
                damping: 25,
                delay: idx * 0.02,
              }}
              className={`absolute rounded text-white font-bold flex items-center justify-center overflow-hidden border-2 transition-shadow ${
                tilted ? 'border-green-500 shadow-lg shadow-green-400 animate-pulse' : 'border-gray-400'
              } ${getColor(cell.ticker, tilted)}`}
              style={{
                left: cell.x,
                top: cell.y,
                width: cell.width,
                height: cell.height,
              }}
            >
              <div className={`text-center ${getLabelSize(cell.width, cell.height)}`}>
                <div className="font-bold">{cell.ticker}</div>
                <div className="text-xs opacity-90">{(cell.value).toFixed(1)}%</div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="w-full bg-white rounded-lg p-4 border-2 border-gray-200 mb-6">
      <h2 className="text-lg font-bold mb-4">Portfolio Composition</h2>
      <div className="flex flex-col gap-4 w-full">
        <div className="w-full">
          <Treemap layout={originalLayout} title="Original Index" isTilted={() => false} />
        </div>
        <div className="w-full">
          <Treemap layout={optimizedLayout} title="Your Custom Portfolio" isTilted={(t) => tilted.includes(t)} />
        </div>
      </div>
    </div>
  )
}
