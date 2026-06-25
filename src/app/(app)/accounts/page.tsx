'use client'
import Link from 'next/link'
import { useAccounts } from '@/hooks/useAccounts'
import { AccountCard } from '@/components/accounts/AccountCard'
import { Button } from '@/components/ui/button'

export default function AccountsPage() {
  const { accounts, loading } = useAccounts()
  const active = accounts.filter((a) => !a.deletedAt)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Cuentas</h1>
        <Link href="/accounts/new">
          <Button size="sm">+ Nueva</Button>
        </Link>
      </div>
      {loading ? (
        <p className="text-muted-foreground text-sm">Cargando...</p>
      ) : active.length === 0 ? (
        <p className="text-muted-foreground text-sm">No tienes cuentas. ¡Crea una!</p>
      ) : (
        <div className="space-y-3">
          {active.map((acc) => <AccountCard key={acc.id} account={acc} />)}
        </div>
      )}
    </div>
  )
}
