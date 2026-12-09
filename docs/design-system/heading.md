# Heading: a face and sizes a theme can set

A request from Expecting to `@sixthshift/design-system`, against 0.14.0.

## The problem

The guide says never to resize or reweight text with classes, but to move it
to a higher step of the ramp (`docs/guide/layout/hierarchy.md`, The type
ramp). For headings that means `Heading`, which fixes everything in its
source (`src/typography/Heading.tsx`): `font-semibold tracking-tight`, the
interface face, and a size per level from `text-4xl` (`h1`) down. Nothing in
it reads a token, so a theme can't change it.

An app whose headings are its character can't follow the rule. Expecting's
headings are a softened serif (Fraunces), sized for a phone first: a page
title is `text-2xl`, `desktop:text-3xl`, not `text-4xl`, and a section's
`text-lg`, not `text-3xl`. So
every heading in Expecting is a plain `h1`–`h3` with classes, which is the
thing the guide says not to do.

## What to build

Tokens for the heading ramp, set in the theme like the fonts and radii, which
`Heading` reads:

```css
:root {
  --font-heading: var(--font-sans);          /* the face; Linen: the interface face */
  --heading-weight: 600;                      /* Linen: semibold, as now */
  --heading-tracking: -0.025em;               /* Linen: tracking-tight, as now */
  --heading-h1-size: var(--text-4xl);         /* … one per level, Linen's as now */
  --heading-h2-size: var(--text-3xl);
  /* … to h6 */
}
```

- Linen sets them to today's values, so nothing changes for anyone who
  doesn't.
- A theme can also set a size per layout: since sizes are tokens, Expecting
  would redefine them under its own desktop rule, rather than `Heading`
  needing a responsive prop.
- `font-variation-settings` for the face (Expecting softens Fraunces with
  `"SOFT" 100`) is something a theme sets alongside `--font-heading`.
- `Display` and `SectionTitle` could follow the same pattern later; not part
  of this request.

## Done when

With those tokens set in Expecting's theme, its page and section titles are
`<Heading as="h1">` and `<Heading as="h2">` with no size or weight classes,
and look as they do now.
