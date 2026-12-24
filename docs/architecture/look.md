# Look and motion

Much of Expecting is read at night, by tired people, about something that matters to them. So it's pale and quiet. Colour is used for the thing you can act on, and hardly anywhere else. Nothing bounces, nothing celebrates, and red is kept for things that really are urgent.

The buttons, cards and fields come from a separate library, `@sixthshift/design-system`. This page covers what Expecting adds: its colours, its stork and how things move.

## Theme

One question decides the colours: a boy, a girl, or don't know. The answers give Baby Blue, Baby Pink and Baby Purple. Purple also covers keeping it a surprise, since a pink screen on the bus would give the game away.

### From a colour to a button

A colour goes through three steps before you see it, and knowing them tells you where to make a change.

1. **The palette** (`palette.css`) is the raw colours, each in eleven steps from pale to dark. `bun run palette` generates it, so never edit it by hand. It also writes `docs/palette.html`, which shows everything at once.
2. **The theme** (`base.css` and the three `baby-*.css`) says which palette colour plays which part. In Baby Blue, sky is the *brand*. Mist is the *neutral* in all three.
3. **The design system** turns those parts into names for uses, such as `--fg-subtle` for quiet text.

Components use only the third kind. If a component named `sky` directly, it would stay blue in a purple theme, and might vanish in the dark.

To try a different blue, change the palette's recipe. To make quiet text darker everywhere, change `base.css`. To change one button, ask whether it should really be different from every other.

### Light and dark

The colour belongs to the household, and light or dark to each phone. Dark matters more here than in most apps, because so much happens at night beside somebody asleep. In the dark, the pastels become the fills, with dark text on them, and surfaces get lighter as they come forward.

All six combinations are checked by `test/styles/theme/contrast.test.ts`: 4.5 to 1 for text, 3 to 1 for marks that mean something. If you change a colour and it fails, somebody couldn't have read it.

### Small conventions

- **Colour is an accent.** Don't fill a panel with it, and don't put a coloured stripe down one side of a box. A box has an outline all the way round, or none.
- **Use the pieces that exist:** `Card` for a box, `Muted` for quiet text, `Caption` for small print, `SectionTitle` for a label above a group.
- **Text comes in set sizes.** There's one below the smallest, `text-2xs`, only for labels that must fit a tight space.
- **A form's buttons are `FormActions`.** In a window the main one is at the bottom right, and on a page it's under the fields at the left. It works out which.
- **Headings are in the serif, Fraunces.** Everything else is Figtree.

### The stork

It's drawn once, in `src/components/loading/storkPaths.ts`. It flies while the app first loads, stands still beside the name, and is the icon on the home screen. After changing it, run `bun run icons` to rewrite the icons.

## Motion

Movement is there to explain what just happened. When you tick a task it's struck through, waits a moment, then folds away, with a message offering to undo it. If it simply vanished, you'd wonder what you'd pressed.

There are three speeds, in `src/styles/motion.css`: 120 milliseconds to answer a tap, 200 for something arriving or leaving, 320 for a page. Going deeper slides one way and coming back slides the other. Someone who has asked their phone for less motion gets short fades, from one rule, so you don't need to handle it yourself.

When a page is slow, its outline appears after 400 milliseconds. Any sooner and it would flash on pages that were about to be ready.

A few smaller things:

- The floating "+" moves aside while you scroll down, so it never covers a row.
- On a desktop, `/` searches and `n` adds. Neither works while you're typing.
- When you arrive on a page, its heading takes focus, so a screen reader says where you are.
- The badge on the app's icon counts deadlines coming up, and nothing else. A badge that never clears is one people stop seeing.
