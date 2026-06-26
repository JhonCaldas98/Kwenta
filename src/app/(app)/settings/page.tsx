'use client'
import { useState } from 'react'
import { nanoid } from 'nanoid'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Download, LogOut, Plus, X, Check, Pencil, HelpCircle, ShieldCheck, FileText, Info, Trash2 } from 'lucide-react'
import { deleteUser } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useAuth }         from '@/hooks/useAuth'
import { useTransactions } from '@/hooks/useTransactions'
import { useAccounts }     from '@/hooks/useAccounts'
import { useCategories }   from '@/hooks/useCategories'
import { useKwentaData }   from '@/providers/FirestoreProvider'
import { exportTransactionsCSV } from '@/lib/export'
import { Input } from '@/components/ui/input'
import { AmountInput } from '@/components/shared/AmountInput'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { Category } from '@/types'

const APP_VERSION = '1.0.0'

const COLORS = [
  '#6366F1', '#10B981', '#F59E0B', '#EF4444',
  '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6',
]

const FIELD_LABEL = 'block mb-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground'

// ── CategoryRow ────────────────────────────────────────────────────────────────
interface CategoryRowProps {
  cat:              Category
  pendingDelete:    string | null
  editingId:        string | null
  editName:         string
  editColor:        string
  onDeleteRequest:  (id: string) => void
  onDeleteConfirm:  (id: string) => void
  onDeleteCancel:   () => void
  onEditStart:      (cat: Category) => void
  onEditSave:       (cat: Category) => void
  onEditCancel:     () => void
  onEditNameChange: (v: string) => void
  onEditColorChange:(v: string) => void
}

