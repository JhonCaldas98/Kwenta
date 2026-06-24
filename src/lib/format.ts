/**
 * Single source of truth for money formatting. COP-first (the app's base
 * currency) with es-CO grouping, but accepts the account/transaction currency
 * so values in other currencies render correctly instead of being forced to COP.
 */
import { getCurrencyDef } from '@/constants/currencies'

export function formatCurrency(amount: number, currency = 'COP'): string {
  const decimals = getCurrencyDef(currency)?.decimals ?? 0
  return amount.toLocaleString('es-CO', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}
