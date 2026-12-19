import {
  Armchair,
  Baby,
  Bath,
  BriefcaseMedical,
  Car,
  Heart,
  House,
  Layers,
  ListTodo,
  type LucideIcon,
  Luggage,
  Milk,
  Moon,
  Shirt,
  ShoppingBasket,
  Snowflake,
  Sparkles,
  ToyBrick,
} from "lucide-react";

/** Each list's icon. */
const LIST_ICONS: Record<string, LucideIcon> = { shopping: ShoppingBasket, bag: Luggage };

/** Each section's icon, by its key; your own sections share one. */
const SECTION_ICONS: Record<string, LucideIcon> = {
  sleep: Moon,
  furniture: Armchair,
  car: Car,
  pram: Baby,
  care: BriefcaseMedical,
  feeding: Milk,
  changing: Layers,
  bathing: Bath,
  clothes: Shirt,
  play: ToyBrick,
  home: House,
  "for-you": Heart,
  freezer: Snowflake,
};

export function listIcon(listId: string): LucideIcon {
  return LIST_ICONS[listId] ?? ListTodo;
}

/** A section's icon: a built-in one's own, the rest (yours, and your lines in none) one for all. */
export function sectionIcon(key: string | null): LucideIcon {
  return (key !== null ? SECTION_ICONS[key] : undefined) ?? Sparkles;
}
