'use client'
import { useRef, useState } from 'react'
import { MAX_BALANCE } from '@/constants/limits'

interface Props {
  value:        string
  onChange:     (value: string) => void
  maxValue?:    number
  placeholder?: string
  className?:   string
}

function toFormatted(raw: string): string {
  if (!raw || raw === '.') return raw
  const dotIdx = raw.indexOf('.')
  const intPart = dotIdx >= 0 ? raw.slice(0, dotIdx) : raw
  const decPart = dotIdx >= 0 ? raw.slice(dotIdx) : ''
  const n = parseInt(intPart || '0', 10)
  if (isNaN(n)) return raw
  return n.toLocaleString('en-US') + decPart
}

export function AmountInput({
  value,
  onChange,
  maxValue = MAX_BALANCE,
  placeholder = '0',
  className,
}: Props) {
  const inputRef              = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/[^0-9.]/g, '')

    const dotCount = (raw.match(/\./g) ?? []).length
    if (dotCount > 1) return

    if (!raw || raw === '.') {
      onChange('')
      return
    }

    const num = parseFloat(raw)
    if (isNaN(num) || num > maxValue) return

    onChange(raw)

    requestAnimationFrame(() => {
      if (inputRef.current) {
        const pos = toFormatted(raw).length
        inputRef.current.setSelectionRange(pos, pos)
      }
    })
  }

  const displayValue = toFormatted(value)

  return (
    <div
      className={className}
      style={{
        display:       'flex',
        alignItems:    'center',
        height:        '40px',
        borderRadius:  '12px',
        background:    'rgba(0,0,0,0.20)',
        border:        focused
          ? '1px solid rgba(99,102,241,0.5)'
          : '1px solid rgba(255,255,255,0.10)',
        overflow:      'hidden',
        width:         '100%',
        boxSizing:     'border-box',
        transition:    'border-color 0.15s',
      }}
    >
      <span
        style={{
          paddingLeft:   '12px',
          paddingRight:  '4px',
          fontSize:      '15px',
          fontWeight:    700,
          color:         '#94A3B8',
          userSelect:    'none',
          pointerEvents: 'none',
          flexShrink:    0,
          lineHeight:    1,
        }}
      >
        $
      </span>
      <input
        ref={inputRef}
        type="text"
        inputMode="decimal"
        value={displayValue}
        onChange={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        style={{
          flex:         1,
          minWidth:     0,
          height:       '100%',
          background:   'transparent',
          border:       'none',
          outline:      'none',
          fontSize:     '14px',
          fontWeight:   600,
          color:        'inherit',
          paddingLeft:  '2px',
          paddingRight: '12px',
        }}
      />
    </div>
  )
}
