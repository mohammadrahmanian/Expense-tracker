import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Briefcase,
  Car,
  Coffee,
  Dumbbell,
  Gift,
  Heart,
  Home,
  Plane,
  Receipt,
  ShoppingBag,
  Tag,
  Tv,
  Utensils,
} from "lucide-react";

export type CategoryIconOption = {
  name: string;
  Icon: LucideIcon;
};

export const ICON_OPTIONS: CategoryIconOption[] = [
  { name: "utensils", Icon: Utensils },
  { name: "car", Icon: Car },
  { name: "shopping-bag", Icon: ShoppingBag },
  { name: "receipt", Icon: Receipt },
  { name: "house", Icon: Home },
  { name: "heart", Icon: Heart },
  { name: "tv", Icon: Tv },
  { name: "plane", Icon: Plane },
  { name: "briefcase", Icon: Briefcase },
  { name: "book-open", Icon: BookOpen },
  { name: "coffee", Icon: Coffee },
  { name: "gift", Icon: Gift },
  { name: "dumbbell", Icon: Dumbbell },
];

export const ICON_BY_NAME = Object.fromEntries(
  ICON_OPTIONS.map(({ name, Icon }) => [name, Icon]),
) as Record<string, LucideIcon>;

/** Neutral icon for categories with no icon or an unknown icon name. */
export const FALLBACK_CATEGORY_ICON: LucideIcon = Tag;

export function getCategoryIcon(iconName?: string | null): LucideIcon {
  return (iconName && ICON_BY_NAME[iconName]) || FALLBACK_CATEGORY_ICON;
}
