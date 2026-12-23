import type { Week } from "../../../../../lib/timeline";

// The baby's models, a file a week (../models), each fetched when it's needed.
// Made by scripts/baby/make.ts; one made by hand goes in by the same name.
const FILES = import.meta.glob<string>("../models/week-*.glb", { query: "?url", import: "default", eager: true });

/** Where a week's model is, or undefined for a week without one. */
export function modelUrl(week: Week): string | undefined {
  return FILES[`../models/week-${String(week).padStart(2, "0")}.glb`];
}
