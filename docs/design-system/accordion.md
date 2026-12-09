# Accordion: as separate cards, under a heading

A request from Expecting to `@sixthshift/design-system`, against 0.14.0.

## The problem

`Accordion` (`src/components/Accordion/`) draws one look: a flat list,
each item a native `<details>` with a rule under it, its title `text-sm`
medium, its contents `text-sm` in `fg-subtle`. That suits an FAQ. It doesn't
suit the other common use: a stack of folded **cards**, each a section of the
page that opens in place (a phone's home screen: "To do", "To read",
"Today's read", each a card with a one-line summary).

Expecting builds that by hand (`src/components/CollapsibleCard.tsx`) because
three things are missing:

1. **A heading.** Each fold is a section of the page, so its title belongs in
   a heading (`h2`, `h3`), which is how a screen reader moves through a page.
   A `<summary>` can't sit inside a heading, so a `<details>` item can't be
   one.
2. **The card look.** Each item bordered and filled as a `Card`, with space
   between, rather than rules in one list.
3. **Contents left alone.** `--accordion-item-content-fg: var(--fg-subtle)`
   and `text-sm` on the contents recolour and resize whatever is inside; a
   fold holding cards, lists or forms wants its contents as they are.

A summary beside the title ("To do · Book the scan, and 2 more") and opening
by sliding rather than jumping are also part of it, and would be welcome in
the list look too.

## What to build

```tsx
<Accordion appearance="cards" headingLevel={2}>
  <AccordionItem title="To do" summary="Book the scan, and 2 more">
    …
  </AccordionItem>
</Accordion>
```

- `appearance`: `"list"` (default, as now) or `"cards"`: each item a `Card`
  surface (its tokens, so a theme's `--card-*` reaches it), `gap-3` apart.
- `headingLevel`: when set, each item's title is an `h{n}` holding a button
  with `aria-expanded` and `aria-controls`, the WAI-ARIA disclosure pattern,
  instead of `<details>`/`<summary>`. `exclusive`, `open`/`onOpenChange` and
  `defaultOpen` work the same either way.
- `summary` on `AccordionItem`: a subtle line after the title, truncated.
- Contents: the list look keeps its subtle small text; the cards look leaves
  colour and size to what's inside.
- Opening and closing slide (`grid-template-rows` from `0fr` to `1fr`), and
  stop for reduced motion, as the theme already does.
- `className` on an item reaches its surface, so one fold can be tinted
  (Expecting's "To keep" is `bg-bg-warning-subtle`).

## Done when

Expecting's `CollapsibleCard` can be deleted for `<Accordion
appearance="cards" headingLevel={2} exclusive>`, with each fold still a
heading a screen reader lands on.
