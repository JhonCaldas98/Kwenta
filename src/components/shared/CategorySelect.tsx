'use client'
import { useCategories } from '@/hooks/useCategories'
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
  type?: 'expense' | 'income' | 'all'
  placeholder?: string
  className?: string
}

export function CategorySelect({
  value,
  onChange,
  type = 'all',
  placeholder = 'Categoría',
  className,
}: Props) {
  const { categories } = useCategories()
  const filtered =
    type === 'all' ? categories : categories.filter((c) => c.type === type)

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
        {filtered.map((cat) => (
          <SelectItem key={cat.id} value={cat.id}>
            <span className="flex items-center gap-2">
              <span
                className="inline-block h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: cat.color }}
              />
              {cat.name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
      </Select>
    </>
  )
}
