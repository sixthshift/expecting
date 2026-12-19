// The lists Expecting knows: the shopping, the Planner's one list of what to
// get (docs/product/planner.md), and the bag, It's time's. Each has its
// sections and its own words for a line's states. Their lines come from the
// Library (an item's `lines`).

import type { LineState } from "./lines";

/** What a list calls each state: no mark first. */
type Words = Record<"none" | LineState, string>;

const GET: Words = { none: "To get", arranged: "Arranged", got: "Got", "not-needed": "Not needed" };

type ListDef = {
  title: string;
  /** What it's for, in one sentence. */
  about: string;
  /** Its sections, in order: key to heading. */
  sections: Readonly<Record<string, string>>;
  /** The heading over your own lines, put in no section. */
  yours: string;
  words: Words;
  /** Takes sections of your own (the shopping's), after its own. */
  ownSections?: true;
};

/** The lists Expecting knows, in the order they're shown. */
export const LISTS = {
  shopping: {
    title: "Shopping",
    about: "Everything to have at home before the baby comes, for the baby and for her, got together over the months.",
    sections: {
      furniture: "Furniture",
      sleep: "Sleep",
      car: "The car",
      pram: "The pram",
      feeding: "Feeding time",
      changing: "Changing time",
      bathing: "Bath time",
      care: "Health and care",
      clothes: "Baby clothes",
      play: "Play and settling",
      home: "Around the home",
      "for-you": "For her",
      freezer: "Freezer meals",
    },
    yours: "Also",
    words: GET,
    ownSections: true,
  },
  // It's time's (docs/product/its-time.md): packed ahead, and its last things, the
  // lines that can only go in on the night, ticked off there.
  bag: {
    title: "The bag",
    about: "The hospital bag: packed ahead, and the last things on the night.",
    sections: {
      papers: "Papers",
      "for-her": "For her",
      "for-baby": "For the baby",
      "for-partner": "For the support partner",
      last: "Last thing, on the night",
    },
    yours: "Also",
    words: { none: "To pack", arranged: "Set aside", got: "Packed", "not-needed": "Not needed" },
  },
} as const satisfies Record<string, ListDef>;

type ListId = keyof typeof LISTS;

/** A built-in list, by id. */
export function listOf(id: string): ListDef | undefined {
  return Object.hasOwn(LISTS, id) ? LISTS[id as ListId] : undefined;
}

/** The bag's section packed on the night, ticked off on It's time. */
export const LAST_THING = "last";

/** The Planner's one list, of what to get. */
export const SHOPPING = "shopping";

/** The bag, It's time's. */
export const BAG = "bag";

/** Whether a list takes sections of your own. */
export function takesOwnSections(listId: string): boolean {
  const def: ListDef | undefined = listOf(listId);
  return def?.ownSections === true;
}

/** What a list calls its states: a built-in list its own words, yours the usual. */
export function wordsFor(listId: string): Words {
  return listOf(listId)?.words ?? GET;
}
