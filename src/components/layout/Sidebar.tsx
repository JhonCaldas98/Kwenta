'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, ArrowLeftRight, Wallet, Target, Flag,
  BarChart2, Settings, HandCoins, ListChecks, CircleUser, LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'

const NAV_ITEMS = [
  { href: '/dashboard',    label: 'Inicio',         icon: LayoutDashboard },
  { href: '/transactions', label: 'Movimientos',    icon: ArrowLeftRight },
  { href: '/accounts',     label: 'Cuentas',        icon: Wallet },
  { href: '/budgets',      label: 'Presupuestos',   icon: Target },
  { href: '/loans',        label: 'Préstamos',      icon: HandCoins },
  { href: '/goals',        label: 'Metas',          icon: Flag },
  { href: '/recurring',    label: 'Recurrentes',    icon: ListChecks },
  { href: '/reports',      label: 'Reportes',       icon: BarChart2 },
  { href: '/settings',     label: 'Configuración',  icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const router   = useRouter()
  const { user, signOut } = useAuth()

  async function handleSignOut() {
    try {
      await signOut()
      await fetch('/api/logout', { method: 'POST' })
      router.push('/login')
    } catch { /* silencioso */ }
  }

  return (
    <aside
      className="hidden md:flex flex-col w-56 shrink-0 h-screen sticky top-0 border-r border-white/[0.06]"
      style={{ background: '#1E293B' }}
    >
      {/* Logo */}
      <div className="px-5 py-[18px] border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-black shrink-0 shadow-md"
            style={{ background: 'linear-gradient(135deg, #6366F1, #4C1D95)' }}
          >
            K
          </div>
          <span className="text-[15px] font-bold text-white tracking-tight">Kwenta</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'relative flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all',
                active
                  ? 'text-white font-semibold'
                  : 'text-white/45 hover:text-white/80 hover:bg-white/[0.05]',
              )}
              style={active ? { background: 'rgba(99,102,241,0.15)' } : undefined}
            >
              {active && (
                <span
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                  style={{ background: '#6366F1' }}
                />
              )}
              <Icon
                className={cn('h-4 w-4 shrink-0', active ? 'text-[#818CF8]' : 'text-white/40')}
              />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Usuario + Cerrar sesión */}
      {user && (
        <div className="px-3 py-3 border-t border-white/[0.06] space-y-1">
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg">
            <CircleUser className="h-4.5 w-4.5 text-white/30 shrink-0" />
            <span className="text-[11px] text-white/40 truncate flex-1">{user.email}</span>
          </div>
          <button
            onClick={handleSignOut}
            className="flex w-full items-center gap-2.5 px-2 py-1.5 rounded-lg text-[12px] font-semibold text-white/30 transition-colors hover:text-red-400 hover:bg-red-500/10"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            Cerrar sesión
          </button>
        </div>
      )}
    </aside>
  )
}
