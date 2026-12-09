# Button: a pill shape

A request from Expecting to `@sixthshift/design-system`, against 0.15.0.

## The problem

Every `Button` size is `rounded-md`, written into its variants
(`src/components/Button/`), with no token or prop to change it. A pill (fully
rounded) button is a common shape for a short action that sits in a row or
over content: a chip you tap to call someone, a "now" shortcut in a bar, a
quick answer under a question. `TagChip` is the right shape but is a label
(with an optional ×), not an action.

So Expecting draws about nine of them by hand, as a `button` or a `Link` with
`rounded-full px-3 text-sm` and the brand or outline colours copied from
`Button`'s: `CallChip`, the It's time shortcut (`ItsTimeWayIn`), the week
shortcut in the desktop top bar, the quick answers in Settings
(`QuestionRow`) and the Journal (`AlreadyHappened`). Each re-does hover,
focus and the disabled look that `Button` already has.

## What to build

```tsx
<Button shape="pill" intent="brand" size="sm" asChild>
  <Link to="/its-time">It's time</Link>
</Button>
```

- `shape`: `"rounded"` (default, as now) or `"pill"` (`rounded-full`, and
  the side padding a step wider so the text doesn't crowd the curve).
- Or, instead of a prop, a `--button-radius` token every size reads (default
  `var(--radius-md)`), so a theme can round all its buttons; a prop is still
  wanted for the one-off pill among square buttons.
- `iconOnly` with `shape="pill"` is a circle.

## Done when

Expecting's hand-drawn pills are `<Button shape="pill">` (with `asChild` for
the links), each keeping its colour from `intent` and `variant`, and none of
them sets its own hover, focus or radius.
