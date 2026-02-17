'use client'

import { useCallback, useRef, useState } from 'react'
import { Upload, FileText, X, CheckCircle } from 'lucide-react'

interface UploadZoneProps {
  onFile: (file: File) => void
  file: File | null
  onClear: () => void
  disabled?: boolean
}

export function UploadZone({ onFile, file, onClear, disabled }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(
    (f: File) => {
      setError(null)
      if (f.type !== 'application/pdf') {
        setError('Please upload a PDF file.')
        return
      }
      if (f.size > 10 * 1024 * 1024) {
        setError('File must be under 10 MB.')
        return
      }
      onFile(f)
    },
    [onFile]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const f = e.dataTransfer.files[0]
      if (f) handleFile(f)
    },
    [handleFile]
  )

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) handleFile(f)
  }

  const borderColor = isDragging
    ? 'rgba(124,200,255,0.6)'
    : file
    ? 'rgba(74,222,128,0.4)'
    : error
    ? 'rgba(248,113,113,0.4)'
    : 'rgba(255,255,255,0.12)'

  const bgColor = isDragging
    ? 'rgba(124,200,255,0.05)'
    : file
    ? 'rgba(74,222,128,0.03)'
    : 'rgba(255,255,255,0.02)'

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={handleChange}
        disabled={disabled}
      />

      {/* Drop Zone */}
      <div
        onClick={() => !disabled && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        style={{
          height: 180,
          borderRadius: 12,
          border: `2px dashed ${borderColor}`,
          background: bgColor,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          cursor: disabled ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s ease',
          opacity: disabled ? 0.5 : 1,
        }}
      >
        {file ? (
          <>
            {/* Success state */}
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: 'rgba(74,222,128,0.12)',
              border: '1px solid rgba(74,222,128,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <CheckCircle size={20} color="#4ade80" />
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#4ade80', fontSize: 14, fontWeight: 500 }}>{file.name}</div>
              <div style={{ color: '#555', fontSize: 12, marginTop: 2, fontFamily: 'var(--font-dm-mono)' }}>
                {(file.size / 1024).toFixed(0)} KB · PDF ready
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Upload state */}
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: isDragging ? 'rgba(124,200,255,0.12)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${isDragging ? 'rgba(124,200,255,0.3)' : 'rgba(255,255,255,0.08)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s',
            }}>
              {isDragging ? <FileText size={20} color="#7cc8ff" /> : <Upload size={20} color="#555" />}
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: isDragging ? '#7cc8ff' : '#aaa', fontSize: 14, transition: 'color 0.2s' }}>
                {isDragging ? 'Drop your resume here' : 'Drop your resume PDF here'}
              </div>
              <div style={{ color: '#444', fontSize: 12, marginTop: 2 }}>
                or <span style={{ color: '#7cc8ff', textDecoration: 'underline' }}>click to browse</span> · max 10 MB
              </div>
            </div>
          </>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div style={{ marginTop: 8, fontSize: 12, color: '#f87171', display: 'flex', alignItems: 'center', gap: 6 }}>
          <X size={12} /> {error}
        </div>
      )}

      {/* Clear button */}
      {file && !disabled && (
        <button
          onClick={(e) => { e.stopPropagation(); onClear(); }}
          style={{
            position: 'absolute', top: 10, right: 10,
            width: 24, height: 24, borderRadius: 6,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#666',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#f87171' }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#666' }}
        >
          <X size={12} />
        </button>
      )}
    </div>
  )
}
