export type CurrencyDef = {
  code: string
  symbol: string
  label: string
  decimals: number
}

export const CURRENCIES: CurrencyDef[] = [
  { code: 'COP', symbol: '$',  label: 'COP — Peso colombiano',       decimals: 0 },
  { code: 'USD', symbol: '$',  label: 'USD — Dólar estadounidense',   decimals: 2 },
  { code: 'EUR', symbol: '€',  label: 'EUR — Euro',                  decimals: 2 },
  { code: 'GBP', symbol: '£',  label: 'GBP — Libra esterlina',       decimals: 2 },
  { code: 'MXN', symbol: '$',  label: 'MXN — Peso mexicano',         decimals: 2 },
  { code: 'ARS', symbol: '$',  label: 'ARS — Peso argentino',        decimals: 2 },
  { code: 'BRL', symbol: 'R$', label: 'BRL — Real brasileño',        decimals: 2 },
  { code: 'PEN', symbol: 'S/', label: 'PEN — Sol peruano',           decimals: 2 },
  { code: 'CLP', symbol: '$',  label: 'CLP — Peso chileno',          decimals: 0 },
  { code: 'VES', symbol: 'Bs', label: 'VES — Bolívar venezolano',    decimals: 2 },
]

export function getCurrencyDef(code: string): CurrencyDef {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0]
}
