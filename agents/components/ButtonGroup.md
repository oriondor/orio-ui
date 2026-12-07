---
kind: component
category: Buttons & indicators
purpose: button group, button bar, action row, dialog footer buttons, toolbar group, stacked buttons on mobile
short: lays out buttons in a row or column with align, `block` fill, wrap, and `stackBelow` auto-stacking
invariants: true
---

# ButtonGroup — agent-only invariants

`<orio-button-group>` is layout only: a `role="group"` flex container for
its default-slot children (normally `<orio-button>`). It never changes the
buttons' size, variant or keyboard behaviour.

## Invariants

- **Name it** with `label` (→ `aria-label`) or consumer `aria-labelledby`.
- **Buttons stay normal tab stops.** No roving focus, no selection. For a
  single-choice strip use `<orio-tabs>` (`role="radiogroup"`).
- **`block`** has the Tabs API: `true` / `"equal"` → full width,
  equal-width items (`flex: 1 1 0`, never narrower than their content);
  `"content"` → full width, items sized by content, spare space shared.
  Inner `<orio-button>` buttons stretch to fill their item.
- **`vertical`**: column; `align` is then horizontal placement
  (`between` acts as `start`); items always start at the top, even in a
  group taller than its items. With `block` items are full width.
- **`wrap`**: row only, **on by default** (reflow at 320px, WCAG 1.4.10);
  `:wrap="false"` keeps one line and can overflow.
- **`stackBelow`** (px): while the group's own width is strictly below the
  value it renders as `vertical` + `block` (an explicit `block="content"`
  is kept). Measured with `useElementSize` on the root. Width `0` (SSR,
  first paint, `display:none`) never stacks, so server and client HTML
  match. Exposed as `data-stacked="true"`, class `stacked`, and the default
  slot prop `{ stacked }`.
- **With `stackBelow` set the group fills its container** (`width: 100%`
  + `contain: inline-size`) so its width can never depend on the stacked
  layout: no oscillation. Inside a shrink-to-fit parent (inline-block,
  float, `auto` grid track) give the parent a width.
- **Non-button children** lay out like any item; the stretch rule only
  touches `<orio-button>`.
- **No attached / segmented look.** For a joined single-choice bar use
  `<orio-tabs variant="segmented">`.
- `ButtonGroupProps` is exported from `ButtonGroup.vue`.

## Gotchas

- Do not pass `size` / `variant` to the group: set them on each button.
- Inside `<orio-form>` buttons default to `type="submit"`; pass
  `type="button"` on each.

## Quick reference

Copied from the live demos in `docs/components/button-group.md`
("Icon buttons", "Stack below a width").

```vue
<template>
  <orio-button-group block label="Message actions">
    <orio-button icon="copy" variant="secondary" aria-label="Copy" />
    <orio-button icon="share" variant="secondary" aria-label="Share" />
    <orio-button>Reply</orio-button>
  </orio-button-group>

  <orio-button-group :stack-below="420" label="Booking actions">
    <template #default="{ stacked }">
      <orio-button variant="secondary">Change dates</orio-button>
      <orio-button variant="secondary">Add guests</orio-button>
      <orio-button>{{ stacked ? 'Book' : 'Book this room' }}</orio-button>
    </template>
  </orio-button-group>
</template>
```

Icon-only buttons are as tall as text buttons; under `block` / stacked they
widen and keep that height (see `agents/components/Button.md`).

From "Align" and "Block":

```vue
<template>
  <orio-button-group align="end" label="Dialog actions">
    <orio-button variant="subdued">Cancel</orio-button>
    <orio-button>Save</orio-button>
  </orio-button-group>

  <orio-button-group block label="Equal width">
    <orio-button variant="secondary">No</orio-button>
    <orio-button>Yes, delete everything</orio-button>
  </orio-button-group>
</template>
```

## Related

- `<orio-button>` — the usual child.
- `<orio-tabs>` — single-choice strip with roving focus; `variant="segmented"` for the joined look.
- Public API reference: `docs/components/button-group.md`.
