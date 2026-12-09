# Requests to the design system

Expecting uses `@sixthshift/design-system` (0.15.0, no patches). What it
asks of the design system goes here as a spec, one file per component, to be
carried over and built in that repo. A request is only what any app would
want; Expecting's own look stays in Expecting (`src/styles/theme/`).

The library's own guide ships in the package
(`node_modules/@sixthshift/design-system/docs/guide/`), and its
`CHANGELOG.md` beside it: read the Breaking section of every minor release
before upgrading. Where Expecting departs from the guide, it says so in
`CLAUDE.md` (UI kit), and the request below is what would end the departure.

`docs/components.html` shows each pattern the app still writes by hand
beside the component it would become, in every theme, light and dark;
`bun run components:sheet` regenerates its styles.

## Open

- [`accordion.md`](accordion.md): folded **cards** under a heading, so
  `CollapsibleCard` can go.
- [`brand-scope.md`](brand-scope.md): `--focus-ring` re-derived inside
  `data-brand`, as the other brand tokens are (Expecting patches it in
  `base.css`).
- [`heading.md`](heading.md): `Heading` reading tokens for its face, weight
  and sizes, so a theme can set them.
- [`pill.md`](pill.md): a pill-shaped `Button`, so the hand-drawn chips
  (`CallChip`, the It's time shortcut, quick answers) can go.
- [`type-ramp.md`](type-ramp.md): a `text-2xs` step for labels in small
  spaces (Expecting defines its own in the theme meanwhile).
- **Card `asChild`** (a link or a list drawn as a Card): discussed, not yet
  written. About 50 boxes are links, lists and sections and stay hand-made
  until it exists.

## Decisions waiting

1. **Progress bars:** `ProgressBar`'s flat fill, or keep the gradient
   (onboarding, Settings).

## Decided

- **Card's look** (2026-12-09): flat, outlined in `border-subtle`, set once
  on Card's tokens; the hand-written `div` panels are Cards.
- **Text styles** (2026-12-09): `Muted`, `Caption` and `Body` wherever the
  classes matched exactly.
- **Button `inline`** (2026-12-09): for the action links ("Show all", "The
  whole pregnancy"), with `min-h-11` kept for touch. Links inside running
  text stay underlined all the time, so they aren't told by colour alone.
- **SectionTitle** (2026-12-09): medium, as it ships; the `text-sm
  font-semibold tracking-wide text-fg-subtle uppercase` section labels are
  `SectionTitle`. Home's smaller `Caption … tracking-widest` labels are a
  different style and stay.
- **Skeleton** (2026-12-09): the library's block, a step stronger than a
  card's fill; `src/components/loading/Skeleton.tsx` keeps only Expecting's
  shapes built of it.
- **`message.md`**: done in 0.14.0 (`MessageProps` leaves out `title`).
- **`date-time.md`** (a locale for dates): done in 0.15.0, as
  `DesignSystemProvider locale` for the pickers and a `locale` argument on the
  formatters. Expecting sets `LOCALE` there and drops the pickers'
  `segmentOrder`, `weekStartsOn` and `clockFormat`.
