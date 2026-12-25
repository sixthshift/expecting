# Offline

Sam photographs the scan printout in the hospital's basement car park. There's no signal. She writes "he waved at us", taps **Keep it**, puts the phone in her bag and drives home. By the time she's there, the photo and the note are on Alex's phone too.

This page is about everything that has to go right for that to work. There are really two separate problems. The phone has to be able to *open* with no connection, and it has to *hold on to* what she kept until someone can receive it.

## Opening with no signal

A web app normally arrives from the server each time you open it. Expecting installs a *service worker*, a small program the browser keeps on the phone, which sits between the app and the network and can answer in the server's place.

When Expecting is installed, the worker downloads the app itself and every Library entry. As Sam uses it, the worker also keeps the last answer the server gave for each page. In the car park, the app asks for its data as usual. The worker tries the network, gives up after four seconds, and hands over the copy it kept.

Four seconds is a deliberate number. No signal is easy, because the request fails at once. Hospital Wi-Fi is the hard case: it's connected, and nothing ever comes back.

So a page Sam has visited shows what it showed last time. A page she has never opened on this phone may have nothing to show. That's why the setup guide tells people to open Emergency info once on each phone.

## Holding on to what was kept

A save doesn't go to the server first. It goes into the *outbox*, a queue on the phone, and is shown on screen straight away, as if it had already worked. Then the outbox tries to send it, for as long as it takes.

Three awkward things can happen, and each explains a rule you'll meet in the code.

**She closes the app before it's sent.** The queue is in the phone's storage, not in memory, so it's still there when she reopens it. That's why a save is written down before anything else happens.

**It's sent, but the reply is lost.** The phone can't tell whether the server got it, so it sends it again. Now the server may see the same note twice. So every note is given its id on the phone, and saving the same id twice keeps one note. The rule in `CLAUDE.md` that `apply` "must give the same answer run twice" comes from here.

**The worker answers with an old copy.** Sam ticks a task, it reaches the server, then the signal drops and the page reloads from a copy made *before* the tick. The task would come back unticked. To prevent that, the phone remembers its recent saves and applies them again over any copy older than they are. A slow answer from the server is treated the same way, if it was asked for before the tick arrived.

If the server refuses a save, the phone drops it, puts the screen back and says **That didn't save**. The one exception is a login that has expired. That save is kept until she logs in again. If Alex logs in on her phone first, it stays there, out of sight, because the server would keep it as his.

Nothing on screen says "offline". That's a choice, and it has a cost: Sam can't see that Alex hasn't got the photo yet.

## What the worker keeps, and for how long

The worker is `src/pwa/worker.js`, written by hand. It exists only in a build, so in development there's nothing between you and the server. If a stale page ever puzzles you in dev, the worker isn't the cause.

It keeps four kinds of thing, and treats each differently.

**The app itself** is fetched while it installs, along with every Library entry. The files are named after their contents, so the phone can use its copy without asking. The exception is the baby's models. They're 25 MB in all, too much to download on the chance someone looks, so each is kept once it's been drawn.

**Answers from the server** go to the network first and fall back to the copy. A new version of the app throws the copies away, because their shape may have changed. So does logging out, or any 401.

**Pictures** come from the copy first, since an uploaded photo never changes. They survive an update. Only small versions are kept. The full original is kept just for papers marked **Keep handy**, which is how the birth plan opens in a basement.

If the phone runs out of room, the worker passes on the server's answer without keeping it. Everything still works with a connection, but that page won't be there without one.

**Something shared from another app** is held until the app has opened, logged in and offered it to the "+". It's kept for an hour at most.

Every address under `/api/` that isn't one of these goes straight to the network. Without that rule, a missing calendar file would be answered with the app's own page, and your phone would try to import it as an appointment.

## The outbox, more exactly

It's in `src/app/model/outbox.ts`, on top of TanStack Query's mutations. Each save is defined next to its server function and listed in `saves.ts`. If you add one and forget to list it, or don't say how it's used, `test/server/saves.test.ts` tells you.

A save is written to `localStorage`, which finishes before the tap does. Anything slower, and closing the app at the wrong moment could lose it. Photos are too big for that, so their bytes go to IndexedDB first, and the photo is drawn from there until it's uploaded.

Saves are sent one at a time, in the order they were made. An untick can't overtake its tick. If the connection drops or leads nowhere, the first save is tried again until it gets through, and the rest wait behind it. A server error is retried a few times, which is enough to outlast a restart. A refusal isn't retried at all.

Each save carries the time it was made on the phone. The server believes that time if it isn't in the future and is less than 60 days old. This is what lets a note written on Tuesday and sent on Thursday land on Tuesday. When both parents change the same thing, the last to arrive wins. The exception is the answers in Settings, where the last one *made* wins.

**What isn't covered:** two tabs open on one phone each send what's waiting. The rule that a save can run twice makes that harmless, but it's untidy.

## Installing, and sharing in

The icons and the manifest are ordinary public files. `bun run icons` writes the icons from the stork's drawing, so don't edit them by hand.

On Android, the manifest offers Expecting in the share sheet. A share is posted to `/share`, an address the server knows nothing about. Only the worker answers it, which is why sharing needs the app installed.

To test any of this, use a build: `bun run build`, then `bun run start`. `e2e/offline.spec.ts` covers the main paths. What's hard to arrange in a browser, such as a connection that goes nowhere or a new version arriving, is in `test/pwa/worker.test.ts`.
