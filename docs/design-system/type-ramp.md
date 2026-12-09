# Type ramp: a step below `xs`

A request from Expecting to `@sixthshift/design-system`, against 0.15.0.

## The problem

The guide says never to size text with an arbitrary class, but to use a step
of the ramp (`docs/guide/layout/hierarchy.md`). The ramp's smallest step is
`text-xs` (12px). Some labels have to be smaller than that to fit their
space, and an app has nowhere to put them but `text-[10px]`:

- a phone's tab bar, five labels under five icons;
- a file type over a thumbnail ("PDF");
- the squares of a 5×5 grid on a phone;
- the tick marks of a small chart or timeline strip.

Expecting has all four. It now defines its own step in its theme
(`--text-2xs: 0.625rem` in `src/styles/theme/index.css`), so its classes
name a step rather than a size.

## What to build

`--text-2xs: 0.625rem` (10px) in the theme's `@theme`, with
`--text-2xs--line-height` set as the other steps are, and a line in
`hierarchy.md` saying what it is for: a label that must fit a small fixed
space, never running text or anything a person must read to act.

## Done when

Linen ships `text-2xs`, and Expecting deletes its own `--text-2xs`.
