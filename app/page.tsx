'use client'

import { useState, useCallback } from 'react'
import {
  ArrowRight, Zap, Shield, BarChart3,
  Copy, Download, RotateCcw, AlertTriangle,
  CheckCircle, ChevronRight,
} from 'lucide-react'
import { UploadZone } from '@/components/UploadZone'
import { ScoreRing, ScoreBreakdown } from '@/components/ScoreRing'
import { KeywordsGrid } from '@/components/KeywordPill'
import { BulletComparisonList } from '@/components/BulletCard'
import { generateMarkdown, copyToClipboard, downloadPDF } from '@/lib/export'
import type { PivotResult } from '@/lib/types'

// ── Background decoration ────────────────────────────────────────────────────
function GlowOrb({ x, y, size, color }: { x: string; y: string; size: number; color: string }) {
  return (
    <div style={{
      position: 'fixed', left: x, top: y,
      width: size, height: size, borderRadius: '50%',
      background: color, filter: 'blur(120px)',
      opacity: 0.16, pointerEvents: 'none',
      transform: 'translate(-50%, -50%)',
    }} />
  )
}

// ── Nav ──────────────────────────────────────────────────────────────────────
function Nav() {
  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      height: 64, padding: '0 40px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: 'rgba(10,10,12,0.82)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: 'linear-gradient(135deg, #1a6fff, #00d4ff)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, fontWeight: 800, color: '#fff',
          boxShadow: '0 0 20px rgba(26,111,255,0.4)',
        }}>P</div>
        <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: '-0.03em' }}>PivotPath</span>
      </div>

      {/* Links */}
      <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
        {['Features', 'How It Works', 'Pricing'].map((l) => (
          <a key={l} href="#" style={{
            color: '#666', fontSize: 14, textDecoration: 'none',
            transition: 'color 0.15s',
          }}
          onMouseEnter={(e) => { (e.target as HTMLAnchorElement).style.color = '#fff' }}
          onMouseLeave={(e) => { (e.target as HTMLAnchorElement).style.color = '#666' }}
          >{l}</a>
        ))}
        <button style={{
          padding: '7px 18px', borderRadius: 8,
          background: 'rgba(124,200,255,0.08)',
          border: '1px solid rgba(124,200,255,0.2)',
          color: '#7cc8ff', fontSize: 13,
          cursor: 'pointer', fontFamily: 'inherit',
        }}>Sign In</button>
      </div>
    </nav>
  )
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function Home() {
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [jdText, setJdText] = useState('')
  const [phase, setPhase] = useState<'idle' | 'loading' | 'result' | 'error'>('idle')
  const [result, setResult] = useState<PivotResult | null>(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle')

  const canPivot = !!resumeFile && jdText.trim().length >= 50 && phase !== 'loading'

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handlePivot = useCallback(async () => {
    if (!resumeFile || !jdText.trim()) return
    setPhase('loading')
    setErrorMsg('')

    try {
      const formData = new FormData()
      formData.append('resume', resumeFile)
      formData.append('jobDescription', jdText.trim())

      const res = await fetch('/api/pivot', { method: 'POST', body: formData })
      const data = await res.json()

      if (!data.success) {
        setErrorMsg(data.error ?? 'Something went wrong.')
        setPhase('error')
        return
      }

      setResult(data.result)
      setPhase('result')

      // Smooth scroll to results
      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)

    } catch {
      setErrorMsg('Network error. Please check your connection and try again.')
      setPhase('error')
    }
  }, [resumeFile, jdText])

  // ── Reset ──────────────────────────────────────────────────────────────────
  const handleReset = () => {
    setResumeFile(null)
    setJdText('')
    setResult(null)
    setPhase('idle')
    setErrorMsg('')
  }

  // ── Copy Markdown ──────────────────────────────────────────────────────────
  const handleCopy = async () => {
    if (!result) return
    const ok = await copyToClipboard(generateMarkdown(result))
    if (ok) {
      setCopyState('copied')
      setTimeout(() => setCopyState('idle'), 2000)
    }
  }

  // ── Download PDF ───────────────────────────────────────────────────────────
  const handleDownloadPDF = async () => {
    if (!result) return
    await downloadPDF(result)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0c', position: 'relative' }}>
      {/* Ambient background */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <GlowOrb x="12%" y="18%" size={600} color="#1a6fff" />
        <GlowOrb x="88%" y="12%" size={500} color="#00d4ff" />
        <GlowOrb x="50%" y="85%" size={700} color="#0033cc" />
        <div className="grid-bg" style={{ position: 'absolute', inset: 0 }} />
      </div>

      <Nav />

      <main style={{ paddingTop: 64, position: 'relative' }}>

        {/* ── HERO ─────────────────────────────────────────────────────────── */}
        <section style={{ maxWidth: 900, margin: '0 auto', padding: '116px 40px 72px', textAlign: 'center' }}>
          <div className="animate-fade-up" style={{ marginBottom: 22 }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              padding: '5px 14px', borderRadius: 999,
              border: '1px solid rgba(124,200,255,0.25)',
              background: 'rgba(124,200,255,0.06)',
              color: '#7cc8ff', fontSize: 12,
              fontFamily: 'var(--font-dm-mono)', letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#7cc8ff', boxShadow: '0 0 8px #7cc8ff' }} />
              AI-Powered Career Translation
            </span>
          </div>

          <h1 className="animate-fade-up-1" style={{
            fontSize: 'clamp(44px, 7.5vw, 80px)',
            fontWeight: 800,
            lineHeight: 1.04,
            letterSpacing: '-0.045em',
            marginBottom: 24,
          }}>
            <span className="text-gradient">Your Experience,</span>
            <br />
            <span className="text-gradient-accent">Their Language.</span>
          </h1>

          <p className="animate-fade-up-2" style={{
            fontSize: 18, color: '#888', lineHeight: 1.7,
            maxWidth: 560, margin: '0 auto 40px',
            fontWeight: 300,
          }}>
            Translate your master resume into the precise language of any job description.
            ATS-optimized, 100% honest, zero invented experience.
          </p>

          <div className="animate-fade-up-3" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#engine" style={{ textDecoration: 'none' }}>
              <button className="btn-primary" style={{ fontSize: 15, padding: '13px 28px' }}>
                Start Pivoting <ArrowRight size={15} style={{ display: 'inline', marginLeft: 4 }} />
              </button>
            </a>
            <button className="btn-ghost" style={{ fontSize: 15, padding: '13px 28px' }}>
              See Example
            </button>
          </div>

          {/* Stat strip */}
          <div className="animate-fade-up-4" style={{
            display: 'flex', justifyContent: 'center', gap: 56,
            marginTop: 76, paddingTop: 48,
            borderTop: '1px solid rgba(255,255,255,0.06)',
            flexWrap: 'wrap',
          }}>
            {[['94%', 'ATS Pass Rate'], ['3×', 'More Callbacks'], ['<10s', 'To Pivot']].map(([n, l]) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-0.04em', color: '#fff', lineHeight: 1 }}>{n}</div>
                <div style={{ fontSize: 11, color: '#555', marginTop: 5, letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'var(--font-dm-mono)' }}>{l}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── HOW IT WORKS ─────────────────────────────────────────────────── */}
        <section style={{ maxWidth: 1100, margin: '0 auto', padding: '56px 40px' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <p className="section-eyebrow">The Process</p>
            <h2 style={{ fontSize: 36, fontWeight: 700, letterSpacing: '-0.03em' }}>How PivotPath Works</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
            {[
              { icon: '↑', step: '01', title: 'Upload Resume', desc: 'Drop your master PDF resume — never stored, deleted instantly.' },
              { icon: '⌨', step: '02', title: 'Paste Job Description', desc: 'Paste the full JD to surface intent, keywords, and requirements.' },
              { icon: '✦', step: '03', title: 'AI Translation', desc: 'Gemini maps your transferable skills to the exact JD vocabulary.' },
              { icon: '⬇', step: '04', title: 'Export & Apply', desc: 'Download your ATS-ready resume as PDF or Markdown.' },
            ].map((s) => (
              <div key={s.step} className="glass-card" style={{ padding: '26px 22px', transition: 'all 0.2s' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(124,200,255,0.2)'; (e.currentTarget as HTMLDivElement).style.background = 'rgba(124,200,255,0.03)' }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)'; (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.02)' }}
              >
                <div style={{
                  width: 40, height: 40, borderRadius: 10, marginBottom: 16,
                  background: 'rgba(124,200,255,0.08)',
                  border: '1px solid rgba(124,200,255,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#7cc8ff', fontSize: 18,
                }}>{s.icon}</div>
                <div className="label-tag" style={{ marginBottom: 6 }}>Step {s.step}</div>
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8, color: '#e0e0e0' }}>{s.title}</div>
                <div style={{ fontSize: 13, color: '#666', lineHeight: 1.6 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── PIVOT ENGINE ─────────────────────────────────────────────────── */}
        <section id="engine" style={{ maxWidth: 1100, margin: '0 auto', padding: '56px 40px' }}>
          <div style={{ textAlign: 'center', marginBottom: 44 }}>
            <p className="section-eyebrow">The Engine</p>
            <h2 style={{ fontSize: 36, fontWeight: 700, letterSpacing: '-0.03em' }}>Pivot Your Resume</h2>
            <p style={{ color: '#555', fontSize: 15, marginTop: 8 }}>Upload your resume + paste a JD. That's it.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
            {/* Resume */}
            <div className="glass-card" style={{ padding: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 3 }}>Master Resume</div>
                  <div style={{ fontSize: 12, color: '#555' }}>Your complete career history</div>
                </div>
                <span style={{
                  padding: '3px 10px', borderRadius: 4, fontSize: 11,
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)',
                  color: '#666', fontFamily: 'var(--font-dm-mono)',
                }}>PDF only</span>
              </div>
              <UploadZone
                file={resumeFile}
                onFile={setResumeFile}
                onClear={() => setResumeFile(null)}
                disabled={phase === 'loading'}
              />
            </div>

            {/* JD */}
            <div className="glass-card" style={{ padding: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 3 }}>Job Description</div>
                  <div style={{ fontSize: 12, color: '#555' }}>Paste the full JD text</div>
                </div>
                <span style={{
                  padding: '3px 10px', borderRadius: 4, fontSize: 11,
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)',
                  color: '#666', fontFamily: 'var(--font-dm-mono)',
                }}>Text input</span>
              </div>
              <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder={`Paste the job description here...\n\ne.g. "We are looking for a Product Manager who can drive cross-functional alignment, manage stakeholders, and deliver data-driven roadmaps..."`}
                disabled={phase === 'loading'}
                style={{
                  width: '100%', height: 180,
                  padding: '14px 16px', borderRadius: 12,
                  border: `2px dashed ${jdText ? 'rgba(124,200,255,0.4)' : 'rgba(255,255,255,0.12)'}`,
                  background: jdText ? 'rgba(124,200,255,0.03)' : 'rgba(255,255,255,0.02)',
                  color: '#ccc', fontSize: 13.5, lineHeight: 1.6,
                  fontFamily: 'inherit', outline: 'none', resize: 'vertical',
                  transition: 'all 0.2s',
                  opacity: phase === 'loading' ? 0.5 : 1,
                }}
              />
              <div style={{ fontSize: 11, color: '#444', marginTop: 6, fontFamily: 'var(--font-dm-mono)' }}>
                {jdText.length < 50 ? `${50 - jdText.length} more chars needed` : `✓ ${jdText.length} chars`}
              </div>
            </div>
          </div>

          {/* Error message */}
          {phase === 'error' && errorMsg && (
            <div style={{
              marginBottom: 16, padding: '12px 18px', borderRadius: 10,
              background: 'rgba(248,113,113,0.08)',
              border: '1px solid rgba(248,113,113,0.25)',
              color: '#fca5a5', fontSize: 13,
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <AlertTriangle size={15} style={{ flexShrink: 0 }} />
              {errorMsg}
            </div>
          )}

          {/* CTA */}
          <div style={{ textAlign: 'center' }}>
            <button
              onClick={handlePivot}
              disabled={!canPivot}
              className="btn-primary"
              style={{
                fontSize: 16, padding: '15px 44px',
                display: 'inline-flex', alignItems: 'center', gap: 10,
              }}
            >
              {phase === 'loading' ? (
                <>
                  <span style={{
                    width: 16, height: 16, borderRadius: '50%',
                    border: '2px solid rgba(124,200,255,0.3)',
                    borderTopColor: '#7cc8ff',
                    animation: 'spin 0.8s linear infinite',
                    display: 'inline-block',
                    flexShrink: 0,
                  }} />
                  <span className="shimmer-text">Translating your career...</span>
                </>
              ) : (
                <>
                  <Zap size={16} style={{ flexShrink: 0 }} />
                  Run PivotPath Engine
                </>
              )}
            </button>
            {!canPivot && phase !== 'loading' && (
              <p style={{ fontSize: 11, color: '#444', marginTop: 10, fontFamily: 'var(--font-dm-mono)' }}>
                {!resumeFile ? '↑ Upload your PDF resume to continue' : jdText.trim().length < 50 ? '⌨ Paste a job description (min 50 chars)' : ''}
              </p>
            )}
          </div>
        </section>

        {/* ── RESULTS ──────────────────────────────────────────────────────── */}
        {phase === 'result' && result && (
          <section id="results" style={{ maxWidth: 1100, margin: '0 auto', padding: '0 40px 80px', animation: 'fadeUp 0.7s ease both' }}>
            <div className="accent-card" style={{ overflow: 'hidden' }}>

              {/* Results header */}
              <div style={{
                padding: '26px 36px',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                flexWrap: 'wrap', gap: 12,
              }}>
                <div>
                  <div style={{ fontSize: 11, color: '#7cc8ff', letterSpacing: '0.12em', fontFamily: 'var(--font-dm-mono)', marginBottom: 4, opacity: 0.8 }}>
                    PIVOT COMPLETE ✦
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 700 }}>Your Career Translation</div>
                  {result.summary && (
                    <p style={{ fontSize: 13, color: '#777', marginTop: 6, maxWidth: 560, lineHeight: 1.6 }}>
                      {result.summary}
                    </p>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button className="btn-ghost" onClick={handleReset} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, padding: '8px 16px' }}>
                    <RotateCcw size={13} /> New Pivot
                  </button>
                  <button className="btn-ghost" onClick={handleCopy} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, padding: '8px 16px' }}>
                    {copyState === 'copied' ? <CheckCircle size={13} color="#4ade80" /> : <Copy size={13} />}
                    {copyState === 'copied' ? 'Copied!' : 'Copy Markdown'}
                  </button>
                  <button className="btn-primary" onClick={handleDownloadPDF} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, padding: '8px 18px' }}>
                    <Download size={13} /> Export PDF
                  </button>
                </div>
              </div>

              <div style={{ padding: '32px 36px', display: 'flex', flexDirection: 'column', gap: 40 }}>

                {/* Score + keywords */}
                <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 40 }}>
                  <div>
                    <ScoreRing score={result.atsScore} />
                    <ScoreBreakdown {...result.atsBreakdown} />
                  </div>
                  <KeywordsGrid keywords={result.keywords} />
                </div>

                {/* Warnings */}
                {result.warnings?.length > 0 && (
                  <div style={{
                    padding: '14px 18px', borderRadius: 10,
                    background: 'rgba(250,204,21,0.06)',
                    border: '1px solid rgba(250,204,21,0.2)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8, color: '#fbbf24', fontSize: 12, fontFamily: 'var(--font-dm-mono)' }}>
                      <AlertTriangle size={13} /> REVIEW FLAGS
                    </div>
                    {result.warnings.map((w, i) => (
                      <p key={i} style={{ fontSize: 13, color: '#d97706', margin: '0 0 4px', lineHeight: 1.5 }}>• {w}</p>
                    ))}
                  </div>
                )}

                {/* Bullet comparisons */}
                <BulletComparisonList bullets={result.bullets} />
              </div>
            </div>
          </section>
        )}

        {/* ── FEATURES ─────────────────────────────────────────────────────── */}
        {phase !== 'result' && (
          <section style={{ maxWidth: 1100, margin: '0 auto', padding: '56px 40px' }}>
            <div style={{ textAlign: 'center', marginBottom: 48 }}>
              <p className="section-eyebrow">Why PivotPath</p>
              <h2 style={{ fontSize: 36, fontWeight: 700, letterSpacing: '-0.03em' }}>Built for Career Changers</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
              {[
                { Icon: ArrowRight, title: 'Transferable Skill Mapping', desc: 'Our AI understands that "Conflict Resolution" in hospitality is "Stakeholder Management" in tech. No experience is ever wasted.' },
                { Icon: Shield, title: '100% Honest Rewrites', desc: 'We translate your real experience — never inflate, fabricate, or suggest skills you don\'t have. Your integrity is the product.' },
                { Icon: BarChart3, title: 'ATS-First Architecture', desc: 'Every output is structured for modern ATS systems. Optimized keyword density, clean formatting, no black-hat tricks.' },
              ].map(({ Icon, title, desc }) => (
                <div key={title} className="glass-card" style={{ padding: '28px 26px', transition: 'all 0.2s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(124,200,255,0.2)' }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)' }}
                >
                  <div style={{
                    width: 44, height: 44, borderRadius: 12, marginBottom: 18,
                    background: 'linear-gradient(135deg, rgba(26,111,255,0.14), rgba(0,212,255,0.09))',
                    border: '1px solid rgba(124,200,255,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={20} color="#7cc8ff" />
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 10 }}>{title}</div>
                  <div style={{ fontSize: 13.5, color: '#666', lineHeight: 1.7 }}>{desc}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── FINAL CTA ─────────────────────────────────────────────────────── */}
        {phase !== 'result' && (
          <section style={{ maxWidth: 700, margin: '0 auto', padding: '40px 40px 100px' }}>
            <div style={{
              padding: '56px 48px', borderRadius: 20, textAlign: 'center',
              background: 'linear-gradient(135deg, rgba(26,111,255,0.08), rgba(0,212,255,0.05))',
              border: '1px solid rgba(124,200,255,0.12)',
            }}>
              <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 14 }}>
                Ready to Pivot?
              </div>
              <p style={{ color: '#666', fontSize: 15, lineHeight: 1.7, marginBottom: 30 }}>
                Join thousands of professionals who landed new roles by speaking the exact language of their target industry.
              </p>
              <a href="#engine" style={{ textDecoration: 'none' }}>
                <button className="btn-primary" style={{ fontSize: 15, padding: '13px 34px' }}>
                  Try PivotPath Free <ChevronRight size={15} style={{ display: 'inline' }} />
                </button>
              </a>
              <div style={{ marginTop: 18, display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
                {['No account needed', 'Data never stored', 'Free to try'].map((t) => (
                  <span key={t} style={{ fontSize: 12, color: '#444', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ color: '#7cc8ff' }}>✓</span> {t}
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── FOOTER ───────────────────────────────────────────────────────── */}
        <footer style={{
          borderTop: '1px solid rgba(255,255,255,0.05)',
          padding: '24px 40px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          maxWidth: 1100, margin: '0 auto',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: 'linear-gradient(135deg, #1a6fff, #00d4ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: '#fff' }}>P</div>
            <span style={{ fontSize: 14, color: '#444' }}>PivotPath</span>
          </div>
          <div style={{ fontSize: 11, color: '#333', fontFamily: 'var(--font-dm-mono)' }}>
            © 2025 PivotPath · Powered by Gemini
          </div>
        </footer>
      </main>
    </div>
  )
}