function CategoryRow({
  cat, pendingDelete, editingId, editName, editColor,
  onDeleteRequest, onDeleteConfirm, onDeleteCancel,
  onEditStart, onEditSave, onEditCancel, onEditNameChange, onEditColorChange,
}: CategoryRowProps) {
  const isConfirming = pendingDelete === cat.id
  const isEditing    = editingId === cat.id

  if (isEditing) {
    return (
      <div className="px-4 sm:px-5 py-3 space-y-2.5" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        <Input
          value={editName}
          onChange={(e) => onEditNameChange(e.target.value)}
          placeholder="Nombre"
          className="h-8 text-sm bg-black/20 border-white/10"
        />
        <div className="flex gap-1.5 flex-wrap">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onEditColorChange(c)}
              className="w-6 h-6 rounded-full border-2 transition-all hover:scale-110"
              style={{ backgroundColor: c, borderColor: editColor === c ? 'white' : 'transparent' }}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onEditSave(cat)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
          >
            <Check className="h-3 w-3" /> Guardar
          </button>
          <button
            onClick={onEditCancel}
            className="px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-white/[0.06]"
          >
            Cancelar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3"
      style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color ?? '#6366F1' }} />
        <span className="text-sm font-medium text-foreground truncate">{cat.name}</span>
      </div>

      {isConfirming ? (
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-muted-foreground">¿Eliminar?</span>
          <button onClick={() => onDeleteConfirm(cat.id)} className="text-xs text-red-400 hover:text-red-300 font-semibold">Sí</button>
          <button onClick={onDeleteCancel} className="text-xs text-muted-foreground hover:text-foreground">No</button>
        </div>
      ) : (
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onEditStart(cat)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/[0.06] transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onDeleteRequest(cat.id)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function SettingsPage() {
  const { signOut }      = useAuth()
  const { allTransactions } = useTransactions()
  const { accounts }     = useAccounts()
  const { categories, addCategory, updateCategory, removeCategory } = useCategories()
  const { uid }          = useKwentaData()
  const router           = useRouter()

  const [showCatForm, setShowCatForm] = useState(false)
  const [catName,   setCatName]       = useState('')
  const [catType,   setCatType]       = useState<'expense' | 'income'>('expense')
  const [catColor,  setCatColor]      = useState('#6366F1')
  const [catBudget, setCatBudget]     = useState('')
  const [catError,  setCatError]      = useState('')
  const [saving,    setSaving]        = useState(false)

  const [deleteAccountOpen,   setDeleteAccountOpen]   = useState(false)
  const [deleteConfirmText,   setDeleteConfirmText]   = useState('')
  const [deletingAccount,     setDeletingAccount]     = useState(false)

  const [pendingDelete, setPendingDelete] = useState<string | null>(null)
  const [editingId,    setEditingId]    = useState<string | null>(null)
  const [editName,     setEditName]     = useState('')
  const [editColor,    setEditColor]    = useState('#6366F1')

  function handleStartEdit(cat: Category) {
    setEditingId(cat.id); setEditName(cat.name); setEditColor(cat.color ?? '#6366F1')
    setPendingDelete(null)
  }

  async function handleSaveEdit(cat: Category) {
    try { await updateCategory({ ...cat, name: editName.trim(), color: editColor }); toast.success('Categoría actualizada') }
    catch { toast.error('Error al guardar') }
    finally { setEditingId(null) }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault()
    if (!catName.trim()) { setCatError('El nombre es obligatorio'); return }
    setCatError('')
    setSaving(true)
    const now = Date.now()
    const cat: Category = {
      id: nanoid(), userId: uid, name: catName.trim(), type: catType,
      icon: 'pricetag', color: catColor,
      budgetMonthly: catBudget ? parseFloat(catBudget) : null,
      createdAt: now, updatedAt: now,
    }
    try {
      await addCategory(cat)
      toast.success('Categoría creada')
      setCatName(''); setCatBudget(''); setShowCatForm(false)
    } catch { setCatError('Error al guardar. Intenta de nuevo.') }
    finally { setSaving(false) }
  }

  async function handleDeleteCategory(id: string) {
    try { await removeCategory(id); toast.success('Categoría eliminada') }
    catch { toast.error('Error al eliminar') }
    finally { setPendingDelete(null) }
  }

  function handleExportCSV() {
    try { exportTransactionsCSV(allTransactions, accounts, categories); toast.success('CSV descargado') }
    catch { toast.error('Error al exportar') }
  }

  async function handleDeleteAccount() {
    setDeletingAccount(true)
    try {
      const currentUser = auth.currentUser
      if (!currentUser) throw new Error('No hay sesión activa')
      await deleteUser(currentUser)
      await fetch('/api/logout', { method: 'POST' })
      toast.success('Cuenta eliminada')
      router.push('/login')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error desconocido'
      if (msg.includes('requires-recent-login')) {
        toast.error('Por seguridad, cierra sesión, vuelve a iniciar y repite la acción.')
      } else {
        toast.error(`No se pudo eliminar la cuenta: ${msg}`)
      }
    } finally {
      setDeletingAccount(false)
      setDeleteAccountOpen(false)
      setDeleteConfirmText('')
    }
  }

  async function handleSignOut() {
    try {
      await signOut()
      await fetch('/api/logout', { method: 'POST' })
      router.push('/login')
    } catch { toast.error('Error al cerrar sesión') }
  }

  const expenseCategories = categories.filter((c) => c.type === 'expense')
  const incomeCategories  = categories.filter((c) => c.type === 'income')

  const CARD = 'rounded-2xl overflow-hidden'
  const CARD_STYLE = { background: '#1E293B', border: '1px solid rgba(255,255,255,0.06)' }
  const SECTION_HEADER = 'text-[11px] font-bold uppercase tracking-widest text-muted-foreground'

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-5 sm:px-6 sm:py-6 space-y-5">
      {/* Header */}
      <div>
        <p className={SECTION_HEADER}>Cuenta</p>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-0.5">Configuración</h1>
      </div>

      {/* Exportar datos */}
      <div className={CARD} style={CARD_STYLE}>
        <div className="px-4 sm:px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-foreground">Exportar datos</p>
            <p className="text-xs text-muted-foreground mt-0.5">Descarga todos tus movimientos como CSV</p>
          </div>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-foreground transition-all hover:brightness-110 active:scale-95 shrink-0"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <Download className="h-4 w-4" /> CSV
          </button>
        </div>
      </div>

      {/* Categorías */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className={SECTION_HEADER}>Categorías</p>
          <button
            onClick={() => { setShowCatForm((v) => !v); setCatError(''); setCatName(''); setCatBudget(''); setCatColor('#6366F1'); setCatType('expense') }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all hover:brightness-110"
            style={{ background: showCatForm ? 'rgba(239,68,68,0.15)' : 'linear-gradient(135deg, #6366F1, #4C1D95)', color: 'white' }}
          >
            {showCatForm ? <><X className="h-3 w-3" /> Cancelar</> : <><Plus className="h-3 w-3" /> Nueva</>}
          </button>
        </div>

        <div className={CARD} style={CARD_STYLE}>
          {/* Add form */}
          {showCatForm && (
            <form onSubmit={handleAddCategory} className="px-4 sm:px-5 pt-4 pb-4 space-y-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div>
                <label className={FIELD_LABEL}>Nombre</label>
                <Input
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Ej. Transporte"
                  className="h-9 bg-black/20 border-white/10"
                />
              </div>

              {/* Tipo */}
              <div>
                <label className={FIELD_LABEL}>Tipo</label>
                <div
                  className="flex gap-1 p-1 rounded-xl mt-1"
                  style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  {[
                    { value: 'expense', label: 'Gasto',   color: '#EF4444', bg: 'rgba(239,68,68,0.15)' },
                    { value: 'income',  label: 'Ingreso',  color: '#22C55E', bg: 'rgba(34,197,94,0.15)'  },
                  ].map(({ value, label, color, bg }) => {
                    const active = catType === value
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setCatType(value as 'expense' | 'income')}
                        className="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all"
                        style={{ background: active ? bg : 'transparent', color: active ? color : '#64748B' }}
                      >
                        {label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Color */}
              <div>
                <label className={FIELD_LABEL}>Color</label>
                <div className="flex gap-2 flex-wrap mt-1">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCatColor(c)}
                      className="w-7 h-7 rounded-full border-2 transition-all hover:scale-110"
                      style={{ backgroundColor: c, borderColor: catColor === c ? 'white' : 'transparent' }}
                    />
                  ))}
                </div>
              </div>

              {/* Presupuesto opcional */}
              <div>
                <label className={FIELD_LABEL}>Presupuesto mensual (opcional)</label>
                <AmountInput value={catBudget} onChange={setCatBudget} placeholder="0" />
              </div>

              {catError && <p className="text-sm text-destructive">{catError}</p>}

              <button
                type="submit"
                disabled={saving}
                className="w-full h-9 rounded-xl text-sm font-bold text-white disabled:opacity-50 transition-all hover:brightness-110"
                style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
              >
                {saving ? 'Guardando...' : 'Crear categoría'}
              </button>
            </form>
          )}

          {categories.length === 0 ? (
            <div className="flex items-center justify-center py-10 text-sm text-muted-foreground">
              Sin categorías. Crea la primera.
            </div>
          ) : (
            <div>
              {expenseCategories.length > 0 && (
                <div>
                  <div className="px-4 sm:px-5 pt-4 pb-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-red-400/70">Gastos</p>
                  </div>
                  {expenseCategories.map((cat) => (
                    <CategoryRow
                      key={cat.id} cat={cat}
                      pendingDelete={pendingDelete} editingId={editingId}
                      editName={editName} editColor={editColor}
                      onDeleteRequest={setPendingDelete}
                      onDeleteConfirm={handleDeleteCategory}
                      onDeleteCancel={() => setPendingDelete(null)}
                      onEditStart={handleStartEdit}
                      onEditSave={handleSaveEdit}
                      onEditCancel={() => setEditingId(null)}
                      onEditNameChange={setEditName}
                      onEditColorChange={setEditColor}
                    />
                  ))}
                </div>
              )}

              {incomeCategories.length > 0 && (
                <div>
                  <div className="px-4 sm:px-5 pt-4 pb-2" style={{ borderTop: expenseCategories.length > 0 ? '1px solid rgba(255,255,255,0.06)' : undefined }}>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-green-400/70">Ingresos</p>
                  </div>
                  {incomeCategories.map((cat) => (
                    <CategoryRow
                      key={cat.id} cat={cat}
                      pendingDelete={pendingDelete} editingId={editingId}
                      editName={editName} editColor={editColor}
                      onDeleteRequest={setPendingDelete}
                      onDeleteConfirm={handleDeleteCategory}
                      onDeleteCancel={() => setPendingDelete(null)}
                      onEditStart={handleStartEdit}
                      onEditSave={handleSaveEdit}
                      onEditCancel={() => setEditingId(null)}
                      onEditNameChange={setEditName}
                      onEditColorChange={setEditColor}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cerrar sesión */}
      <div className={CARD} style={{ ...CARD_STYLE, border: '1px solid rgba(239,68,68,0.15)' }}>
        <div className="px-4 sm:px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-foreground">Cerrar sesión</p>
            <p className="text-xs text-muted-foreground mt-0.5">Salir de tu cuenta en este dispositivo</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-red-400 transition-all hover:brightness-110 active:scale-95 shrink-0"
            style={{ background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.2)' }}
          >
            <LogOut className="h-4 w-4" /> Salir
          </button>
        </div>
      </div>

      {/* Soporte y legales */}
      <div className={CARD} style={CARD_STYLE}>
        <InfoRow
          icon={<HelpCircle className="h-4 w-4" />}
          label="Soporte y ayuda"
          href="mailto:soporte@kwenta.app"
          iconBg="rgba(99,102,241,0.15)"
          iconColor="#818CF8"
        />
        <InfoRow
          icon={<ShieldCheck className="h-4 w-4" />}
          label="Política de privacidad"
          href="/legal"
          iconBg="rgba(100,116,139,0.15)"
          iconColor="#94A3B8"
          border
        />
        <InfoRow
          icon={<FileText className="h-4 w-4" />}
          label="Términos de servicio"
          href="/legal"
          iconBg="rgba(100,116,139,0.15)"
          iconColor="#94A3B8"
          border
        />
        <div
          className="flex items-center gap-3 px-4 sm:px-5 py-3"
          style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}
        >
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
            style={{ background: 'rgba(100,116,139,0.15)' }}
          >
            <Info className="h-4 w-4" style={{ color: '#94A3B8' }} />
          </div>
          <span className="flex-1 text-sm font-medium text-foreground">Versión</span>
          <span className="text-sm font-semibold text-muted-foreground">{APP_VERSION}</span>
        </div>
      </div>

      {/* Eliminar cuenta — bajo énfasis, acción irreversible */}
      <button
        onClick={() => { setDeleteAccountOpen(true); setDeleteConfirmText('') }}
        className="flex w-full items-center justify-center gap-2 py-3 text-[13px] font-semibold text-muted-foreground transition-colors hover:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Eliminar cuenta y datos
      </button>

      {/* Footer */}
      <div className="pb-4 text-center space-y-1">
        <p className="text-[11px] text-muted-foreground">
          Kwenta v{APP_VERSION} · Hecho con amor en Colombia 🇨🇴
        </p>
        <p className="text-[11px] text-muted-foreground opacity-60">
          © {new Date().getFullYear()} Kwenta. Todos los derechos reservados.
        </p>
      </div>

      {/* Dialog eliminar cuenta */}
      <Dialog open={deleteAccountOpen} onOpenChange={(open) => { if (!deletingAccount) { setDeleteAccountOpen(open); setDeleteConfirmText('') } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-400">Eliminar cuenta y datos</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-1">
            <div
              className="rounded-xl p-3.5 text-sm text-red-300 leading-relaxed"
              style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              ⚠️ Esta acción es <strong>permanente e irreversible</strong>. Se eliminarán tu cuenta de Firebase y todos los datos de la nube. Los datos locales en otros dispositivos no se borran automáticamente.
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-2">
                Escribe <span className="font-bold text-foreground">ELIMINAR</span> para confirmar
              </p>
              <Input
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="ELIMINAR"
                className="h-10 bg-black/20 border-white/10 focus:border-red-500/50 font-mono"
              />
            </div>
            <div className="flex gap-2.5 pt-1">
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== 'ELIMINAR' || deletingAccount}
                className="flex-1 rounded-xl py-2.5 text-sm font-bold text-white transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg, #dc2626, #EF4444)' }}
              >
                {deletingAccount ? 'Eliminando...' : 'Eliminar permanentemente'}
              </button>
              <button
                type="button"
                onClick={() => { setDeleteAccountOpen(false); setDeleteConfirmText('') }}
                className="rounded-xl px-5 py-2.5 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground hover:bg-white/[0.06]"
              >
                Cancelar
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoRow({
  icon, label, href, iconBg, iconColor, border = false,
}: {
  icon:       React.ReactNode
  label:      string
  href:       string
  iconBg:     string
  iconColor:  string
  border?:    boolean
}) {
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : '_self'}
      rel="noreferrer"
      className="flex items-center gap-3 px-4 sm:px-5 py-3 transition-colors hover:bg-white/[0.03] cursor-pointer"
      style={border ? { borderTop: '1px solid rgba(255,255,255,0.04)' } : undefined}
    >
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
        style={{ background: iconBg, color: iconColor }}
      >
        {icon}
      </div>
      <span className="flex-1 text-sm font-medium text-foreground">{label}</span>
      <svg className="h-4 w-4 text-muted-foreground/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </a>
  )
}
