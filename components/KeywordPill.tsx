'use client'

import type { Keyword } from '@/lib/types'

const CATEGORY_COLORS: Record<Keyword['category'], { hue: number }> = {
  hard_skill:   { hue: 210 },
  soft_skill:   { hue: 160 },
  tool:         { hue: 280 },
  methodology:  { hue: 40  },
  domain:       { hue: 0   },
}

interface KeywordPillProps {
  keyword: Keyword
  index: number
}

export function KeywordPill({ keyword, index }: KeywordPillProps) {
  const { hue } = CATEGORY_COLORS[keyword.category] ?? { hue: 210 }
  const pct = Math.round(keyword.score * 100)

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '5px 12px',
        borderRadius: 999,
        background: `hsla(${hue}, 80%, 55%, 0.10)`,
        border: `1px solid hsla(${hue}, 80%, 55%, 0.25)`,
        color: `hsl(${hue}, 80%, 75%)`,
        fontSize: 12,
        fontFamily: 'var(--font-dm-mono)',
        animation: `fadeUp 0.4s ${index * 0.04}s ease both`,
        whiteSpace: 'nowrap',
      }}
    >
      #{index + 1} {keyword.word}
      <span style={{ opacity: 0.6, fontSize: 10 }}>{pct}%</span>
    </span>
  )
}

interface KeywordsGridProps {
  keywords: Keyword[]
}

export function KeywordsGrid({ keywords }: KeywordsGridProps) {
  return (
    <div>
      <p className="label-tag" style={{ marginBottom: 12 }}>Top 10 JD Keywords Detected</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {keywords.map((kw, i) => (
          <KeywordPill key={kw.word} keyword={kw} index={i} />
        ))}
      </div>
      {/* Category legend */}
      <div style={{
        display: 'flex', gap: 12, flexWrap: 'wrap',
        marginTop: 14, paddingTop: 14,
        borderTop: '1px solid rgba(255,255,255,0.05)',
      }}>
        {Object.entries(CATEGORY_COLORS).map(([cat, { hue }]) => (
          <span key={cat} style={{
            fontSize: 10, color: '#555', display: 'flex', alignItems: 'center', gap: 4,
            fontFamily: 'var(--font-dm-mono)',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: `hsl(${hue},80%,60%)`, display: 'inline-block' }} />
            {cat.replace('_', ' ')}
          </span>
        ))}
      </div>
    </div>
  )
}
