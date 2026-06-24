// Adapted from kwenta mobile — pickLang dependency removed; defaults to Spanish (es).
// Language switching can be wired to a store later if needed.

const FREQUENCY_LABELS_I18N = {
  es: { daily: 'Diario', weekly: 'Semanal', biweekly: 'Quincenal', monthly: 'Mensual', yearly: 'Anual', once: 'Una vez' },
  en: { daily: 'Daily', weekly: 'Weekly', biweekly: 'Biweekly', monthly: 'Monthly', yearly: 'Yearly', once: 'One time' },
}

type Lang = 'es' | 'en'

let _lang: Lang = 'es'

/** Set the active language for frequency labels. Defaults to 'es'. */
export function setFrequencyLang(lang: Lang): void {
  _lang = lang
}

/** Frequency labels for the current language. */
export function frequencyLabels(): Record<string, string> {
  return FREQUENCY_LABELS_I18N[_lang]
}

/** { value, label } options for pickers, in the current language. */
export function frequencyOptions() {
  return Object.entries(frequencyLabels()).map(([value, label]) => ({ value, label }))
}

// --- Frecuencias personalizadas: "every:<n>:<unit>" (unit = day|week|month|year) ---

export type CustomUnit = 'day' | 'week' | 'month' | 'year'

const UNIT_LABELS_I18N = {
  es: { day: ['día', 'días'], week: ['semana', 'semanas'], month: ['mes', 'meses'], year: ['año', 'años'] },
  en: { day: ['day', 'days'], week: ['week', 'weeks'], month: ['month', 'months'], year: ['year', 'years'] },
}

/** Opciones de unidad para el selector de frecuencia personalizada. */
export function unitOptions(): { value: CustomUnit; label: string }[] {
  const l = UNIT_LABELS_I18N[_lang] as Record<CustomUnit, [string, string]>
  return (['day', 'week', 'month', 'year'] as CustomUnit[]).map((u) => ({ value: u, label: l[u][1] }))
}

/** Construye el string de frecuencia personalizada. */
export function buildCustomFrequency(n: number, unit: CustomUnit): string {
  return `every:${Math.max(1, Math.floor(n) || 1)}:${unit}`
}

/** Parsea "every:N:unit"; null si no es personalizada. */
export function parseCustomFrequency(frequency: string): { n: number; unit: CustomUnit } | null {
  if (!frequency.startsWith('every:')) return null
  const [, nStr, unit] = frequency.split(':')
  const n = parseInt(nStr, 10)
  if (!n || !['day', 'week', 'month', 'year'].includes(unit)) return null
  return { n, unit: unit as CustomUnit }
}

/** Etiqueta legible de una frecuencia personalizada: "Cada 3 meses". */
export function customFrequencyLabel(n: number, unit: CustomUnit): string {
  const l = UNIT_LABELS_I18N[_lang] as Record<CustomUnit, [string, string]>
  const word = n === 1 ? l[unit][0] : l[unit][1]
  return _lang === 'es' ? `Cada ${n} ${word}` : `Every ${n} ${word}`
}
