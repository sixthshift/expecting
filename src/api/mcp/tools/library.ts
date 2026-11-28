// The Library's tools: finding an entry from a question asked in a sentence,
// and reading one whole. A private entry (family violence, reproductive
// coercion) is never among them.

import { z } from "zod";
import { builtInItems, loadPage } from "../../../content";
import type { Item } from "../../../content/schema";
import { asText } from "../../../content/text";
import { rank } from "../../../lib/library/search";
import { isTracked } from "../../../lib/planner/tracking";
import { answer, refuse, type Tools } from "../answer";
import { type Known, known } from "../context";
import { entryOf } from "../shapes";

export function libraryTools({ ctx, read }: Tools) {
  read(
    "search_library",
    {
      title: "Search the Library",
      description:
        "Search everything Expecting knows, best matches first: can-I questions (brie, hair dye, flying), symptoms (is this normal?), decisions, payments and entitlements, moments, guides, and the terms. Ask in words or a sentence. Read one with read_library.",
      inputSchema: { query: z.string().min(1).max(200), limit: z.number().int().min(1).max(50).default(10) },
    },
    ({ query, limit }) => {
      const k = known(ctx());
      return answer(
        rank(
          k.items.filter((i) => !i.private),
          query
        )
          .slice(0, limit)
          .map(entryOf)
      );
    }
  );

  read(
    "read_library",
    {
      title: "Read a Library entry",
      description:
        "One Library entry whole, as Markdown, its words fitted to your answers: what it says, its verdict or stakes, the questions it suggests for the next appointment, and its sources. Australian, from its sources; not medical advice.",
      inputSchema: { id: z.string().min(1).max(200) },
    },
    async ({ id }) => {
      const item = builtInItems.find((i) => i.id === id);
      if (!item || item.private) return refuse(`No entry ${id}: search_library finds them.`);
      const k = known(ctx());
      const page = await loadPage(item);
      return answer(
        [
          `# ${item.title}`,
          item.ask ? `*${item.ask}*` : null,
          item.verdict ? `Verdict: ${item.verdict}` : null,
          item.stakes ? `Stakes: ${item.stakes}` : null,
          item.from !== null ? `Weeks ${item.from}–${item.to}` : null,
          item.summary,
          asText(page.doc, k.facts),
          tasksOf(item, k),
          page.appointment.length ? `## To ask at the next appointment\n\n${page.appointment.map((q) => `- ${q}`).join("\n")}` : null,
          page.sources.length ? `## Sources\n\n${page.sources.map((s) => `- [${s.title}](${s.url})`).join("\n")}` : null,
        ]
          .filter(Boolean)
          .join("\n\n")
      );
    }
  );
}

/** An entry's tasks for you, and whether they're on To do: tracked, each done or not for us; or not tracked, for track_entry. */
function tasksOf(item: Item, k: Known): string | null {
  const forYou = k.tasksForYou.filter((t) => t.itemId === item.id);
  const tasks = forYou.length > 0 || k.items.some((i) => i.id === item.id) ? forYou : item.tasks;
  if (tasks.length === 0) return null;
  const tracked = isTracked(item, k.tracking);
  const state = (id: string) => (k.ticks[id] ? ", done" : "") + (tracked && k.skips[id] ? ", not for us (skip_task brings it back)" : "");
  return [
    tracked ? "## Tasks, on your To do" : "## Tasks, not on your To do (track_entry adds them)",
    tasks.map((t) => `- ${t.title} (id ${t.id}; weeks ${t.opens}–${t.due}${t.deadline ? `, deadline week ${t.deadline}` : ""}${state(t.id)})`).join("\n"),
  ].join("\n\n");
}
