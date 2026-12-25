import { BookA, CalendarCheck, CircleHelp, HandCoins, HeartHandshake, HeartPulse, type LucideIcon, Route, Signpost, Sparkles } from "lucide-react";
import type { Tone } from "../../../../components/IconChip";
import type { Door } from "../../../../lib/library/doors";

/** Each door's icon, on its tile and on the quiet door's line. */
export const DOOR_ICONS: Record<Door, LucideIcon> = {
  "can-i": CircleHelp,
  normal: HeartPulse,
  surprises: Sparkles,
  glossary: BookA,
  moments: CalendarCheck,
  decisions: Signpost,
  money: HandCoins,
  guides: Route,
  hard: HeartHandshake,
};

/** Each door's colour on its tile: appointments for what happens at one, keep for money, read for know-how; the rest are the brand's. */
export const DOOR_TONES: Partial<Record<Door, Tone>> = {
  normal: "appointments",
  surprises: "read",
  glossary: "keep",
  moments: "appointments",
  money: "keep",
  guides: "read",
};
