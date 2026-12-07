---
kind: composable
category: Composables
purpose: on-screen keyboard, mobile keyboard covers overlay, visual viewport, iOS pan, fit fixed element to visible area
short: reactive `window.visualViewport` height/width/offsetTop/offsetLeft (undefined when unsupported or inactive), per caller, `active` gate
invariants: true
---

# useVisualViewport — agent-only invariants

`useVisualViewport({ active? })` → `{ height, width, offsetTop, offsetLeft }`,
each `Ref<number | undefined>`.

## Invariants

- **`undefined` means "fall back".** SSR, no `window.visualViewport`, or
  `active` false → all four `undefined`. Callers keep their old CSS/math
  then (Modal: CSS var fallbacks `100vh` / `100dvh`).
- **Layout-viewport coordinates.** `offsetTop`/`offsetLeft` are relative to
  the layout viewport — same space as `position: fixed` and
  `getBoundingClientRect()`. Visible bounds in rect space:
  `top = offsetTop`, `bottom = offsetTop + height` (likewise left/width).
- **Listens to `visualViewport` `resize` + `scroll`** (VueUse
  `useEventListener`, passive). iOS keyboard pans fire neither window
  `resize` nor `scroll`, only these.
- **iOS settle loop.** On iOS only (VueUse `isIOS`), `focusin`/`focusout`
  on `document` start a `useRafFn` loop that re-reads every frame until
  height is unchanged for 500 ms (cap 1 s). Covers late viewport events
  during the keyboard animation and iOS 26 stale `offsetTop` after close.
  Non-iOS: events only, unchanged.
- **`active` gate.** Accepts ref/getter. False → listeners removed and
  values reset; true → reads current metrics immediately, then listens.
  Pass the overlay's open state so closed instances cost nothing.
- **No module state.** Each call owns its refs; stacked overlays are
  independent. Listeners are released with the component scope — call it
  inside `setup`.
- **No callback option.** React to changes with
  `watch([height, offsetTop, …], redraw)`.

## Quick reference

```vue
<!-- from docs/composables/use-visual-viewport.md (auto-imported in Nuxt) -->
<script setup>
const { height, width, offsetTop, offsetLeft } = useVisualViewport()
</script>

<template>
  <orio-view-text>
    {{ width ?? '–' }} × {{ height ?? '–' }} at ({{ offsetLeft ?? '–' }}, {{ offsetTop ?? '–' }})
  </orio-view-text>
</template>
```

Real use, fitting an overlay to the visible area. The overlay's block padding
is `offset-top` / `bottom-gap` (a dialog centres in what's left) and the sheet's
`inset-block-end` is `bottom-gap` (docks on the keyboard):

```ts
// from src/runtime/components/Modal.vue
const visualViewport = useVisualViewport({ active: visible });

const overlayStyle = computed(() => {
  const { height, offsetTop } = visualViewport;
  if (height.value === undefined) return durationVars.value;
  return {
    ...durationVars.value,
    "--orio-visual-viewport-height": `${height.value}px`,
    "--orio-visual-viewport-offset-top": `${offsetTop.value ?? 0}px`,
    // layout bottom (the fixed overlay's own bottom) minus the visible bottom
    "--orio-visual-viewport-bottom-gap": `${Math.max(
      0,
      document.documentElement.clientHeight -
        (offsetTop.value ?? 0) -
        height.value,
    )}px`,
  };
});
```

## Related

- `<orio-modal>` — fits its overlay to the visual viewport.
- `docs/composables/use-visual-viewport.md` — public API.
