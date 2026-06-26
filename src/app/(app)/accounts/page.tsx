'use client'
import { useState } from 'react'
import { Plus, Wallet } from 'lucide-react'
import { useAccounts } from '@/hooks/useAccounts'
import { AccountCard } from '@/components/accounts/AccountCard'
import { AccountForm } from '@/components/accounts/AccountForm'
import { formatCurrency } from '@/lib/format'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'

function SkeletonCard() {
  return (
    <div className="flex items-center gap-4 px-5 py-4 rounded-2xl animate-pulse" style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="w-11 h-11 rounded-xl bg-white/10" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 w-28 rounded-full bg-white/10" />
        <div className="h-2.5 w-16 rounded-full bg-white/06" />
      </div>
      <div className="h-4 w-20 rounded-full bg-white/10" />
    </div>
  )
}

export default function AccountsPage() {
  const { accounts, loading } = useAccounts()
  const active = accounts.filter((a) => !a.deletedAt)
  const [dialogOpen, setDialogOpen] = useState(false)

  const totalBalance = active.reduce((sum, a) => sum + a.balance * a.exchangeRate, 0)
  const primaryCurrency = active[0]?.currency ?? 'COP'

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-5 sm:px-6 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Mis finanzas</p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-0.5">Cuentas</h1>
        </div>
        <button
          onClick={() => setDialogOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95"
          style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
        >
          <Plus className="h-4 w-4" /> Nueva
        </button>
      </div>

      {/* Balance total */}
      {!loading && active.length > 0 && (
        <div
          className="relative rounded-2xl overflow-hidden p-4 sm:p-5"
          style={{ background: 'linear-gradient(135deg, #1E293B, #0F172A)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div className="absolute -top-10 -right-6 w-36 h-36 rounded-full bg-indigo-500/[0.07] pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-2">
              <Wallet className="h-4 w-4 text-muted-foreground" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                Balance total · {active.length} {active.length === 1 ? 'cuenta' : 'cuentas'}
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-foreground">
              {formatCurrency(totalBalance, primaryCurrency)}
            </p>
          </div>
        </div>
      )}

      {/* Lista */}
      {loading ? (
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : active.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-16 rounded-2xl gap-3"
          style={{ background: '#1E293B', border: '1px dashed rgba(255,255,255,0.08)' }}
        >
          <Wallet className="h-10 w-10 text-white/10" />
          <p className="text-sm text-muted-foreground text-center">
            Aún no tienes cuentas.<br />Crea una para comenzar.
          </p>
          <button
            onClick={() => setDialogOpen(true)}
            className="mt-1 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110"
            style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
          >
            Crear cuenta
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {active.map((acc) => <AccountCard key={acc.id} account={acc} />)}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva cuenta</DialogTitle>
          </DialogHeader>
          <AccountForm onSuccess={() => setDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
