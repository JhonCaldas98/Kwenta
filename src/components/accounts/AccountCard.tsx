'use client'
import { formatCurrency } from '@/lib/format'
import type { Account } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'

export function AccountCard({ account }: { account: Account }) {
  return (
    <Link href={`/accounts/${account.id}`}>
      <Card className="hover:bg-muted/30 transition-colors cursor-pointer">
        <CardContent className="pt-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
              style={{ backgroundColor: account.color }}
            >
              {account.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="font-medium">{account.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{account.type}</p>
            </div>
          </div>
          <p className="text-lg font-semibold">
            {formatCurrency(account.balance, account.currency)}
          </p>
        </CardContent>
      </Card>
    </Link>
  )
}
