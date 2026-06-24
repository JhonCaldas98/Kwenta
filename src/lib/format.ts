/**
 * Single source of truth for money formatting. COP-first (the app's base
 * currency) with es-CO grouping, but accepts the account/transaction currency
 * so values in other currencies render correctly instead of being forced to COP.
 */
export function formatCurrency(amount: number, currency = 'COP'): string {
  return amount.toLocaleString('es-CO', { style: 'currency', currency, maximumFractionDigits: 0 })
}
