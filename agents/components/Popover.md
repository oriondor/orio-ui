---
kind: component
category: Layout & containers
purpose: popover, anchored floating panel, dropdown menu base, contextual menu
short: anchored floating panel teleported to body with auto-flip placement and click-outside dismissal
invariants: true
---

# Popover — agent-only invariants

`<orio-popover>` anchors a floating panel to a trigger element. The trigger
is the default slot; the panel content is the `#content` slot.

## Invariants

- **Two slots, both get `{ toggle, isOpen }`.** Default slot wraps the
  trigger; `#content` is the floating panel. You **must** call `toggle`
  yourself — the component does not auto-attach a click handler to the
  trigger.
- **Panel is teleported to `<body>`** — or, inside `<orio-modal>`, into
  the modal's dialog element (`modalTeleportTarget` from
  `utils/modal.ts`, `<Teleport defer>`), so it stays inside the
  `aria-modal` subtree for screen readers and the modal's Tab trap.
  Parent CSS scoping does not reach it. Use `:deep()` from a parent, global styles, or scope the panel via
  classes you control.
- **`toggle(force?)`** — `toggle(true)` forces open, `toggle(false)` forces
  close, `toggle()` flips. While `disabled` is true, all three are no-ops.
- **`position` syntax is `main-sub`, not "diagonal".** `top-left` means
  *above the trigger* with the panel's **right edge** aligned to the
  trigger's right edge — NOT "above and to the left of the trigger".
  `left-top` means *left of the trigger* with **top** edges aligned.
  Single-word values (`"top"`, `"left"`, …) center on the cross axis.
- **Placement auto-flips.** If the requested position doesn't fit in the
  viewport, the component tries the opposite-main, then center variants,
  then perpendicular axes — first fit wins. `currentPosition` is the
  resolved value. No way to disable the fallback. The final `top`/`left`
  is then clamped 8px inside the viewport, so a panel near an edge
  slides over instead of going off-screen.
- **Bounds are the visible area.** While open, `useVisualViewport({ active:
  showPopover })` supplies the on-screen area; flip space and clamp use
  `offsetTop … offsetTop + height` (likewise left/width), in the same
  layout-viewport space as `getBoundingClientRect`. So the iOS keyboard
  counts as "no room" and an iOS pan moves the bounds. Without
  `visualViewport`: flip uses `window.innerWidth/innerHeight`, clamp
  `documentElement.clientWidth/clientHeight` (old math).
- **`position: fixed` origin is measured, not assumed.** Inside a modal
  the panel's containing block is the overlay (`backdrop-filter`, top at
  the visual viewport's `offsetTop`) or the `.modal` mid-morph
  (`transform`). Each measure appends a bare fixed probe to the panel's
  parent, reads its rect and subtracts that origin from `top`/`left`. The wrapper also has
  `max-width: calc(100% - 16px)`; content wider than that must be able
  to shrink (Calendar/MonthCalendar use `max-width: 100%`).
- **`offset` is gap in px between trigger and panel.** Default `10`.
- **Click outside closes**, with `triggerRef` in the ignore list.
- **Reposition on scroll/resize** uses capture-phase listeners that
  default to `window` (SSR-safe — no explicit `window` target), so it
  catches nested scrolling ancestors. Panel resizes via
  `useElementBounding` also trigger reposition, as does any capture-phase
  `transitionend` (a parent modal's open morph settles the position), and
  any `visualViewport` resize/scroll (iOS keyboard and pans fire no window
  events). Scrolls and transitions whose target is *inside* the panel
  (row hover backgrounds) are skipped: they can't move the trigger.
- **A redraw never hides or detaches the panel.** iOS cancels an
  in-flight touch scroll (momentum included) whose target goes hidden in
  layout. Measuring is synchronous, so nothing paints mid-measure; do not
  reintroduce a `visibility: hidden` toggle "against flicker".
- **Esc inside the panel closes it** (`preventDefault`s, so a parent
  modal stays open) and refocuses the trigger's first enabled focusable
  (`button`, `a[href]`, `input`, `[tabindex]` not `-1`). No focus
  trap and no move-focus-in on open.
- **No visual chrome.** The wrapper is `background: transparent; border: 0;
  position: fixed; z-index: 999999`. The `#content` slot must render its
  own surface (card, panel, menu).

## Gotchas

- **Trigger must accept the slot props.** Use `v-slot="{ toggle, isOpen }"`
  on the default slot — without it, the trigger has no way to open the
  popover.
- **No arrow / caret.** Add your own pseudo-element on the content slot if
  needed; the wrapper offers no anchor point.
- **Trigger animating while opening:** the trigger rect read on
  `nextTick` may be mid-animation — measure after the animation, or open
  without animating the trigger.
- **`appear` transition fires only on first paint.** Reopening the same
  popover does not re-trigger `appear` — only the standard enter
  transition. Make sure your `animate-fade-slide` styles cover both.
- **z-index is hard-coded to `999999`.** Above Modal (overlay 99 /
  dialog 100; inside a modal it stacks within `.modal`). Other
  body-teleports (Tooltip, Toast) are order-dependent — the later-mounted
  element wins. Mount-order is not stable across HMR.
- **No `v-model:show`.** State is internal. Drive it through `toggle` (via
  the slot prop or the exposed method) or by mounting/unmounting the
  component with `v-if`.
- **Exposed: `{ focusTrigger, toggle }`.** `toggle` is the same function the
  slots get (async; resolves after re-measuring). Selector's `open()` uses it.
  `focusTrigger(position = "first")` focuses the trigger's first focusable;
  `"last"` is for a forward Tab exit, so native Tab moves past the whole
  trigger. Escape during IME composition does not close.

## Quick reference

```vue
<template>
  <orio-popover position="bottom-left" :offset="8">
    <template #default="{ toggle, isOpen }">
      <orio-button @click="toggle()">
        Menu {{ isOpen ? "▴" : "▾" }}
      </orio-button>
    </template>

    <template #content="{ toggle }">
      <div class="menu-panel">
        <button @click="onEdit(); toggle(false)">Edit</button>
        <button @click="onDelete(); toggle(false)">Delete</button>
      </div>
    </template>
  </orio-popover>
</template>

<style scoped>
.menu-panel {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-md);
  padding: 0.5rem;
  display: flex;
  flex-direction: column;
}
</style>
```

## Related

- `<orio-tooltip>` — for hover/focus hints; do not use Popover for tooltips.
- `<orio-modal>` — when you need a backdrop, focus trap, and centered
  dialog.
- Public API reference: `docs/components/popover.md`.
