// Every save, the whole way. A save is written twice: `apply` is what the
// phone shows at once, and the server function is what's kept. Here each runs
// for real, on real rows, and the two must agree; otherwise the page changes
// under you when the server's answer comes back.
//
// Each story is one query's saves in the order a couple might make them. Every
// step checks three things:
//
//   the phone was right     `apply` over what was fetched is what's fetched next
//   a fetch may have it     `apply` over an answer that already has it changes nothing
//   it may be sent twice    (the answer was lost on the way back) and is kept once
import type { QueryKey } from "@tanstack/react-query";
import { beforeAll, describe, expect, test } from "vitest";
import type { AnySave } from "../../src/app/model/saves";
import { addDays, todayISO } from "../../src/lib/dates";
import { SQUARES } from "../../src/lib/drawer/bingo";
import { type Phone, twoPhones, useServer } from "./helpers";

useServer();
let sam: Phone;
let alex: Phone;
let saves: Map<string, AnySave>;
let queries: Map<string, () => Promise<unknown>>;
/** Every save defined beside a server function, listed in saves.ts or not. */
let defined: string[];
let keepOnPhone: typeof import("../../src/app/model/uploads").keepOnPhone;
let connect: (id: string) => void;

// Every server function is loaded, the whole server with them: seconds on a busy machine.
const SETUP_MS = 60_000;

beforeAll(async () => {
  ({ sam, alex } = await twoPhones());
  const { SAVES } = await import("../../src/app/model/saves");
  saves = new Map(SAVES.map((save) => [save.key, save]));
  ({ keepOnPhone } = await import("../../src/app/model/uploads"));
  // Each save names its query by key; what fetches it is the options exported beside it.
  queries = new Map();
  defined = [];
  for (const load of Object.values(import.meta.glob<Record<string, unknown>>("../../src/api/rpc/*.ts")))
    for (const [name, exported] of Object.entries(await load())) {
      if (name.endsWith("Saves")) defined.push(...Object.values(exported as Record<string, AnySave>).map((save) => save.key));
      const options = exported as { queryKey?: QueryKey; queryFn?: () => Promise<unknown> } | null;
      if (options?.queryKey && options.queryFn) queries.set(JSON.stringify(options.queryKey), options.queryFn);
    }
  const { getDb } = await import("../../src/server/core/db");
  const { ConnectionsRepo } = await import("../../src/db/models/connections/repo");
  connect = (name) => {
    const repo = new ConnectionsRepo(getDb());
    const client = repo.register(name, ["https://claude.ai/cb"]);
    repo.redeem(repo.allow(client.id, sam.person.id, "c", "https://claude.ai/cb"), client.id, "https://claude.ai/cb", () => true);
  };
}, SETUP_MS);

type Options = {
  /** Made on Alex's phone rather than Sam's. */
  by?: "alex";
  /** Why the phone can't show quite what the server will say, usually something it may not know. */
  differs?: string;
  /** The server turns it away, and the phone never showed it. */
  refused?: true;
  /** Kept as a set, so the order it's fetched in says nothing. */
  anyOrder?: true;
  /** Minutes before the step before it, for one that arrives late. */
  late?: number;
};
type Step = readonly [key: string, input: unknown, options?: Options];

// Saves keep the time they were made, so each is made a minute after the last.
const began = Date.now() - 20 * 3_600_000;
let minute = 0;
const nextTime = (late = 0) => new Date(began + (++minute - late) * 60_000).toISOString();

async function fetchFor(phone: Phone, save: AnySave): Promise<unknown> {
  const fetch = queries.get(JSON.stringify(save.query));
  if (!fetch) throw new Error(`No query exported for ${JSON.stringify(save.query)}`);
  return phone.run(fetch);
}

