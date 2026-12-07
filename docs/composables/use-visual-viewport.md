# useVisualViewport

Reactive size and offset of the visual viewport: the part of the page that is
actually on screen. It shrinks when the on-screen keyboard opens and moves when
iOS pans the page to reveal a focused input. `<orio-modal>` uses it to stay
above the keyboard; use it for your own overlays or bars.

## Live Demo

<script setup>
import { useVisualViewport } from '../../src/runtime/composables/useVisualViewport'

const { height, width, offsetTop, offsetLeft } = useVisualViewport()
</script>

<div class="demo-container">
  <orio-view-text>
    {{ width ?? '–' }} × {{ height ?? '–' }} at ({{ offsetLeft ?? '–' }}, {{ offsetTop ?? '–' }})
  </orio-view-text>
  <orio-view-text>Resize the window, pinch-zoom, or open the keyboard on a phone.</orio-view-text>
</div>

## Usage

```ts
const { height, width, offsetTop, offsetLeft } = useVisualViewport();
```

Listen only while something is open:

```ts
const open = ref(false);
const { height, offsetTop } = useVisualViewport({ active: open });

watch([height, offsetTop], () => reposition());
```

## Options

| Option   | Type                        | Default | Description                       |
| -------- | --------------------------- | ------- | --------------------------------- |
| `active` | `MaybeRefOrGetter<boolean>` | `true`  | Listen and report only while true |

## Returns

| Key          | Type                       | Description                                   |
| ------------ | -------------------------- | --------------------------------------------- |
| `height`     | `Ref<number \| undefined>` | Visible height in CSS px                      |
| `width`      | `Ref<number \| undefined>` | Visible width in CSS px                       |
| `offsetTop`  | `Ref<number \| undefined>` | Distance from the layout viewport's top edge  |
| `offsetLeft` | `Ref<number \| undefined>` | Distance from the layout viewport's left edge |

## Notes

- All values are `undefined` during SSR, in browsers without
  `window.visualViewport`, and while `active` is false. Fall back to your
  usual CSS in that case.
- Offsets are in layout-viewport coordinates, the same space as
  `position: fixed` and `getBoundingClientRect()`. A fixed element at
  `top: offsetTop; height: height` covers exactly the visible area.
- Updates on the visual viewport's `resize` and `scroll` events. iOS fires
  neither `window` resize nor scroll when it pans for the keyboard.
- On iOS it also re-reads every animation frame after each `focusin` /
  `focusout`, until the height holds still for 500 ms (at most 1 s). iOS
  fires the viewport events late during the keyboard animation, and its
  `offsetTop` can stay stale after the keyboard closes.
- While any page scroll lock is held on iOS (`<orio-modal>`, or
  `usePageScrollLock`), focusing a field no longer pans the page: the field
  is scrolled into view inside its own scroll container instead. That stops
  new pans only: an offset that was already there (pinch-zoom, a pan before
  the lock) stays, so position overlays with the reported `offsetTop`, not
  an assumed `0`.
- Each call keeps its own state; listeners are removed on unmount.
