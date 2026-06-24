'use client'
import { Input } from '@/components/ui/input'
import { MAX_BALANCE } from '@/constants/limits'

interface Props {
  value: string
  onChange: (value: string) => void
  maxValue?: number
  placeholder?: string
  className?: string
  currency?: string
}

export function AmountInput({
  value,
  onChange,
  maxValue = MAX_BALANCE,
  placeholder = '0',
  className,
  currency,
}: Props) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/[^0-9.]/g, '')
    if (raw === '' || raw === '.') {
      onChange(raw)
      return
    }
    const num = parseFloat(raw)
    if (!isNaN(num) && num <= maxValue) onChange(raw)
  }

  return (
    <div className="relative flex items-center">
      {currency && (
        <span className="pointer-events-none absolute left-3 text-sm text-muted-foreground">
          {currency}
        </span>
      )}
      <Input
        type="text"
        inputMode="decimal"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className={currency ? `pl-10 ${className ?? ''}`.trim() : className}
      />
    </div>
  )
}