async function take([key, input, { by, differs, refused, anyOrder, late }]: readonly [string, unknown, Options]) {
  const save = saves.get(key);
  if (!save) throw new Error(`No save called ${key}`);
  const phone = by === "alex" ? alex : sam;
  const made = { at: nextTime(late), by: phone.person.id };
  const inOrder = (data: unknown) => (anyOrder ? (data as { id: string }[]).toSorted((a, b) => a.id.localeCompare(b.id)) : data);
  const shown = (data: unknown) => save.apply(structuredClone(data), input, made);

  const before = await fetchFor(phone, save);
  const send = () => phone.run(() => save.send(input, made), made.at);
  if (refused) {
    await expect(send()).rejects.toThrow();
    expect(await fetchFor(phone, save), "turned away, so nothing kept").toEqual(before);
    expect(shown(before), "turned away, so nothing shown").toEqual(before);
    return;
  }
  await send();
  const kept = await fetchFor(phone, save);
  // One that differs must still differ, or it needn't say so.
  if (differs) expect(shown(before)).not.toEqual(kept);
  else expect(inOrder(shown(before)), "what the phone showed, and what was kept").toEqual(inOrder(kept));
  expect(inOrder(shown(kept)), "applied over an answer that already has it").toEqual(inOrder(kept));

  await send();
  expect(await fetchFor(phone, save), "sent a second time").toEqual(kept);
}

const id = (n: number) => `${String(n).padStart(8, "0")}-0000-4000-8000-000000000000`;
const TODAY = todayISO();
const SOON = addDays(TODAY, 10);
const LATER = addDays(TODAY, 20);
const PDF = new Blob(["%PDF-1.7\n..."]);
const JPEG = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4])]);
const CARD = SQUARES.slice(0, 24).map((s) => s.id);
const entry = (n: number, more: object) => ({ id: id(n), day: TODAY, time: null, ...more });

