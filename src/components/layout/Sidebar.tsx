'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, ArrowLeftRight, Wallet, Target,
  RepeatIcon, BarChart2, Settings, HandCoins, ListChecks,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/dashboard',    label: 'Inicio',        icon: LayoutDashboard },
  { href: '/transactions', label: 'Movimientos',    icon: ArrowLeftRight },
  { href: '/accounts',     label: 'Cuentas',        icon: Wallet },
  { href: '/budgets',      label: 'Presupuestos',   icon: Target },
  { href: '/loans',        label: 'Préstamos',      icon: HandCoins },
  { href: '/goals',        label: 'Metas',          icon: Target },
  { href: '/recurring',    label: 'Pendientes',     icon: ListChecks },
  { href: '/reports',      label: 'Reportes',       icon: BarChart2 },
  { href: '/settings',     label: 'Configuración',  icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 bg-card border-r border-border h-screen sticky top-0">
      <div className="px-4 py-5 border-b border-border">
        <span className="text-lg font-bold text-primary">Kwenta</span>
      </div>
      <nav className="flex-1 py-3 space-y-0.5 px-2 overflow-y-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                active
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
