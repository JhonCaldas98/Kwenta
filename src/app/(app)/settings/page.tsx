'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useAuth }         from '@/hooks/useAuth'
import { useTransactions } from '@/hooks/useTransactions'
import { useAccounts }     from '@/hooks/useAccounts'
import { useCategories }   from '@/hooks/useCategories'
import { useKwentaData }   from '@/providers/FirestoreProvider'
import { exportTransactionsCSV } from '@/lib/export'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { AmountInput } from '@/components/shared/AmountInput'
import type { Category } from '@/types'

const COLORS = [
  '#6366F1', '#10B981', '#F59E0B', '#EF4444',
  '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6',
]

export default function SettingsPage() {
  const { signOut }      = useAuth()
  const { allTransactions } = useTransactions()
  const { accounts }     = useAccounts()
  const { categories, addCategory, updateCategory, removeCategory } = useCategories()
  const { uid }          = useKwentaData()
  const router           = useRouter()

  // Add-category form state
  const [showCatForm, setShowCatForm] = useState(false)
  const [catName,   setCatName]       = useState('')
  const [catType,   setCatType]       = useState<'expense' | 'income'>('expense')
  const [catColor,  setCatColor]      = useState('#6366F1')
  const [catBudget, setCatBudget]     = useState('')
  const [catError,  setCatError]      = useState('')
  const [saving,    setSaving]        = useState(false)

  // Delete confirmation
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  // Inline edit state
  const [editingId,    setEditingId]    = useState<string | null>(null)
  const [editName,     setEditName]     = useState('')
  const [editColor,    setEditColor]    = useState('#6366F1')

  function handleStartEdit(cat: Category) {
    setEditingId(cat.id)
    setEditName(cat.name)
    setEditColor(cat.color ?? '#6366F1')
    setPendingDelete(null)
  }

  async function handleSaveEdit(cat: Category) {
    try {
      await updateCategory({ ...cat, name: editName.trim(), color: editColor })
      toast.success('Categoría actualizada')
    } catch {
      toast.error('Error al guardar')
    } finally {
      setEditingId(null)
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault()
    if (!catName.trim()) { setCatError('El nombre es obligatorio'); return }
    setCatError('')
    setSaving(true)
    const now = Date.now()
    const cat: Category = {
      id:           nanoid(),
      userId:       uid,
      name:         catName.trim(),
      type:         catType,
      icon:         'pricetag',
      color:        catColor,
      budgetMonthly: catBudget ? parseFloat(catBudget) : null,
      createdAt:    now,
      updatedAt:    now,
    }
    try {
      await addCategory(cat)
      toast.success('Categoría creada')
      setCatName('')
      setCatBudget('')
      setShowCatForm(false)
    } catch {
      setCatError('Error al guardar. Intenta de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteCategory(id: string) {
    try {
      await removeCategory(id)
      toast.success('Categoría eliminada')
    } catch {
      toast.error('Error al eliminar')
    } finally {
      setPendingDelete(null)
    }
  }

  function handleExportCSV() {
    try {
      exportTransactionsCSV(allTransactions, accounts, categories)
      toast.success('CSV descargado')
    } catch {
      toast.error('Error al exportar')
    }
  }

  async function handleSignOut() {
    try {
      await signOut()
      await fetch('/api/logout', { method: 'POST' })
      router.push('/login')
    } catch {
      toast.error('Error al cerrar sesión')
    }
  }

  const expenseCategories = categories.filter((c) => c.type === 'expense')
  const incomeCategories  = categories.filter((c) => c.type === 'income')

  return (
    <div className="p-6 space-y-8 max-w-2xl">
      <h1 className="text-2xl font-bold">Configuración</h1>

      {/* ── Exportar datos ─────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Exportar datos</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Descarga todos tus movimientos como archivo CSV compatible con Excel.
          </p>
          <Button variant="outline" onClick={handleExportCSV}>
            Exportar CSV
          </Button>
        </CardContent>
      </Card>

      {/* ── Categorías ─────────────────────────────────── */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Categorías</CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setShowCatForm((v) => !v)
                setCatError('')
                setCatName('')
                setCatBudget('')
                setCatColor('#6366F1')
                setCatType('expense')
              }}
            >
              {showCatForm ? 'Cancelar' : '+ Nueva'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Inline add form */}
          {showCatForm && (
            <form
              onSubmit={handleAddCategory}
              className="space-y-3 pb-4 border-b border-border"
            >
              <div className="space-y-1">
                <Label htmlFor="cat-name">Nombre</Label>
                <Input
                  id="cat-name"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Ej. Transporte"
                />
              </div>

              <div className="space-y-1">
                <Label>Tipo</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={catType === 'expense' ? 'default' : 'outline'}
                    onClick={() => setCatType('expense')}
                  >
                    Gasto
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={catType === 'income' ? 'default' : 'outline'}
                    onClick={() => setCatType('income')}
                  >
                    Ingreso
                  </Button>
                </div>
              </div>

              <div className="space-y-1">
                <Label>Color</Label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Color ${c}`}
                      onClick={() => setCatColor(c)}
                      className="w-7 h-7 rounded-full border-2 transition-all"
                      style={{
                        backgroundColor: c,
                        borderColor: catColor === c ? 'white' : 'transparent',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="cat-budget">Presupuesto mensual (opcional)</Label>
                <AmountInput
                  value={catBudget}
                  onChange={setCatBudget}
                  placeholder="0"
                />
              </div>

              {catError && (
                <p className="text-sm text-destructive">{catError}</p>
              )}

              <Button type="submit" size="sm" disabled={saving}>
                {saving ? 'Guardando...' : 'Crear categoría'}
              </Button>
            </form>
          )}

          {/* Category list */}
          {categories.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Sin categorías. Crea la primera con el botón &ldquo;+ Nueva&rdquo;.
            </p>
          ) : (
            <div className="space-y-4">
              {expenseCategories.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Gastos
                  </p>
                  <div className="space-y-1">
                    {expenseCategories.map((cat) => (
                      <CategoryRow
                        key={cat.id}
                        cat={cat}
                        pendingDelete={pendingDelete}
                        onDeleteRequest={setPendingDelete}
                        onDeleteConfirm={handleDeleteCategory}
                        onDeleteCancel={() => setPendingDelete(null)}
                        editingId={editingId}
                        editName={editName}
                        editColor={editColor}
                        onEditStart={handleStartEdit}
                        onEditSave={handleSaveEdit}
                        onEditCancel={() => setEditingId(null)}
                        onEditNameChange={setEditName}
                        onEditColorChange={setEditColor}
                      />
                    ))}
                  </div>
                </div>
              )}

              {incomeCategories.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Ingresos
                  </p>
                  <div className="space-y-1">
                    {incomeCategories.map((cat) => (
                      <CategoryRow
                        key={cat.id}
                        cat={cat}
                        pendingDelete={pendingDelete}
                        onDeleteRequest={setPendingDelete}
                        onDeleteConfirm={handleDeleteCategory}
                        onDeleteCancel={() => setPendingDelete(null)}
                        editingId={editingId}
                        editName={editName}
                        editColor={editColor}
                        onEditStart={handleStartEdit}
                        onEditSave={handleSaveEdit}
                        onEditCancel={() => setEditingId(null)}
                        onEditNameChange={setEditName}
                        onEditColorChange={setEditColor}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Separator />

      {/* ── Sesión ─────────────────────────────────────── */}
      <div>
        <Button variant="destructive" onClick={handleSignOut}>
          Cerrar sesión
        </Button>
      </div>
    </div>
  )
}

/* ── Sub-component: one category row ──────────────── */
interface CategoryRowProps {
  cat:            Category
  pendingDelete:  string | null
  onDeleteRequest: (id: string) => void
  onDeleteConfirm: (id: string) => void
  onDeleteCancel:  () => void
  // inline edit
  editingId:        string | null
  editName:         string
  editColor:        string
  onEditStart:      (cat: Category) => void
  onEditSave:       (cat: Category) => void
  onEditCancel:     () => void
  onEditNameChange: (v: string) => void
  onEditColorChange:(v: string) => void
}

const ROW_COLORS = [
  '#6366F1', '#10B981', '#F59E0B', '#EF4444',
  '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6',
]

function CategoryRow({
  cat,
  pendingDelete,
  onDeleteRequest,
  onDeleteConfirm,
  onDeleteCancel,
  editingId,
  editName,
  editColor,
  onEditStart,
  onEditSave,
  onEditCancel,
  onEditNameChange,
  onEditColorChange,
}: CategoryRowProps) {
  const isConfirming = pendingDelete === cat.id
  const isEditing    = editingId === cat.id

  if (isEditing) {
    return (
      <div className="flex flex-col gap-2 py-2 border-b border-border">
        <Input
          value={editName}
          onChange={(e) => onEditNameChange(e.target.value)}
          placeholder="Nombre"
          className="h-7 text-sm"
        />
        <div className="flex gap-1.5 flex-wrap">
          {ROW_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Color ${c}`}
              onClick={() => onEditColorChange(c)}
              className="w-6 h-6 rounded-full border-2 transition-all"
              style={{
                backgroundColor: c,
                borderColor: editColor === c ? 'white' : 'transparent',
              }}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            className="h-7 text-xs px-3"
            onClick={() => onEditSave(cat)}
          >
            Guardar
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs px-3"
            onClick={onEditCancel}
          >
            Cancelar
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between text-sm py-1.5 gap-2">
      <span className="flex items-center gap-2 min-w-0">
        <span
          className="w-3 h-3 rounded-full shrink-0"
          style={{ backgroundColor: cat.color ?? '#6366F1' }}
        />
        <span className="truncate">{cat.name}</span>
      </span>

      {isConfirming ? (
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-muted-foreground">¿Eliminar?</span>
          <button
            onClick={() => onDeleteConfirm(cat.id)}
            className="text-xs text-destructive hover:underline"
          >
            Sí
          </button>
          <button
            onClick={onDeleteCancel}
            className="text-xs text-muted-foreground hover:underline"
          >
            No
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => onEditStart(cat)}
            className="text-xs text-muted-foreground hover:text-foreground shrink-0 transition-colors"
          >
            Editar
          </button>
          <button
            onClick={() => onDeleteRequest(cat.id)}
            className="text-xs text-muted-foreground hover:text-destructive shrink-0 transition-colors"
          >
            Eliminar
          </button>
        </div>
      )}
    </div>
  )
}
