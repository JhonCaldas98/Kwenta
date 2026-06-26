'use client'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Target, Plus } from 'lucide-react'
import { useCategories } from '@/hooks/useCategories'
import { useTransactions } from '@/hooks/useTransactions'
import { useAccounts } from '@/hooks/useAccounts'
import { formatCurrency } from '@/lib/format'
import { Input } from '@/components/ui/input'
import type { Category } from '@/types'
import { getCategoryEmoji } from '@/lib/categoryIcon'

const FIELD_LABEL = 'block mb-1 text-[11px] font-bold uppercase tracking-widest text-muted-foreground'

// ── BudgetRow ──────────────────────────────────────────────────────────────────
interface BudgetRowProps {
  cat:      Category
  spent:    number
  pct:      number
  currency: string
  onSave:   (cat: Category, value: number) => Promise<void>
}

function BudgetRow({ cat, spent, pct, currency, onSave }: BudgetRowProps) {
  const [editing,    setEditing]    = useState(false)
  const [inputValue, setInputValue] = useState(String(cat.budgetMonthly ?? ''))
  const [saving,     setSaving]     = useState(false)

  const remaining = (cat.budgetMonthly ?? 0) - spent
  const isOver    = pct >= 100
  const isWarn    = !isOver && pct >= 80

  const barColor = isOver ? '#EF4444' : isWarn ? '#F59E0B' : '#6366F1'
  const bgColor  = isOver ? 'rgba(239,68,68,0.08)' : 'transparent'

  async function handleSave() {
    const parsed = parseFloat(inputValue.replace(/[^0-9.]/g, ''))
    if (isNaN(parsed) || parsed <= 0) { toast.error('Ingresa un monto válido mayor a cero.'); return }
    setSaving(true)
    try { await onSave(cat, parsed); setEditing(false) }
    finally { setSaving(false) }
  }

  return (
    <div
      className="px-4 sm:px-5 py-4 space-y-2.5 transition-all"
      style={{ background: bgColor }}
    >
      {/* Top row */}
      <div className="flex items-center gap-3">
        <div
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: cat.color ?? '#6366F1' }}
        />
        <span className="flex-1 text-sm font-semibold text-foreground truncate">
          {getCategoryEmoji(cat.icon) ? <span className="mr-1">{getCategoryEmoji(cat.icon)}</span> : null}{cat.name}
        </span>

        {editing ? (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={1}
              className="w-28 h-7 text-right text-xs bg-black/20 border-white/10"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false) }}
              autoFocus
            />
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-2.5 py-1 rounded-lg text-xs font-bold text-white"
              style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
            >
              {saving ? '...' : 'OK'}
            </button>
            <button
              onClick={() => setEditing(false)}
              className="px-2 py-1 rounded-lg text-xs text-muted-foreground hover:text-foreground"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            onClick={() => { setInputValue(String(cat.budgetMonthly ?? '')); setEditing(true) }}
            className="text-xs font-semibold transition-colors hover:text-foreground"
            style={{ color: isOver ? '#EF4444' : '#64748B' }}
          >
            {formatCurrency(spent, currency)} / {formatCurrency(cat.budgetMonthly ?? 0, currency)}
          </button>
        )}
      </div>

      {/* Bar */}
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.min(pct, 100)}%`, background: barColor }}
        />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-[11px]">
        <span style={{ color: isOver ? '#EF4444' : '#64748B' }}>
          {isOver
            ? `Excedido en ${formatCurrency(Math.abs(remaining), currency)}`
            : `Disponible ${formatCurrency(remaining, currency)}`}
        </span>
        <span className="font-bold" style={{ color: barColor }}>{Math.round(pct)}% usado</span>
      </div>
    </div>
  )
}

// ── SetBudgetRow ───────────────────────────────────────────────────────────────
interface SetBudgetRowProps {
  cat:    Category
  onSave: (value: number) => Promise<void>
}

function SetBudgetRow({ cat, onSave }: SetBudgetRowProps) {
  const [isOpen,     setIsOpen]     = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [saving,     setSaving]     = useState(false)

  async function handleSave() {
    const parsed = parseFloat(inputValue.replace(/[^0-9.]/g, ''))
    if (isNaN(parsed) || parsed <= 0) { toast.error('Ingresa un monto válido mayor a cero.'); return }
    setSaving(true)
    try { await onSave(parsed); setIsOpen(false); setInputValue('') }
    finally { setSaving(false) }
  }

  return (
    <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color ?? '#6366F1' }} />
        <span className="text-sm font-semibold text-foreground truncate">
          {getCategoryEmoji(cat.icon) ? <span className="mr-1">{getCategoryEmoji(cat.icon)}</span> : null}{cat.name}
        </span>
      </div>

      {isOpen ? (
        <div className="flex items-center gap-2 shrink-0">
          <Input
            type="number"
            min={1}
            placeholder="Monto"
            className="w-28 h-7 text-right text-xs bg-black/20 border-white/10"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') { setIsOpen(false); setInputValue('') } }}
            autoFocus
          />
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-2.5 py-1 rounded-lg text-xs font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
          >
            {saving ? '...' : 'OK'}
          </button>
          <button
            onClick={() => { setIsOpen(false); setInputValue('') }}
            className="px-2 py-1 rounded-lg text-xs text-muted-foreground hover:text-foreground"
          >
            Cancelar
          </button>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-1 shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold text-primary transition-all hover:bg-primary/10"
          style={{ border: '1px solid rgba(99,102,241,0.3)' }}
        >
          <Plus className="h-3 w-3" /> Establecer
        </button>
      )}
    </div>
  )
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function BudgetsPage() {
  const { categories, loading: loadingCats, updateCategory } = useCategories()
  const { transactions, loading: loadingTx }                 = useTransactions()
  const { accounts }                                         = useAccounts()

  const currency = accounts.find((a) => !a.deletedAt)?.currency ?? 'COP'
  const loading  = loadingCats || loadingTx

  const expenseCategories = useMemo(() => categories.filter((c) => c.type === 'expense'), [categories])

  const { budgets, noBudgetCats } = useMemo(() => {
    const now          = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
    const withBudget   = expenseCategories.filter((c) => c.budgetMonthly && c.budgetMonthly > 0)
    const withoutBudget = expenseCategories.filter((c) => !c.budgetMonthly || c.budgetMonthly <= 0)

    const mapped = withBudget.map((cat) => {
      const spent = transactions
        .filter((t) => t.categoryId === cat.id && t.type === 'expense' && t.date >= startOfMonth)
        .reduce((s, t) => s + t.amount, 0)
      const pct = cat.budgetMonthly ? Math.min((spent / cat.budgetMonthly) * 100, 100) : 0
      return { cat, spent, pct }
    })

    return { budgets: mapped, noBudgetCats: withoutBudget }
  }, [expenseCategories, transactions])

  async function handleSaveBudget(cat: Category, value: number) {
    try {
      await updateCategory({ ...cat, budgetMonthly: value })
      toast.success(`Presupuesto de "${cat.name}" actualizado.`)
    } catch {
      toast.error('No se pudo actualizar el presupuesto.')
    }
  }

  if (loading) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex justify-center py-12">
          <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      </div>
    )
  }

  // Totals
  const totalBudget = budgets.reduce((s, { cat }) => s + (cat.budgetMonthly ?? 0), 0)
  const totalSpent  = budgets.reduce((s, { spent }) => s + spent, 0)
  const overallPct  = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-5 sm:px-6 sm:py-6 space-y-5">
      {/* Header */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Control</p>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-0.5">Presupuestos</h1>
      </div>

      {/* Resumen global */}
      {budgets.length > 0 && (
        <div
          className="rounded-2xl p-4 sm:p-5 space-y-3"
          style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Resumen del mes</p>
              <p className="text-xl font-black text-foreground mt-1">
                {formatCurrency(totalSpent, currency)}
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  de {formatCurrency(totalBudget, currency)}
                </span>
              </p>
            </div>
            <div
              className="flex h-12 w-12 items-center justify-center rounded-xl text-sm font-black"
              style={{
                background: overallPct >= 100 ? 'rgba(239,68,68,0.15)' : overallPct >= 80 ? 'rgba(245,158,11,0.15)' : 'rgba(99,102,241,0.15)',
                color: overallPct >= 100 ? '#EF4444' : overallPct >= 80 ? '#F59E0B' : '#818CF8',
              }}
            >
              {overallPct}%
            </div>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)' }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${Math.min(overallPct, 100)}%`,
                background: overallPct >= 100 ? '#EF4444' : overallPct >= 80 ? '#F59E0B' : 'linear-gradient(90deg, #6366F1, #818CF8)',
              }}
            />
          </div>
        </div>
      )}

      {/* Presupuestos activos */}
      {budgets.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-12 rounded-2xl gap-3"
          style={{ background: '#1E293B', border: '1px dashed rgba(255,255,255,0.08)' }}
        >
          <Target className="h-10 w-10 text-white/10" />
          <p className="text-sm text-muted-foreground text-center">
            No hay presupuestos configurados.<br />Establece uno desde las categorías de abajo.
          </p>
        </div>
      ) : (
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {budgets.map(({ cat, spent, pct }, i) => (
            <div key={cat.id} style={{ borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : undefined }}>
              <BudgetRow
                cat={cat}
                spent={spent}
                pct={pct}
                currency={currency}
                onSave={handleSaveBudget}
              />
            </div>
          ))}
        </div>
      )}

      {/* Sin presupuesto */}
      {noBudgetCats.length > 0 && (
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-3">
            Sin presupuesto
          </p>
          <div
            className="rounded-2xl overflow-hidden"
            style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            {noBudgetCats.map((cat, i) => (
              <div key={cat.id} style={{ borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : undefined }}>
                <SetBudgetRow
                  cat={cat}
                  onSave={(value) => handleSaveBudget(cat, value)}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
