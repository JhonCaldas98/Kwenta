'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, ArrowLeftRight, Wallet, BarChart2, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

const TABS = [
  { href: '/dashboard',    label: 'Inicio',      icon: LayoutDashboard },
  { href: '/transactions', label: 'Movimientos', icon: ArrowLeftRight },
  { href: '/accounts',     label: 'Cuentas',     icon: Wallet },
  { href: '/reports',      label: 'Reportes',    icon: BarChart2 },
  { href: '/settings',     label: 'Ajustes',     icon: MoreHorizontal },
]

export function BottomNav() {
  const pathname = usePathname()
  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 border-t border-white/[0.06] flex z-50"
      style={{ background: '#1E293B' }}
    >
      {TABS.map(({ href, label, icon: Icon }) => {
        const active = pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center justify-center py-2.5 gap-1 transition-colors"
          >
            <div
              className={cn(
                'flex items-center justify-center w-8 h-6 rounded-full transition-all',
                active ? 'bg-[#6366F1]/20' : '',
              )}
            >
              <Icon
                className={cn(
                  'h-5 w-5 transition-colors',
                  active ? 'text-[#818CF8]' : 'text-white/40',
                )}
              />
            </div>
            <span
              className={cn(
                'text-[10px] font-semibold transition-colors',
                active ? 'text-[#818CF8]' : 'text-white/40',
              )}
            >
              {label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
