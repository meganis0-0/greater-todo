import {
  Briefcase,
  Home,
  ShoppingCart,
  Heart,
  Book,
  Code,
  Star,
  Flag,
  type LucideIcon,
} from 'lucide-react'

const ICON_MAP: Record<string, LucideIcon> = {
  briefcase: Briefcase,
  home: Home,
  'shopping-cart': ShoppingCart,
  heart: Heart,
  book: Book,
  code: Code,
  star: Star,
  flag: Flag,
}

export function getProjectIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? Briefcase
}
