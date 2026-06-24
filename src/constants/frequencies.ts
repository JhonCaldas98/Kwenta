// Adapted from kwenta mobile — pickLang dependency removed; defaults to Spanish (es).
// Language is passed as an optional parameter to each function (SSR-safe).

const FREQUENCY_LABELS_I18N = {
  es: { daily: 'Diario', weekly: 'Semanal', biweekly: 'Quincenal', monthly: 'Mensual', yearly: 'Anual', once: 'Una vez' },
  en: { daily: 'Daily', weekly: 'Weekly', biweekly: 'Biweekly', monthly: 'Monthly', yearly: 'Yearly', once: 'One time' },
}

type Lang = 'es' | 'en'

/** Frequency labels for the given language (defaults to 'es'). */
export function frequencyLabels(lang: Lang = 'es'): Record<string, string> {
  return FREQUENCY_LABELS_I18N[lang]
}

/** { value, label } options for pickers, in the given language (defaults to 'es'). */
export function frequencyOptions(lang: Lang = 'es') {
  return Object.entries(frequencyLabels(lang)).map(([value, label]) => ({ value, label }))
}

/** Flat array of all frequency options in Spanish (es). Mirrors the mobile FREQUENCIES constant. */
export const FREQUENCIES = frequencyOptions()

// --- Frecuencias personalizadas: "every:<n>:<unit>" (unit = day|week|month|year) ---

export type CustomUnit = 'day' | 'week' | 'month' | 'year'

const UNIT_LABELS_I18N = {
  es: { day: ['día', 'días'], week: ['semana', 'semanas'], month: ['mes', 'meses'], year: ['año', 'años'] },
  en: { day: ['day', 'days'], week: ['week', 'weeks'], month: ['month', 'months'], year: ['year', 'years'] },
}

/** Opciones de unidad para el selector de frecuencia personalizada. */
export function unitOptions(lang: Lang = 'es'): { value: CustomUnit; label: string }[] {
  const l = UNIT_LABELS_I18N[lang] as Record<CustomUnit, [string, string]>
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
export function customFrequencyLabel(n: number, unit: CustomUnit, lang: Lang = 'es'): string {
  const l = UNIT_LABELS_I18N[lang] as Record<CustomUnit, [string, string]>
  const word = n === 1 ? l[unit][0] : l[unit][1]
  return lang === 'es' ? `Cada ${n} ${word}` : `Every ${n} ${word}`
}
