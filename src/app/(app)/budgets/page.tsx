'use client'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useCategories } from '@/hooks/useCategories'
import { useTransactions } from '@/hooks/useTransactions'
import { useAccounts } from '@/hooks/useAccounts'
import { formatCurrency } from '@/lib/format'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { Category } from '@/types'

interface BudgetRowProps {
  cat: Category
  spent: number
  pct: number
  currency: string
  onSave: (cat: Category, value: number) => Promise<void>
}

function BudgetRow({ cat, spent, pct, currency, onSave }: BudgetRowProps) {
  const [editing, setEditing] = useState(false)
  const [inputValue, setInputValue] = useState(String(cat.budgetMonthly ?? ''))
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    const parsed = parseFloat(inputValue.replace(/[^0-9.]/g, ''))
    if (isNaN(parsed) || parsed <= 0) {
      toast.error('Ingresa un monto válido mayor a cero.')
      return
    }
    setSaving(true)
    try {
      await onSave(cat, parsed)
      setEditing(false)
    } finally {
      setSaving(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleSave()
    if (e.key === 'Escape') setEditing(false)
  }

  const remaining = (cat.budgetMonthly ?? 0) - spent
  const isOver = pct >= 100

  return (
    <Card>
      <CardContent className="pt-4 space-y-2">
        {/* Header row */}
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 font-medium">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: cat.color ?? '#6b7280' }}
            />
            {cat.icon ? <span>{cat.icon}</span> : null}
            {cat.name}
          </span>

          {editing ? (
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={1}
                className="w-32 h-7 text-right text-sm"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus
              />
              <Button size="sm" className="h-7 px-2 text-xs" onClick={handleSave} disabled={saving}>
                {saving ? '...' : 'Guardar'}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2 text-xs"
                onClick={() => setEditing(false)}
              >
                Cancelar
              </Button>
            </div>
          ) : (
            <button
              className={cn(
                'text-xs underline-offset-2 hover:underline cursor-pointer',
                isOver ? 'text-red-400' : 'text-muted-foreground',
              )}
              onClick={() => {
                setInputValue(String(cat.budgetMonthly ?? ''))
                setEditing(true)
              }}
              title="Editar presupuesto"
            >
              {formatCurrency(spent, currency)} / {formatCurrency(cat.budgetMonthly ?? 0, currency)}
            </button>
          )}
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              isOver
                ? 'bg-red-500'
                : pct >= 80
                  ? 'bg-yellow-500'
                  : 'bg-primary',
            )}
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className={cn(isOver ? 'text-red-400 font-medium' : '')}>
            {isOver
              ? `Excedido ${formatCurrency(Math.abs(remaining), currency)}`
              : `Disponible ${formatCurrency(remaining, currency)}`}
          </span>
          <span>{Math.round(pct)}% usado</span>
        </div>
      </CardContent>
    </Card>
  )
}

// ─────────────────────────────────────────────────────────────────────────────

export default function BudgetsPage() {
  const { categories, loading: loadingCats, updateCategory } = useCategories()
  const { transactions, loading: loadingTx } = useTransactions()
  const { accounts } = useAccounts()

  // Derive display currency from first active account; fall back to 'COP'
  const currency = accounts.find((a) => !a.deletedAt)?.currency ?? 'COP'

  const loading = loadingCats || loadingTx

  // Categories without a budget (expense only) for the "set budget" section
  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories],
  )

  const { budgets, noBudgetCats } = useMemo(() => {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime()

    const withBudget = expenseCategories.filter((c) => c.budgetMonthly && c.budgetMonthly > 0)
    const withoutBudget = expenseCategories.filter(
      (c) => !c.budgetMonthly || c.budgetMonthly <= 0,
    )

    const mapped = withBudget.map((cat) => {
      const spent = transactions
        .filter(
          (t) =>
            t.categoryId === cat.id &&
            t.type === 'expense' &&
            t.date >= startOfMonth,
        )
        .reduce((s, t) => s + t.amount, 0)

      const pct = cat.budgetMonthly
        ? Math.min((spent / cat.budgetMonthly) * 100, 100)
        : 0

      return { cat, spent, pct }
    })

    return { budgets: mapped, noBudgetCats: withoutBudget }
  }, [expenseCategories, transactions])

  // ── Inline-editing handler ──────────────────────────────────────────────────
  async function handleSaveBudget(cat: Category, value: number) {
    try {
      await updateCategory({ ...cat, budgetMonthly: value })
      toast.success(`Presupuesto de "${cat.name}" actualizado.`)
    } catch {
      toast.error('No se pudo actualizar el presupuesto.')
    }
  }

  // ── Set-budget for a category that has none ─────────────────────────────────
  const [settingFor, setSettingFor] = useState<string | null>(null)
  const [newBudgetValue, setNewBudgetValue] = useState('')
  const [savingNew, setSavingNew] = useState(false)

  async function handleSetNewBudget(cat: Category) {
    const parsed = parseFloat(newBudgetValue.replace(/[^0-9.]/g, ''))
    if (isNaN(parsed) || parsed <= 0) {
      toast.error('Ingresa un monto válido mayor a cero.')
      return
    }
    setSavingNew(true)
    try {
      await updateCategory({ ...cat, budgetMonthly: parsed })
      toast.success(`Presupuesto de "${cat.name}" configurado.`)
      setSettingFor(null)
      setNewBudgetValue('')
    } catch {
      toast.error('No se pudo guardar el presupuesto.')
    } finally {
      setSavingNew(false)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground text-sm">Cargando presupuestos...</p>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold">Presupuestos</h1>

      {/* ── Active budgets ─────────────────────────────────────────────── */}
      {budgets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center space-y-3">
          <p className="text-muted-foreground text-sm">No hay presupuestos configurados.</p>
          {noBudgetCats.length > 0 && (
            <p className="text-muted-foreground text-xs">
              Configura un presupuesto mensual para alguna de tus categorías de gasto:
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {budgets.map(({ cat, spent, pct }) => (
            <BudgetRow
              key={cat.id}
              cat={cat}
              spent={spent}
              pct={pct}
              currency={currency}
              onSave={handleSaveBudget}
            />
          ))}
        </div>
      )}

      {/* ── Categories without a budget ────────────────────────────────── */}
      {noBudgetCats.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Sin presupuesto
          </h2>
          <div className="space-y-2">
            {noBudgetCats.map((cat) => (
              <Card key={cat.id} size="sm">
                <CardContent className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color ?? '#6b7280' }}
                      />
                      {cat.icon ? <span>{cat.icon}</span> : null}
                      {cat.name}
                    </span>

                    {settingFor === cat.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min={1}
                          placeholder="Monto"
                          className="w-28 h-7 text-right text-sm"
                          value={newBudgetValue}
                          onChange={(e) => setNewBudgetValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSetNewBudget(cat)
                            if (e.key === 'Escape') {
                              setSettingFor(null)
                              setNewBudgetValue('')
                            }
                          }}
                          autoFocus
                        />
                        <Button
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => handleSetNewBudget(cat)}
                          disabled={savingNew}
                        >
                          {savingNew ? '...' : 'Guardar'}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-xs"
                          onClick={() => {
                            setSettingFor(null)
                            setNewBudgetValue('')
                          }}
                        >
                          Cancelar
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-3 text-xs"
                        onClick={() => {
                          setSettingFor(cat.id)
                          setNewBudgetValue('')
                        }}
                      >
                        + Establecer presupuesto
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
