# Popover

Smart-positioned popover with automatic fallback placement.

## Live Demo

<script setup>
import { ref } from 'vue'
</script>

<div class="demo-container">
  <div class="demo-row">
    <orio-popover position="bottom-left">
      <template #default="{ toggle }">
        <orio-button variant="secondary" @click="toggle()">
          Bottom Left
        </orio-button>
      </template>
      <template #content="{ toggle }">
        <div class="demo-output" style="min-width: 200px;">
          <p>Popover content here!</p>
          <orio-button variant="subdued" @click="toggle(false)">Close</orio-button>
        </div>
      </template>
    </orio-popover>
  </div>
</div>

<div class="demo-container">
  <div class="demo-row">
    <orio-popover position="top-right">
      <template #default="{ toggle }">
        <orio-button variant="secondary" @click="toggle()">
          Top Right
        </orio-button>
      </template>
      <template #content="{ toggle }">
        <div class="demo-output" style="min-width: 200px;">
          <p>Different position!</p>
          <orio-button variant="subdued" @click="toggle(false)">Close</orio-button>
        </div>
      </template>
    </orio-popover>
  </div>
</div>

## Usage

```vue
<template>
  <orio-popover position="bottom-left">
    <template #default="{ toggle }">
      <orio-button @click="toggle()"> Show Popover </orio-button>
    </template>

    <template #content="{ toggle }">
      <div class="popover-content">
        <p>Your content here</p>
        <orio-button variant="secondary" @click="toggle(false)">Close</orio-button>
      </div>
    </template>
  </orio-popover>
</template>
```

## Props

| Prop       | Type      | Default         | Description                |
| ---------- | --------- | --------------- | -------------------------- |
| `position` | `string`  | `'bottom-left'` | Popover position           |
| `offset`   | `number`  | `10`            | Distance from trigger (px) |
| `disabled` | `boolean` | `false`         | Disable popover            |
| `presentation` | `'anchored' \| 'panel' \| 'auto'` | `'anchored'` | `anchored` floats next to the trigger. `panel` is a full-width panel resting on the bottom of the visible area (on top of the on-screen keyboard), over a dimmed, blurred backdrop like Modal's (tap it to close), sliding up (no motion with reduced motion). `auto` = panel below 640px, decided on open and kept until closed. The panel itself has no height limit: it publishes `--orio-popover-max-height` (60% of the visible height) and your `#content` must cap itself with it (`max-height: var(--orio-popover-max-height)` plus `overflow: auto`); Selector does |

### Position Values

- Single: `'top'`, `'bottom'`, `'left'`, `'right'`
- Combos: `'top-left'`, `'top-right'`, `'bottom-left'`, `'bottom-right'`, `'left-top'`, `'left-bottom'`, `'right-top'`, `'right-bottom'`

## Slots

| Slot      | Props        | Description     |
| --------- | ------------ | --------------- |
| `default` | `{ toggle }` | Trigger element |
| `content` | `{ toggle }` | Popover content |

## Features

- Automatic viewport detection: flips and clamps within the visible area, so the on-screen keyboard counts as no room (`visualViewport`, when supported)
- Fallback positioning if content doesn't fit; when no side fits, the roomier one wins and the content gets `--orio-popover-max-height` (the room on that side) to cap itself with and scroll
- `presentation="panel"` sets `data-presentation="panel"` on the wrapper and `--orio-popover-safe-area-bottom` (`env(safe-area-inset-bottom)` without the keyboard, `0px` with it); the `#content` slot draws the surface (top corners, bottom padding)
- Click outside to close
- Teleports to body
- Handles scroll/resize events
