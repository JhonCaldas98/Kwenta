'use client'
import { formatCurrency } from '@/lib/format'
import type { Account } from '@/types'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

const TYPE_LABELS: Record<string, string> = {
  efectivo: 'Efectivo', corriente: 'Corriente', ahorros: 'Ahorros',
  crédito: 'Crédito', inversión: 'Inversión', otro: 'Otro',
}

export function AccountCard({ account }: { account: Account }) {
  return (
    <Link href={`/accounts/${account.id}`}>
      <div
        className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-4 rounded-2xl transition-all hover:brightness-110 active:scale-[0.99] cursor-pointer"
        style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-lg font-black text-white shrink-0"
          style={{ background: `linear-gradient(135deg, ${account.color}, ${account.color}80)` }}
        >
          {account.name.charAt(0).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-bold text-foreground truncate">{account.name}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {TYPE_LABELS[account.type] ?? account.type}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <p className="text-base font-extrabold text-foreground">
            {formatCurrency(account.balance, account.currency)}
          </p>
          <ChevronRight className="h-4 w-4 text-white/20" />
        </div>
      </div>
    </Link>
  )
}
