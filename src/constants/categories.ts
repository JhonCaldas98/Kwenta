export const DEFAULT_EXPENSE_CATEGORIES = [
  { name: 'Alimentación', icon: 'restaurant', color: '#F59E0B' },
  { name: 'Transporte', icon: 'car', color: '#3B82F6' },
  { name: 'Hogar', icon: 'home', color: '#8B5CF6' },
  { name: 'Salud', icon: 'medical', color: '#EF4444' },
  { name: 'Entretenimiento', icon: 'film', color: '#EC4899' },
  { name: 'Ropa', icon: 'shirt', color: '#06B6D4' },
  { name: 'Educación', icon: 'school', color: '#10B981' },
  { name: 'Tecnología', icon: 'phone-portrait', color: '#6366F1' },
  { name: 'Mascotas', icon: 'paw', color: '#F97316' },
  { name: 'Otros', icon: 'ellipsis-horizontal', color: '#64748B' },
]

export const DEFAULT_INCOME_CATEGORIES = [
  { name: 'Salario', icon: 'briefcase', color: '#22C55E' },
  { name: 'Freelance', icon: 'laptop', color: '#10B981' },
  { name: 'Inversiones', icon: 'trending-up', color: '#06B6D4' },
  { name: 'Regalo', icon: 'gift', color: '#F59E0B' },
  { name: 'Otros ingresos', icon: 'cash', color: '#64748B' },
]

export const CATEGORIES = [...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES]