const STORIES: Record<string, Step[]> = {
  "the plan": [
    ["setTicked", { taskId: "book-rsv-vaccine", ticked: true }],
    ["setTicked", { taskId: "book-rsv-vaccine", ticked: false }],
    ["setTracked", { itemId: "hospital-tour", tracked: true }],
    ["setTracked", { itemId: "hospital-tour", tracked: false }, { by: "alex" }],
    ["setSkipped", { taskId: "book-rsv-vaccine", skipped: true }],
    ["setSkipped", { taskId: "book-rsv-vaccine", skipped: false }],
    ["addOwnTask", { id: id(1), title: " Pick up the pram ", dueOn: SOON }],
    ["addOwnTask", { id: id(2), title: "Wash the wraps", dueOn: LATER }],
    ["setTicked", { taskId: id(1), ticked: true }],
    ["deleteOwnTask", { id: id(1) }],
  ],
  appointments: [
    ["addAppointment", { id: id(1), title: " 20-week scan ", day: SOON, time: null, place: " ", notes: " Full bladder " }],
    ["addAppointment", { id: id(2), title: "Midwife", day: LATER, time: "10:30", place: "Clinic", notes: null }, { by: "alex" }],
    ["editAppointment", { id: id(1), title: " Scan ", day: LATER, time: "09:15", place: "", notes: " Bring the referral " }, { by: "alex" }],
    ["editAppointment", { id: id(9), title: "Not here", day: SOON, time: null, place: null, notes: null }, { refused: true }],
    ["deleteAppointment", { id: id(9) }],
  ],
  // After appointments: a question is for one.
  questions: [
    ["addQuestion", { id: id(1), text: "  Is iron OK? ", appointmentId: id(1) }],
    ["addQuestion", { id: id(2), text: "Can he stay the night?", appointmentId: id(1), itemId: "hospital-tour" }, { by: "alex" }],
    ["moveQuestion", { id: id(1), appointmentId: id(2) }],
    ["markAsked", { id: id(1), answer: " Yes, with food " }],
    ["reopenQuestion", { id: id(1) }],
    ["markAsked", { id: id(1), answer: " " }],
    ["deleteQuestion", { id: id(1) }],
  ],
  "an appointment taken away": [["deleteAppointment", { id: id(1) }]],
  "the names game": [
    ["addName", { id: id(1), name: " iris " }],
    ["voteName", { id: id(1), liked: false }],
    ["addName", { id: id(2), name: "IRIS" }],
    // Undone, today's superlike is there to use again.
    ["superlikeName", { id: id(9), name: "Iris", day: TODAY }],
    ["unvoteName", { name: "IRIS" }],
    // Taken off the shortlist, then typed again: it's back.
    ["superlikeName", { id: id(9), name: "Iris", day: TODAY }],
    ["takeOffName", { id: id(1) }],
    ["unvoteName", { name: "Iris" }],
    ["addName", { id: id(8), name: "Iris" }],
    ["swipeName", { id: id(3), name: "Hazel", liked: true }],
    ["swipeName", { id: id(4), name: "Ada", liked: false }],
    ["unvoteName", { name: "ADA" }, { differs: "a deck name neither of you has voted on leaves the game, and the phone can't say whether the other has" }],
    ["unvoteName", { name: "iris" }],
    ["swipeName", { id: id(5), name: "Hazel", liked: true }, { by: "alex", differs: "you both like it" }],
    ["superlikeName", { id: id(6), name: "Olive", day: TODAY }],
    ["unvoteName", { name: "Olive" }, { differs: "as Ada" }],
    ["superlikeName", { id: id(3), name: "hazel", day: TODAY }],
    ["takeOffName", { id: id(3) }, { by: "alex" }],
    ["addName", { id: id(7), name: "Hazel" }, { differs: "the other's like still counts" }],
  ],
  "the answers": [
    ["saveAnswer", { key: "cover", answer: "yes" }],
    ["saveAnswer", { key: "cover", answer: "no" }, { by: "alex" }],
    ["saveAnswer", { key: "cover", answer: null }],
  ],
  extras: [
    [
      "setExtras",
      [
        { id: "baby-shower", on: true },
        { id: "nursery", on: true },
      ],
    ],
    ["setExtras", [{ id: "baby-shower", on: false }], { by: "alex", anyOrder: true }],
  ],
  settings: [
    ["saveSettings", { dueDate: "2027-03-08" }],
    ["saveSettings", { baby: "boy" }],
    ["saveSettings", { dueDate: null, baby: undefined }],
  ],
  "Emergency info": [
    ["saveEmergency", { carerPhone: " 0400 000 000 ", allergies: "Penicillin  \n" }],
    ["saveEmergency", { carerPhone: "0400 000 000" }, { by: "alex" }],
    ["saveEmergency", { carerPhone: " " }, { by: "alex", differs: "a field cleared is gone, so who cleared it isn't kept: the change before it is the last" }],
  ],
  "the Journal": [
    ["addNote", entry(1, { body: " Told Mum ", kind: "note", fromBoth: false })],
    // Only a letter is from you both.
    ["addNote", entry(4, { body: "Only a note", kind: "note", fromBoth: true })],
    ["editNote", entry(4, { body: "Still a note", kind: "note", fromBoth: true })],
    ["addNote", entry(2, { body: "Dear you", kind: "letter", fromBoth: true, time: "21:00" }), { by: "alex" }],
    ["editNote", entry(1, { body: " Told Mum and Dad ", kind: "letter", fromBoth: true, time: "08:00" }), { by: "alex" }],
    ["addMovement", entry(3, { time: "21:40", body: " ", different: true })],
    ["editMovement", entry(3, { time: "21:10", body: " Hiccups ", different: false })],
    ["editMovement", entry(1, { time: "21:10", body: "A note isn't one", different: true })],
    ["editNote", entry(3, { body: "Nor a movement a note", kind: "note", fromBoth: false })],
    ["deleteNote", { id: id(1) }],
    ["deleteMovement", { id: id(3) }],
  ],
  firsts: [
    ["markFirst", { key: "first-kick", day: addDays(TODAY, -2) }],
    ["markFirst", { key: "first-kick", day: addDays(TODAY, -3) }, { by: "alex" }],
    ["setFirstWords", { key: "first-kick", body: " On the couch " }],
    ["setFirstWords", { key: "first-kick", body: "At work, missed it" }, { by: "alex" }],
    ["setFirstWords", { key: "first-kick", body: " " }],
    ["unmarkFirst", { key: "first-kick" }],
  ],
  feelings: [
    ["addFeeling", entry(1, { step: "okay", words: ["calm", "calm"], note: " " })],
    ["addFeeling", entry(2, { step: "low", words: ["tired"], note: "Long day", time: "21:10" }), { by: "alex" }],
    ["changeFeeling", entry(1, { step: "rough", words: [], note: " Couldn't sleep ", time: "21:10" })],
    // The other's is theirs alone.
    ["changeFeeling", entry(2, { step: "great", words: [], note: null }), { refused: true }],
    ["deleteFeeling", { id: id(2) }, { refused: true }],
    ["deleteFeeling", { id: id(1) }],
  ],
  "sickness and cravings": [
    ["addAppetite", entry(1, { kind: "sick", time: "04:00", how: "fluids", what: " x ", note: " " })],
    ["addAppetite", entry(2, { kind: "craving", how: "queasy", what: " Olives ", note: null })],
    ["addAppetite", entry(3, { kind: "off", how: null, what: "Coffee", note: null })],
    ["editAppetite", entry(2, { kind: "craving", how: null, what: " Pickles ", note: " Again " }), { by: "alex" }],
    ["editAppetite", entry(1, { kind: "sick", how: "vomited", what: null, note: null })],
    ["deleteAppetite", { id: id(3) }],
  ],
  photos: [
    ["addPhoto", entry(1, { fileId: id(101), kind: "scan", time: "09:40", caption: " 12-week scan " })],
    ["addPhoto", entry(2, { fileId: id(102), kind: "bump", caption: " " }), { by: "alex" }],
    ["editPhoto", entry(1, { kind: "other", caption: " The printout " }), { by: "alex" }],
    ["deletePhoto", { id: id(2) }],
  ],
  papers: [
    ["addPaper", paper(1, { kind: "result", title: " Glucose test ", itemId: "glucose-tolerance-test", note: " " }, [111, 112])],
    ["addPaper", paper(2, { kind: "plan", title: "Birth plan", itemId: null, note: null, handy: true }, [113]), { by: "alex" }],
    ["editPaper", { id: id(1), kind: "letter", title: " GTT ", itemId: null, day: addDays(TODAY, -1), note: " Copy to the GP ", handy: true }, { by: "alex" }],
    ["deletePaper", { id: id(2) }],
  ],
  "the shopping": [
    ["addSection", { id: id(1), title: " The nursery " }],
    ["renameSection", { id: id(1), title: " The baby's room " }],
    ["addLine", { id: id(2), listId: "shopping", title: " Hooks ", section: id(1) }],
    ["addLine", { id: id(3), listId: "shopping", title: "Bouncer", section: null }, { by: "alex" }],
    ["changeLine", { id: id(3), title: " A bouncer ", section: id(1) }],
    ["markLine", { lineId: id(2), state: "got", how: "second-hand", note: null }],
    ["markLine", { lineId: id(2), state: "arranged", how: "bought", note: " Mum's lending hers " }, { by: "alex" }],
    ["markLine", { lineId: id(2), state: null, how: null, note: " " }],
    ["markLine", { lineId: id(3), state: "got", how: null, note: null }],
    ["changeLine", { id: id(2), title: "Hooks", section: null }],
    // With its section go the bouncer and its mark; the hooks stay.
    ["deleteSection", { id: id(1) }],
    ["markLine", { lineId: id(2), state: "got", how: null, note: null }],
    ["deleteLine", { id: id(2) }],
  ],
  "your people": [
    ["addCirclePerson", { id: id(1), name: " Mum ", note: " Sam's " }],
    ["addCirclePerson", { id: id(2), name: "Priya", note: " " }, { by: "alex" }],
    ["renameCirclePerson", { id: id(1), name: " Mum (Jo) ", note: " " }],
    ["setCirclePerson", { id: id(1), patch: { visit: "hospital", hears: "first" } }],
    ["setCirclePerson", { id: id(1), patch: { help: " the school run ", mealDay: "2027-02-03", hears: null } }],
    ["addGift", { id: id(3), personId: id(1), what: " A blanket " }],
    ["addGift", { id: id(4), personId: id(2), what: "The pram" }, { by: "alex" }],
    ["addGift", { id: id(5), personId: id(9), what: "From nobody here" }],
    ["thankGift", { id: id(3), thanked: true }],
    ["thankGift", { id: id(3), thanked: true }, { by: "alex" }],
    ["thankGift", { id: id(3), thanked: false }],
    ["deleteGift", { id: id(3) }],
    ["deleteCirclePerson", { id: id(2) }],
    ["setAnnouncement", { body: " She's here! " }],
    ["setAnnouncement", { body: " " }, { by: "alex" }],
  ],
  "who does what": [
    ["pickJob", { jobId: "nappies", pick: "me" }],
    ["pickJob", { jobId: "nappies", pick: "together" }],
    ["pickJob", { jobId: "nappies", pick: "you" }, { by: "alex", differs: "the other's answer, once you've given yours" }],
    ["unpickJob", { jobId: "nappies" }],
  ],
  "a question a week": [
    ["answerWeekly", { week: 20, body: " The cups of tea " }],
    ["answerWeekly", { week: 21, body: "Google" }],
    ["answerWeekly", { week: 20, body: "Tea, mostly" }],
    ["answerWeekly", { week: 21, body: "Ask Mum" }, { by: "alex", differs: "the other's answer, once you've given yours" }],
    ["answerWeekly", { week: 20, body: " " }],
  ],
  bingo: [
    ["dealCard", { squares: CARD }],
    ["dealCard", { squares: SQUARES.slice(1, 25).map((s) => s.id) }, { by: "alex" }],
    ["markSquare", { squareId: CARD[1], day: TODAY, note: " the lady at Woolies " }],
    ["markSquare", { squareId: CARD[1], day: addDays(TODAY, -1), note: null }],
    ["unmarkSquare", { squareId: CARD[1] }],
    ["unmarkSquare", { squareId: CARD[5] }],
  ],
  "what you've read": [
    ["markRead", { itemId: "rsv-vaccine" }],
    ["markRead", { itemId: "rsv-vaccine" }],
    ["markRead", { itemId: "rsv-vaccine" }, { by: "alex" }],
  ],
  "It's time: a false alarm": [
    ["beginStart", { id: id(1), waters: false }],
    ["beginContraction", { id: id(2), startId: id(1) }],
    ["endStart", { startId: id(1), ended: "home" }],
    // It has ended, and takes nothing more.
    ["tickStart", { startId: id(1), key: "bag-chargers", ticked: true }],
  ],
  "It's time: the night, from two phones": [
    ["beginStart", { id: id(11), waters: true }],
    // The other phone opened its own; it's the same night.
    ["beginStart", { id: id(12), waters: false }, { by: "alex" }],
    ["setWaters", { startId: id(11), waters: null }],
    ["setWaters", { startId: id(12), waters: "clear" }, { by: "alex" }],
    ["beginContraction", { id: id(13), startId: id(11) }],
    ["noteContraction", { id: id(13), note: " Had to stop " }],
    // One begun while another goes ends it.
    ["beginContraction", { id: id(14), startId: id(11) }],
    // A tap that arrives after a later one.
    ["beginContraction", { id: id(15), startId: id(11) }, { late: 2.5 }],
    ["endContraction", { id: id(14), startId: id(11), startedAt: new Date(began).toISOString() }],
    // An end whose beginning never came.
    ["endContraction", { id: id(16), startId: id(11), startedAt: new Date().toISOString() }],
    ["noteContraction", { id: id(13), note: " " }],
    ["deleteContraction", { id: id(16) }],
    ["addStartLine", { id: id(17), title: " Feed the cat " }],
    ["tickStart", { startId: id(11), key: id(17), ticked: true }],
    ["tickStart", { startId: id(11), key: "bag-chargers", ticked: true }, { by: "alex" }],
    ["tickStart", { startId: id(11), key: "bag-chargers", ticked: false }],
    ["deleteStartLine", { id: id(17) }],
    ["leaveStart", { startId: id(11) }],
    ["leaveStart", { startId: id(11) }, { by: "alex" }],
    ["beginContraction", { id: id(18), startId: id(11) }],
    ["endStart", { startId: id(11), ended: "there" }],
  ],
  "It's time: saves before the start they name": [
    ["endContraction", { id: id(22), startId: id(21), startedAt: new Date(began).toISOString() }, { differs: "who opened it comes with the start itself" }],
    ["beginStart", { id: id(21), waters: false }, { late: 2 * 24 * 60 }],
    ["deleteStart", { id: id(21) }],
  ],
  quiet: [
    ["setQuiet", { kind: "news" }],
    ["setQuiet", { kind: "loss" }, { by: "alex" }],
    // A loss doesn't become hard news.
    ["setQuiet", { kind: "news" }],
    ["clearQuiet", null],
  ],
};

