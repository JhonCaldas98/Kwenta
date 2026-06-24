'use client'
import { useAccounts } from '@/hooks/useAccounts'
import { formatCurrency } from '@/lib/format'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Props {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

export function AccountSelect({
  value,
  onChange,
  placeholder = 'Cuenta',
  className,
}: Props) {
  const { accounts } = useAccounts()

  return (
    <>
      {/* base-ui Select.Root.onValueChange types v as string | null | undefined */}
      <Select
        value={value}
        onValueChange={(v) => { if (v != null) onChange(v as string) }}
      >
        <SelectTrigger className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {accounts
          .filter((a) => !a.deletedAt)
          .map((acc) => (
            <SelectItem key={acc.id} value={acc.id}>
              <span className="flex items-center gap-2">
                <span
                  className="inline-block h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: acc.color }}
                />
                <span>{acc.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">
                  {formatCurrency(acc.balance, acc.currency)}
                </span>
              </span>
            </SelectItem>
          ))}
      </SelectContent>
      </Select>
    </>
  )
}
