# Look and motion

Much of Expecting is read at night, by tired people, about something that matters to them. So it should feel like a warm room: oat and cream, dusty colours, a lamp on. Colour says what kind of thing you're looking at. Nothing bounces, nothing celebrates, and red is kept for things that really are urgent.

The buttons, cards and fields come from a separate library, `@sixthshift/design-system`. This page covers what Expecting adds: its colours, its stork and how things move.

## Theme

One question decides the colours: a boy, a girl, or don't know. The answers give Baby Blue, Baby Pink and Baby Purple. Purple also covers keeping it a surprise, since a pink screen on the bus would give the game away. That's why its purple is a greyed heather: a lilac, filling the top of a screen, reads as pink.

### What each colour is for

Each theme has a main colour, for headers, buttons and things to do. Beside it are three more, and each means one kind of thing wherever you meet it.

| | Main | Appointments | What's kept | Reading and questions |
|---|---|---|---|---|
| Baby Purple | heather | dusk | clay | honey |
| Baby Blue | dusk | sage | clay | honey |
| Baby Pink | rose | mauve | sage | honey |

The strip has a colour for each trimester too. `tones.css` holds all of this. To put something in one of these colours, set `data-brand="keep"` on it, or give `IconChip` a `tone`. Everything inside then takes that colour, from the same names it always used.

### Cosy, not crayon

The first try at more colour used clean, bright pastels, all as strong as each other. It looked like a box of crayons. Three things fixed it, and undoing any of them brings the crayons back:

- **Dusty.** Each colour has little chroma, and most lean warm. The recipe in `scripts/palette.ts` says where the limit is.
- **Warm underneath.** Pages are oat, cards are cream and text is cocoa. There's no pure white and no blue-grey.
- **One large field.** The bar at the top is the only big area of strong colour, and on Home it runs on behind the baby. After that it's an icon, a progress bar, the pale band at the head of a card, or a single tinted card. A grid of tiles stays cream, with the colour in the icons.

### From a colour to a button

A colour goes through three steps before you see it, and knowing them tells you where to make a change.

1. **The palette** (`palette.css`) is the raw colours, each in eleven steps from pale to dark. `bun run palette` generates it, so never edit it by hand. It also writes `docs/palette.html`, which shows everything at once.
2. **The theme** (`base.css` and the three `baby-*.css`) says which palette colour plays which part. In Baby Blue, dusk is the *brand*. Oat is the *neutral* in all three.
3. **The design system** turns those parts into names for uses, such as `--fg-subtle` for quiet text.

Components use only the third kind. If a component named `dusk` directly, it would stay blue in a purple theme, and might vanish in the dark.

To try a different blue, change the palette's recipe. To make quiet text darker everywhere, change `base.css`. To change one button, ask whether it should really be different from every other.

### Light and dark

The colour belongs to the household, and light or dark to each phone. Dark matters more here than in most apps, because so much happens at night beside somebody asleep. In the dark, the pastels become the fills, with dark text on them, and surfaces get lighter as they come forward. A tinted panel is always the theme's own deep shade, whatever it's for, because a dark honey or clay panel looks like mud. Its icon keeps the colour.

All six combinations are checked by `test/styles/theme/contrast.test.ts`: 4.5 to 1 for text, 3 to 1 for marks that mean something. If you change a colour and it fails, somebody couldn't have read it.

### Small conventions

- **Tint one thing at a time.** The next task, the next appointment or a letter can be on a tint. Two tinted cards together compete. Don't put a coloured stripe down one side of a box. A box has an outline all the way round, or none.
- **Use the pieces that exist:** `Card` for a box, `HeadedCard` for a box with a coloured head, `IconChip` for an icon on a round of colour, `Muted` for quiet text, `Caption` for small print, `SectionTitle` for a label above a group.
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