function paper(n: number, more: object, files: number[]) {
  const pages = files.map((f) => ({ fileId: id(f), type: "application/pdf", name: `page-${f}.pdf`, size: PDF.size }));
  return { id: id(n), day: TODAY, handy: false, ...more, pages };
}

/** Before a photo or a paper is saved, its files are made ready on the phone (src/app/model/uploads.ts). */
async function readyFiles([key, input]: Step) {
  if (key === "addPhoto") {
    const parts = { original: JPEG, display: JPEG, thumb: JPEG };
    await keepOnPhone((input as { fileId: string }).fileId, { name: "IMG_1.jpg", type: "image/jpeg", size: JPEG.size, width: 4, height: 3, parts });
  }
  if (key === "addPaper")
    for (const { fileId, name, size } of (input as ReturnType<typeof paper>).pages)
      await keepOnPhone(fileId, { name, type: "application/pdf", size, width: null, height: null, parts: { original: PDF } });
}

describe("what the phone shows is what's kept", () => {
  for (const [story, steps] of Object.entries(STORIES))
    test(story, async () => {
      for (const [i, step] of steps.entries()) {
        await readyFiles(step);
        await take([step[0], step[1], step[2] ?? {}]).catch(async (error) => {
          const refused = error instanceof Response ? `: ${error.status} ${await error.text()}` : "";
          throw new Error(`${story}, step ${i + 1}, ${step[0]} ${JSON.stringify(step[1])}${refused}`, { cause: error });
        });
      }
    });
});

