'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, Info } from 'lucide-react'
import type { BulletTranslation } from '@/lib/types'

interface BulletCardProps {
  bullet: BulletTranslation
  index: number
}

export function BulletCard({ bullet, index }: BulletCardProps) {
  const [showReasoning, setShowReasoning] = useState(false)

  return (
    <div
      style={{
        borderRadius: 12,
        border: '1px solid rgba(255,255,255,0.07)',
        overflow: 'hidden',
        animation: `fadeUp 0.5s ${index * 0.08}s ease both`,
      }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
        {/* Original */}
        <div style={{
          padding: '18px 20px',
          background: 'rgba(255,255,255,0.02)',
          borderRight: '1px solid rgba(255,255,255,0.07)',
        }}>
          <p className="label-tag" style={{ marginBottom: 10 }}>Original</p>
          <p style={{ fontSize: 13.5, color: '#777', lineHeight: 1.65, margin: 0 }}>
            {bullet.original}
          </p>
        </div>

        {/* Pivoted */}
        <div style={{
          padding: '18px 20px',
          background: 'rgba(124,200,255,0.025)',
        }}>
          <p className="label-tag" style={{ marginBottom: 10, color: 'rgba(124,200,255,0.6)' }}>
            ✦ Pivoted
          </p>
          <p style={{ fontSize: 13.5, color: '#d4eeff', lineHeight: 1.65, margin: 0 }}>
            {bullet.pivoted}
          </p>
          {/* Targeted keywords */}
          {bullet.targetedKeywords.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 10 }}>
              {bullet.targetedKeywords.map((kw) => (
                <span key={kw} style={{
                  fontSize: 10, padding: '2px 7px', borderRadius: 4,
                  background: 'rgba(124,200,255,0.08)',
                  border: '1px solid rgba(124,200,255,0.15)',
                  color: '#7cc8ff',
                  fontFamily: 'var(--font-dm-mono)',
                }}>
                  {kw}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reasoning toggle */}
      <button
        onClick={() => setShowReasoning((v) => !v)}
        style={{
          width: '100%',
          padding: '8px 20px',
          background: 'rgba(255,255,255,0.02)',
          border: 'none',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          color: '#444',
          fontSize: 11,
          fontFamily: 'var(--font-dm-mono)',
          transition: 'color 0.15s',
          textAlign: 'left',
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#7cc8ff' }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#444' }}
      >
        <Info size={11} />
        {showReasoning ? 'Hide' : 'Show'} translation reasoning
        {showReasoning ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
      </button>

      {/* Reasoning content */}
      {showReasoning && (
        <div style={{
          padding: '12px 20px',
          background: 'rgba(255,255,255,0.01)',
          borderTop: '1px solid rgba(255,255,255,0.04)',
          fontSize: 12,
          color: '#666',
          lineHeight: 1.6,
          fontStyle: 'italic',
        }}>
          💡 {bullet.reasoning}
        </div>
      )}
    </div>
  )
}

interface BulletComparisonListProps {
  bullets: BulletTranslation[]
}

export function BulletComparisonList({ bullets }: BulletComparisonListProps) {
  return (
    <div>
      <p className="label-tag" style={{ marginBottom: 14 }}>
        Bullet Point Translations — Review Each Change
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {bullets.map((b, i) => (
          <BulletCard key={i} bullet={b} index={i} />
        ))}
      </div>
    </div>
  )
}
