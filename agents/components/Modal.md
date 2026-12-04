---
kind: component
category: Layout & containers
purpose: modal, dialog, popup overlay, lightbox
short: teleported overlay dialog (centered or bottom sheet) with open-from-origin animation
invariants: true
---

# Modal — agent-only invariants

`<orio-modal>` is the teleported overlay dialog.

## Invariants

- **Teleported to `<body>`.** Renders outside the parent DOM subtree. Any
  CSS that targets `.modal` from a parent will not apply; scope styles via
  `:deep()` from a parent or write global styles.
- **`origin` prop drives the open animation.** Pass the `getBoundingClientRect`
  of the element that triggered the open (e.g. the clicked button) to
  animate the modal **from** that rect to centered. Pass `null` to fade in
  at center with no scale-from.
- **`v-model:show`** controls visibility. Backdrop click closes (`@click.self`
  on the overlay). The default close button (rendered when no `header`
  slot is supplied) also toggles `show`.
- **Page scroll lock** from open until the close animation finishes
  (`visible` ref: set on open, reset to `show` in `@after-leave` — that hook
  also fires when reopening mid-leave), via
  `usePageScrollLock`
  (ref-counted, so stacked modals don't unlock each other; pads `<body>`
  by the scrollbar width and sets `--orio-scrollbar-gap`). Fixed-position
  consumer elements opt in with
  `padding-right: var(--orio-scrollbar-gap, 0px)`. See
  `agents/composables/usePageScrollLock.md`.
- **Dialog a11y.** `.modal` is `role="dialog"` + `aria-modal="true"` +
  `tabindex="-1"`; `aria-labelledby` points at the title only when the
  `title` prop is set and no `#header` slot replaces it. Root is a
  teleport, so `inheritAttrs: false` + `v-bind="$attrs"` on `.modal`:
  with a custom header pass `aria-label` / `aria-labelledby` on
  `<orio-modal>` (also `class`/`style` land on `.modal`). `animateOpen`
  focuses `.modal` (keyboard ring via the UA `:focus-visible` outline);
  `afterLeave` refocuses the element active before open, unless focus is
  already inside another `[aria-modal]`. `Tab`/`Shift+Tab` wrap inside
  `.modal` over visible controls (`trapTab`, `checkVisibility`; no
  library: popovers teleport into `.modal`, so the trap covers them).
- **Provides `modalTeleportTarget`** (computed `#<id>`: the caller's `id`
  attr if passed, else `useId()`; `:id` is bound after `$attrs`): nested Popovers
  teleport into `.modal`, not `<body>`, so VoiceOver can reach them.
  They re-measure on `transitionend` (capture), so a popover open during
  the open morph settles once the transform ends.
- **Focus fell to `<body>`** (focused control unmounted): a window
  `keydown` listener lets the topmost open `[aria-modal]` (last in DOM)
  take Tab (refocus `.modal`) and Esc (close). Modals in their leave
  transition (`.overlay-fade-leave-active`) don't count as topmost.
- **Esc closes** via `@keydown.esc` on the overlay, so only the modal
  holding focus closes (stacked modals are separate teleports). Skipped
  when `event.defaultPrevented` — a child that handles Esc (open
  Selector via `useListKeyboard`) must `preventDefault`; a closed list
  lets Esc through.
- **Smooth content resize.** `.modal` has `data-smooth-resize`; the
  page-wide watcher (`utils/smooth-resize.ts`, started by the
  `smooth-resize.client` plugin / docs theme) animates `.modal` height
  (WAAPI, 250 ms, skipped under reduced motion; not tied to `duration`)
  when its first child `.modal-inner` resizes. Keep `.modal-inner` the
  first child. It owns the flex column + `max-height` (90% of the visible
  height); `.modal` has no max-height. `.modal-content` has `scrollbar-gutter: stable`.
- **`presentation`** (`dialog` default | `sheet` | `auto`). `auto` = sheet
  below Tailwind `sm` (640px) via `useBreakpoints(breakpointsTailwind)`,
  resolved when opening and kept until the modal has left (resize while
  open does not switch; reopen mid-leave keeps the mode). `.modal` carries
  `data-presentation="sheet|dialog"` (resolved, never `auto`).