// Putting back takes the whole record as it was kept, so there's nothing to write out here.
test.each([
  ["restoreNote", "addNote", "deleteNote", entry(31, { body: "Told Mum", kind: "letter", fromBoth: true })],
  ["restoreMovement", "addMovement", "deleteMovement", entry(32, { time: "21:40", body: "Hiccups", different: true })],
  ["restoreAppetite", "addAppetite", "deleteAppetite", entry(33, { kind: "craving", how: null, what: "Olives", note: null })],
])("%s puts it back as it was", async (restore, add, remove, input) => {
  await take([add, input, {}]);
  const save = saves.get(add)!;
  const record = ((await fetchFor(sam, save)) as { id: string }[]).find((r) => r.id === input.id);
  await take([remove, { id: input.id }, {}]);
  await take([restore, record, { by: "alex" }]);
  expect(await fetchFor(sam, save)).toContainEqual(record);
});

test("disconnecting Claude leaves the others connected", async () => {
  connect("Claude");
  connect("Claude Code");
  const [first] = (await fetchFor(sam, saves.get("disconnect")!)) as { id: string }[];
  await take(["disconnect", { id: first!.id }, {}]);
});

test("every save is listed for the outbox (src/app/model/saves.ts)", () => {
  expect(defined.sort()).toEqual([...saves.keys()].sort());
});

test("every save is in a story", () => {
  const told = [...Object.values(STORIES).flatMap((steps) => steps.map(([key]) => key)), "restoreNote", "restoreMovement", "restoreAppetite", "disconnect"];
  expect([...new Set(told)].sort()).toEqual([...saves.keys()].sort());
});
