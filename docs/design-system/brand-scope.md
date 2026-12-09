# Brand scopes: the focus ring too

A request from Expecting to `@sixthshift/design-system`, against 0.14.0. A
fix, small.

## The problem

`data-brand` re-derives every brand token for an element and what's inside
it (`src/theming/mapping.css`, the "Scoped brands" blocks from line 388), so
a lilac card inside a blue page is lilac. But `--focus-ring` is a brand token
too (`var(--color-brand-500)` by day, line 201; `-400` in the dark, line 384)
and isn't in those blocks. So inside a brand scope the focus ring stays the
page's brand: a lilac card's focused button gets a blue ring.

Expecting hit this on its theme picker, where each swatch is drawn in its own
theme with `data-brand`, and patches it in its own theme
(`src/styles/theme/base.css`, the last two rules).

## What to build

Add `--focus-ring` to both scoped blocks, at the same steps as the root:

```css
:root:not([data-theme]) [data-brand],
:root[data-theme="light"] [data-brand] {
  /* … */
  --focus-ring: var(--color-brand-500);
}

:root[data-theme="dark"] [data-brand] {
  /* … */
  --focus-ring: var(--color-brand-400);
}
```

`check:contrast` should hold the ring at 3:1 against the surface in a scope
as it does at the root.

## Done when

A button focused inside `<div data-brand="…">` draws its ring in that brand,
and Expecting deletes its two patch rules.
