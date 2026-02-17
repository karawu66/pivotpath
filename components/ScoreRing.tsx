'use client'

interface ScoreRingProps {
  score: number
  size?: number
  strokeWidth?: number
}

export function ScoreRing({ score, size = 140, strokeWidth = 10 }: ScoreRingProps) {
  const r = (size - strokeWidth * 2) / 2 - 2
  const circ = 2 * Math.PI * r
  const pct = Math.min(1, Math.max(0, score / 100))
  const cx = size / 2
  const cy = size / 2

  const color =
    score >= 80 ? '#4ade80' :
    score >= 60 ? '#facc15' :
                  '#f87171'

  const label =
    score >= 80 ? 'Excellent' :
    score >= 60 ? 'Good' :
    score >= 40 ? 'Fair' :
                  'Weak'

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Track */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct)}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{
            filter: `drop-shadow(0 0 8px ${color})`,
            transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />
      </svg>
      {/* Center label */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{
          fontSize: size * 0.21,
          fontWeight: 800,
          color,
          fontFamily: 'var(--font-dm-mono)',
          lineHeight: 1,
        }}>
          {score}
        </span>
        <span style={{
          fontSize: size * 0.076,
          color: '#555',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          fontFamily: 'var(--font-dm-mono)',
          marginTop: 2,
        }}>
          {label}
        </span>
      </div>
    </div>
  )
}

interface ScoreBreakdownProps {
  keywordMatch: number
  formatting: number
  relevance: number
}

export function ScoreBreakdown({ keywordMatch, formatting, relevance }: ScoreBreakdownProps) {
  const bars = [
    { label: 'Keyword Match', value: keywordMatch },
    { label: 'Formatting',    value: formatting    },
    { label: 'Role Relevance', value: relevance    },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
      {bars.map(({ label, value }) => {
        const color = value >= 80 ? '#4ade80' : value >= 60 ? '#facc15' : '#f87171'
        return (
          <div key={label}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              marginBottom: 4, fontSize: 11, color: '#666',
              fontFamily: 'var(--font-dm-mono)',
            }}>
              <span>{label}</span>
              <span style={{ color }}>{value}%</span>
            </div>
            <div style={{
              height: 4, borderRadius: 2,
              background: 'rgba(255,255,255,0.06)',
              overflow: 'hidden',
            }}>
              <div style={{
                height: '100%',
                width: `${value}%`,
                background: color,
                borderRadius: 2,
                boxShadow: `0 0 6px ${color}`,
                transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
              }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
