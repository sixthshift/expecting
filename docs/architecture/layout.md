# Layout

Expecting is used in two quite different ways. One is on a phone, in one hand, often in a hurry and sometimes in the dark. The other is at a desk, by two people with a cup of tea, working through the leave dates.

A page that merely stretches to fit both tends to suit neither. So there are two layouts, designed separately, and the line between them is a window 1024 pixels wide.

## What that means when you build something

Take a task and its explanation. On a phone, tapping the task opens the explanation as a page, because there's only room for one thing. At a desk, it opens in a panel beside the list. You're probably working through several, and losing the list each time would be maddening.

Those are different *structures*, not different sizes. So the component asks `useLayout()` which it's in and draws one or the other. The tempting shortcut is to draw both and hide one with CSS. It looks fine, but the hidden one is still there, loading its data and running its effects for nobody.

If the difference really is only size or spacing, use the `mobile:` and `desktop:` classes and keep one structure.

There's no third layout for tablets. An iPad held upright gets the phone's and turned sideways gets the desktop's. A third would mean building and checking everything three times.

## The app's layout

Three questions come up on any page: which part of the app am I in, where in that part, and what am I looking at? On a desktop each has its own place, and they never swap.

**The top bar** is the whole app. It has the five pillars, the week you're in, search, **Add** and your account. It's the same on every page.

**The rail**, down the left, is the pillar you're in. The Planner's lists To do, Shopping and the rest. Home and the Drawer are single pages, so they have none.

**The side panel**, on the right, is the thing you've opened.

A phone answers the same questions with a tab bar at the bottom, tabs under the title, and a new page.

The pillars are in the same order everywhere, with Home in the middle. The Journal is to its left and the Planner to its right, so past and future sit where they do on the strip of weeks. The Library and the Drawer are at the ends.

### What opens in the panel?

Something you look at while doing something else. Tap a task's explanation and it opens beside the list. The list stays live, so you can tick, scroll, or open the next one in its place.

Something you do and finish is different. Adding a note, or answering "are you sure?", is a window over the page on both layouts. A photo fills the screen, because you want to see it.

An entry in the panel is part of the address (`?panel=item:<id>`), so Back closes it and a link can open it. Two cases don't use it. In the Library, you came to read, so the entry becomes part of the page, beside its list (`?entry=<id>`). And a private entry always gets its own page, where its quick exit is.

### Who draws what

`AppLayout` draws the frame around everything. `PillarLayout` draws the top of a page and its width. Every page in a pillar goes inside it, which is what keeps the titles from jumping as you move about. Neither checks whether something has happened. The [route chooses a different page](pillars.md#outside-the-pillars) before they're involved.

## Adaptive

The line is 1024 pixels, defined once in `src/app/model/layout.ts`. `useLayout()` tells a component which side it's on. A small script sets the same answer on the page before anything is drawn, and the `mobile:` and `desktop:` classes follow that, so nothing flickers as it loads.

Don't use `lg:`. It would draw a second line that could disagree with the first, and a test rejects it. Inside a layout, stretch with `sm:` on a phone and `xl:` or `2xl:` on a desktop. If a `2xl:` seems to be ignored, write `desktop:2xl:`, because a plain one loses to `desktop:`.

What only one layout draws goes in `mobile/` or `desktop/`, next to what it splits. The page picks between them, *inside* its provider. That way, turning an iPad sideways keeps whatever was typed or open. Biome stops the two folders importing each other.

Quiet is chosen by the route and the layout by the page. Because they're chosen in different places, you don't end up needing four versions of everything.

A few habits keep a phone comfortable: anything you tap is at least 44 pixels, nothing depends on hovering, and content keeps clear of the notch. Reading stays in a narrow column even on a wide screen. Wide pages use the room by putting more side by side, never by making lines longer.

The unit tests run at a phone's width. To test a desktop part, resize with `happyDOM.setWindowSize`. The browser tests open the main pages at both.
