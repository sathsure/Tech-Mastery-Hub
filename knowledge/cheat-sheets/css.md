# CSS — Cheat Sheet

> **In one line:** CSS decides how things look (colours, fonts) and where they sit (layout).

## The box model

Every element is a box: **content → padding → border → margin**.
- `box-sizing: border-box` — `width` includes padding and border. Use it everywhere.

```css
*, *::before, *::after { box-sizing: border-box; }
```

> **Example** With `box-sizing: border-box`, a 200px card with 12px padding and a 1px border on each side has 174px of content width.

## Cascade and specificity

From strongest to weakest:
1. `!important`
2. Inline `style=""`
3. `#id`
4. `.class`, `[attr]`, `:hover`
5. `div`, `p`, `::before`
- Same strength → the rule written later wins.
- Some properties are inherited by children (`color`, `font`); others aren't (`margin`, `border`).

> **Example** In the same cascade layer, `.cart button` beats `button` for an ordinary color declaration. Inspect the crossed-out rule in DevTools.

## Selectors

- `A B` — B anywhere inside A. `A > B` — direct child. `A + B` — the next sibling.
- `:hover`, `:focus`, `:nth-child(2)`, `:not(.x)`, `:has(img)` (parent selector).
- `::before` / `::after` — add content before/after an element.

> **Example** `.order > button` selects direct child buttons. A button inside a nested dialog stays untouched.

## Positioning

- **static** — normal flow (default).
- **relative** — moved from its normal spot; its space is kept.
- **absolute** — placed relative to the nearest positioned parent; leaves the flow.
- **fixed** — stuck to the screen.
- **sticky** — normal until you scroll past it, then sticks.
- **z-index** — what's on top (only works on positioned elements).

> **Example** A sticky column heading stays visible as a long table scrolls. Give it `top: 0` inside its scrolling container.

## Flexbox

```css
.row { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
```
- `justify-content` — along the row. `align-items` — across it.
- `flex: 1` — share the free space equally.
- Centre anything: `display: flex; justify-content: center; align-items: center;`

> **Example** `display: flex; justify-content: space-between` places the shop name and basket at opposite ends of a header.

## CSS Grid

```css
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }
```
- `fr` — a share of the free space.
- Grid for page layout; Flexbox for things in a line.

> **Example** `grid-template-columns: repeat(3, 1fr)` gives a catalog three equal columns when the content fits.

## Relative and absolute units

- `px` — fixed. `%` — of the parent.
- `rem` — of the root font size (predictable). `em` — of the element's own font size.
- `vw` / `vh` — of the screen size.
- `clamp(1rem, 2vw, 2rem)` — grows with the screen, between a min and a max.

> **Example** Use `rem` for text that should scale with the root font size and `%` for a panel that follows its parent.

## Responsive layouts

- **Mobile first** — write phone styles, then add `@media (min-width: 768px) { … }` for bigger screens.
- **Container queries** — style by the parent's size: `@container (min-width: 400px)`.

> **Example** Change a two-column checkout to one column on narrow screens so customers can read totals without scrolling sideways.