- **Sheet:** docked bottom, full width, ignores `origin`, slides up/down
  (inline transform), instant under reduced motion. `dragHandle` renders a
  decorative `aria-hidden` `.modal-grip` as first child of `.modal-inner`
  (absolute, so `.modal-inner` stays `.modal`'s first child). Last block of
  `.modal-inner` gets `env(safe-area-inset-bottom)` padding (needs
  `viewport-fit=cover`). Focus trap, Esc, scroll lock, return focus are
  unchanged.
- **Fits the visual viewport (on-screen keyboard).** While `visible`,
  `useVisualViewport({ active: visible })` writes
  `--orio-visual-viewport-height` / `--orio-visual-viewport-offset-top` /
  `--orio-visual-viewport-bottom-gap` (layout bottom − visible bottom, px)
  inline on `.overlay`. The overlay stays `inset: 0` so the tint covers the
  whole screen (iOS 26 shows page content through its floating toolbar below
  the visible area); its block padding = offset-top / bottom-gap, so a dialog
  centres in the visible area, and the sheet's `inset-block-end` = bottom-gap
  docks it on the keyboard's top edge. A panel-mode Popover's backdrop inside
  the dialog covers the same full overlay. Caps derive from the same var: dialog
  `.modal-inner` `max-height: calc(var(--orio-visual-viewport-height, 100vh) * 0.9)`,
  sheet `calc(var(--orio-visual-viewport-height, 100dvh) * 0.9)`. No
  `visualViewport` (SSR, old browser) → vars unset → 90vh / 90dvh as before.
  Per instance, no global state. See `agents/composables/useVisualViewport.md`.
- **Tokens:** `--modal-min-inline-size` (380px), `--modal-max-inline-size`
  (90vw), both capped at `100% - 2rem`; `--modal-max-block-size` (sheet; default
  90% of the visible height, a set value replaces the keyboard-aware cap); `--modal-radius` (dialog corners, sheet top corners).
- Close button label comes from i18n `modal.close`.
- **Footer is a wrapping flex row** (`gap: 0.5rem`) with a local
  `--control-margin: 0`; header pads itself (75px tall) with the same local
  reset, so neither depends on an app-wide `--control-margin`.
- **Footer children are flex items** (dialog and sheet): a wrapper element
  needs `flex: 1` or `width: 100%` to span the footer.
- **Custom `#header` gets the default header's padding** too (the header pads
  itself, `--control-margin: 0` inside), so plain text there is taller than
  before.
- **Custom `#footer` gets the default footer's padding** too (`1rem 1.5rem`,
  `--control-margin: 0` inside), so plain text there is taller and inset more
  than before.
- **Header/footer are auto-hidden** when no `title` prop and no
  `#header`/`#footer` slot is present. The content section (`#default`)
  always renders.

## Gotchas

- `origin`'s `width` / `height` should be the trigger's rendered size, not
  the modal's. Open is a FLIP: the modal measures its own laid-out rect,
  jumps onto `origin` (translate + non-uniform scale, `transform-origin:
top left`), then transitions to `transform: none`. Close reverses it:
  shrinks back onto `origin` and fades at the tail, so keep `origin` set
  until the modal has closed. Wrong size = visible jump.
- The overlay transition fades only the backdrop (`background`,
  `backdrop-filter`), never `opacity` — fading the overlay would hide the
  modal mid-morph. Leave completes on the overlay's own `transitionend`.
- **`duration` (ms)** sets open and close length together. Unset keeps
  500 ms open / 400 ms close. It drives `--modal-open-duration` /
  `--modal-close-duration` on the overlay (modal transform + backdrop) and
  the JS close transition + its fallback timeout. The backdrop must match
  the close leg: leave completes on the overlay's `transitionend`, so a
  shorter backdrop would cut the morph off.
- `prefers-reduced-motion: reduce` is instant for sheet and dialog: no
  slide, morph or fade, backdrop included. Close calls `done` immediately
  (no transitionend/timeout wait, so the overlay never lingers). Ignores
  `duration`.
  The transition has `appear`, so mounting with `show` already true
  still plays the enter hook.
- The component writes `style.transform`, `style.transition` and
  `style.opacity` inline on the wrapper. Do not animate them from outside;
  the component overwrites them on every open. Don't set a fixed
  `height` on `.modal` either — the resize animation drives it.

## Quick reference

```vue
<script setup lang="ts">
import { ref } from "vue";
const open = ref(false);
const origin = ref<DOMRect | null>(null);

function trigger(event: MouseEvent) {
  origin.value = (event.currentTarget as HTMLElement).getBoundingClientRect();
  open.value = true;
}
</script>

<template>
  <orio-button @click="trigger">Open settings</orio-button>

  <orio-modal v-model:show="open" :origin="origin" title="Settings">
    <p>Modal body…</p>
    <template #footer>
      <orio-button @click="open = false">Done</orio-button>
    </template>
  </orio-modal>
</template>
```

## Sheet

```vue
<!-- from docs/components/modal.md -->
<orio-button @click="showSheet = true"> Open sheet </orio-button>

<orio-modal
  v-model:show="showSheet"
  :origin="null"
  presentation="sheet"
  drag-handle
  title="Sheet"
>
  <p>Docked to the bottom, slides up, ignores origin.</p>
  <template #footer>
    <orio-button variant="primary" @click="showSheet = false">
      Close
    </orio-button>
  </template>
</orio-modal>
```

## Related

- `useModal` composable — programmatic open/close API without managing
  `show` yourself. See `docs/composables/use-modal.md`.
