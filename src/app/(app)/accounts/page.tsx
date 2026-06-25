'use client'
import { useState } from 'react'
import { useAccounts } from '@/hooks/useAccounts'
import { AccountCard } from '@/components/accounts/AccountCard'
import { AccountForm } from '@/components/accounts/AccountForm'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export default function AccountsPage() {
  const { accounts, loading } = useAccounts()
  const active = accounts.filter((a) => !a.deletedAt)
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Cuentas</h1>
        <Button size="sm" onClick={() => setDialogOpen(true)}>+ Nueva cuenta</Button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={(open) => setDialogOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva cuenta</DialogTitle>
          </DialogHeader>
          <AccountForm onSuccess={() => setDialogOpen(false)} />
        </DialogContent>
      </Dialog>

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
