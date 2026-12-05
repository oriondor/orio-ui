<template>
  <div>
    <div ref="triggerRef">
      <slot :toggle="togglePopover" :is-open="showPopover" />
    </div>

    <Teleport :to="teleportTarget" defer>
      <!-- panel mode dims what's behind it, like Modal's overlay; a tap on it
           is outside the panel, so onClickOutside closes -->
      <Transition name="popover-backdrop" appear>
        <div
          v-if="showPopover && isPanel"
          class="popover-backdrop"
          aria-hidden="true"
        />
      </Transition>
      <Transition
        :name="isPanel ? 'popover-panel' : 'animate-fade-slide'"
        appear
      >
        <div
          v-if="showPopover"
          ref="containerRef"
          class="popover"
          :data-presentation="resolvedPresentation"
          :style="popoverStyle"
          @keydown.esc="closeOnEscape"
        >
          <slot name="content" :toggle="togglePopover" :is-open="showPopover" />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, inject, nextTick, useTemplateRef, watch } from "vue";
import { modalTeleportTarget } from "../utils/modal";
import { getFocusable } from "../utils/focusable";
import { useVisualViewport } from "../composables/useVisualViewport";
import { isImeComposing } from "../utils/keyboard";
import {
  breakpointsTailwind,
  useBreakpoints,
  useElementBounding,
  onClickOutside,
  useEventListener,
} from "@vueuse/core";

type PopoverPosition =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "left-top"
  | "left-bottom"
  | "right-top"
  | "right-bottom";

export type PopoverPresentation = "anchored" | "panel" | "auto";

interface PopoverProps {
  /**
   * Defines where the popover is placed relative to the trigger.
   * Acceptable single values: 'top', 'bottom', 'left', 'right'
   * Acceptable combos: 'top-left', 'top-right', 'bottom-left', 'bottom-right',
   *                    'left-top', 'left-bottom', 'right-top', 'right-bottom'
   * If you only provide 'top', 'bottom', 'left', or 'right',
   * it aligns center by default.
   */
  position?: PopoverPosition;
  /**
   * Distance (in px) between the popover and the trigger element.
   */
  offset?: number;
  disabled?: boolean;
  /**
   * `anchored` floats next to the trigger. `panel` is a full-width panel on
   * the bottom of the visible area (above the on-screen keyboard). `auto` =
   * panel below the Tailwind `sm` breakpoint (640px), decided on open.
   */
  presentation?: PopoverPresentation;
}

const props = withDefaults(defineProps<PopoverProps>(), {
  position: "bottom-left",
  offset: 10,
  disabled: false,
  presentation: "anchored",
});

const triggerRef = useTemplateRef<HTMLElement>("triggerRef");
const containerRef = useTemplateRef<HTMLElement>("containerRef");

const { width: popoverWidth, height: popoverHeight } =
  useElementBounding(containerRef);

const showPopover = ref(false);

const isCompactViewport = useBreakpoints(breakpointsTailwind).smaller("sm");
// resolved on open and kept until closed, so a rotate never swaps the mode
const resolvedPresentation = ref<"anchored" | "panel">("anchored");
const isPanel = computed(() => resolvedPresentation.value === "panel");

// the part of the page on screen: shrinks with the iOS keyboard, offset when iOS pans
const visualViewport = useVisualViewport({ active: showPopover });

// inside a modal, stay in its dialog so screen readers can reach the content
const modalTarget = inject(modalTeleportTarget, null);
const teleportTarget = computed(() => modalTarget?.value ?? "body");

function closeOnEscape(event: KeyboardEvent) {
  // Escape during IME composition cancels the composition, not the popover
  if (event.defaultPrevented || isImeComposing(event)) return;
  event.preventDefault();
  showPopover.value = false;
  // focus was inside the content that is about to unmount
  focusTrigger();
}

// "last" for a forward Tab exit, so the browser's Tab moves past the whole
// trigger instead of into its next control
function focusTrigger(position: "first" | "last" = "first") {
  const focusables = getFocusable(triggerRef.value);
  (position === "last" ? focusables.at(-1) : focusables[0])?.focus();
}
defineExpose({ focusTrigger, toggle: togglePopover });
const VIEWPORT_MARGIN = 8;
const triggerRect = ref<DOMRect | null>(null);
// the panel's size as it wants to be, before the height cap (see updateRects);
// flip decisions use it
const popoverRect = ref<{ width: number; height: number } | null>(null);
// content that doesn't apply --orio-popover-max-height renders taller than
// the cap; then place it by the height it really has
const ignoresCap = ref(false);
// layout-viewport box of the panel's `position: fixed` containing block; not
// the viewport when an ancestor is one (Modal's overlay has a
// backdrop-filter and sits at the visual viewport's offsetTop)
const containerOrigin = ref({ top: 0, left: 0, bottom: 0 });

/**
 * Visible area in layout-viewport coordinates (same space as
 * getBoundingClientRect). Falls back to the given window size when the
 * visual viewport is unknown.
 */
function visibleArea(fallbackWidth: number, fallbackHeight: number) {
  const top = visualViewport.offsetTop.value ?? 0;
  const left = visualViewport.offsetLeft.value ?? 0;
  return {
    top,
    left,
    bottom: top + (visualViewport.height.value ?? fallbackHeight),
    right: left + (visualViewport.width.value ?? fallbackWidth),
  };
}

function measureContainerOrigin(popoverEl: HTMLElement) {
  const parent = popoverEl.parentElement;
  if (!parent) return { top: 0, left: 0, bottom: window.innerHeight };
  // the panel itself may be mid enter-transform, so probe with a bare
  // element, stretched top to bottom over the containing block
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;left:0;bottom:0;width:0;";
  parent.appendChild(probe);
  const { top, left, bottom } = probe.getBoundingClientRect();
  probe.remove();
  return { top, left, bottom };
}

const PANEL_MAX_HEIGHT = 0.6;

/**
 * Panel mode: full width of the visible area, resting on its bottom edge (the
 * keyboard's top while it is up). `bottom` rather than `top`, so it never
 * depends on its own height.
 */
function panelStyle() {
  const root = document.documentElement;
  const visible = visibleArea(root.clientWidth, root.clientHeight);
  const origin = containerOrigin.value;
  // the keyboard (or a zoom) covers the home indicator; otherwise clear it
  const keyboardUp = visible.bottom < root.clientHeight - 1;
  return {
    left: `${visible.left - origin.left}px`,
    width: `${visible.right - visible.left}px`,
    bottom: `${origin.bottom - visible.bottom}px`,
    "--orio-popover-max-height": `${Math.floor((visible.bottom - visible.top) * PANEL_MAX_HEIGHT)}px`,
    "--orio-popover-safe-area-bottom": keyboardUp
      ? "0px"
      : "env(safe-area-inset-bottom, 0px)",
  };
}

/**
 * Room in px between the trigger and the visible edge on the `main` side.
 * Uses the same bounds as the flip check.
 */
function sideSpace(main: string, tRect: DOMRect) {
  const visible = visibleArea(window.innerWidth, window.innerHeight);
  const space: Record<string, number> = {
    top: tRect.top - visible.top,
    bottom: visible.bottom - tRect.bottom,
    left: tRect.left - visible.left,
    right: visible.right - tRect.right,
  };
  return space[main] ?? 0;
}

/**
 * Tallest the panel may be on its side of the trigger without running past
 * the visible area (behind the iOS keyboard). Published to the content as
 * `--orio-popover-max-height`; content that caps itself with it scrolls.
 */
const maxHeight = computed(() => {
  if (!showPopover.value || !triggerRect.value) return;
  const [main = ""] = currentPosition.value.split("-");
  const visible = visibleArea(window.innerWidth, window.innerHeight);
  const visibleHeight = visible.bottom - visible.top - 2 * VIEWPORT_MARGIN;
  const side =
    main === "top" || main === "bottom"
      ? sideSpace(main, triggerRect.value) - props.offset - VIEWPORT_MARGIN
      : visibleHeight;
  return Math.max(0, Math.min(visibleHeight, side));
});

/**
 * Calculates the inline style for the popover based on position & offset.
 */
const popoverStyle = computed(() => {
  if (!showPopover.value || !triggerRect.value || !popoverRect.value) {
    return;
  }
  if (isPanel.value) return panelStyle();

  const [main, sub = "center"] = currentPosition.value.split("-");
  const offset = props.offset;

  const tRect = triggerRect.value;
  const cap = maxHeight.value ?? Infinity;
  // place the height it will have once the cap applies, unless the content
  // ignores the cap and stays full height
  const pRect = {
    width: popoverRect.value.width,
    height: ignoresCap.value
      ? popoverRect.value.height
      : Math.min(popoverRect.value.height, cap),
  };

  let topValue = 0;
  let leftValue = 0;

  // Calculate vertical position (top)
  if (main === "top") {
    topValue = tRect.top - offset - pRect.height;
  } else if (main === "bottom") {
    topValue = tRect.bottom + offset;
  } else {
    // For 'left' or 'right' main, center vertically
    topValue = tRect.top + tRect.height / 2 - pRect.height / 2;
  }

  // Calculate horizontal position (left)
  if (sub === "left") {
    leftValue = tRect.right - pRect.width;
  } else if (sub === "right") {
    leftValue = tRect.left;
  } else {
    // 'center' is default horizontally
    leftValue = tRect.left + tRect.width / 2 - pRect.width / 2;
  }

  // If the main position is 'left' or 'right', override horizontal positioning
  if (main === "left") {
    leftValue = tRect.left - offset - pRect.width;
  } else if (main === "right") {
    leftValue = tRect.right + offset;
  }

  // keep the panel in the visible area when the trigger sits near an edge
  const visible = visibleArea(
    document.documentElement.clientWidth,
    document.documentElement.clientHeight,
  );
  const clamp = (value: number, size: number, start: number, end: number) =>
    Math.max(
      start + VIEWPORT_MARGIN,
      Math.min(value, end - size - VIEWPORT_MARGIN),
    );
  const origin = containerOrigin.value;

  return {
    top: `${clamp(topValue, pRect.height, visible.top, visible.bottom) - origin.top}px`,
    left: `${clamp(leftValue, pRect.width, visible.left, visible.right) - origin.left}px`,
    "--orio-popover-max-height": `${cap}px`,
  };
});

const currentPosition = ref(props.position);

const getFallbackPositions = (pos: string): PopoverPosition[] => {
  const [main = "", sub = "center"] = pos.split("-");

  const opposites: Record<string, string> = {
    top: "bottom",
    bottom: "top",
    left: "right",
    right: "left",
  };

  const allPositions = [
    `${main}-${sub}`,
    `${opposites[main]}-${sub}`,
    `${main}-center`,
    `${opposites[main]}-center`,
  ];

  // Only add cross-axis fallbacks when sub is a real direction (not "center")
  if (sub !== "center") {
    allPositions.push(
      `${sub}-${main}`, // e.g. left-top
      `${sub}-${opposites[main]}`,
    );
  }

  return [...new Set(allPositions)] as PopoverPosition[];
};

function checkIfFits(
  position: string,
  tRect: DOMRect,
  size: { width: number; height: number },
  offset: number,
) {
  const [main = ""] = position.split("-");
  const needed = main === "top" || main === "bottom" ? size.height : size.width;
  return sideSpace(main, tRect) >= needed + offset;
}

/**
 * Calculates bounding client rects for trigger & popover,
 * updating reactive refs.
 */
async function updateRects() {
  await nextTick();
  const triggerEl = triggerRef.value;
  const popoverEl = containerRef.value;

  if (!triggerEl || !popoverEl) return;

  const tRect = triggerEl.getBoundingClientRect();
  // never hide or detach the panel here: iOS cancels a touch scroll whose
  // target goes hidden, and this is synchronous, so nothing paints mid-measure
  const pRect = popoverEl.getBoundingClientRect();
  containerOrigin.value = measureContainerOrigin(popoverEl);
  // Capped, the panel measures as tall as its cap, not as tall as it wants
  // to be: keep the last uncapped height, so it can flip back to a side where
  // it fits whole once the keyboard closes
  const cap = maxHeight.value;
  const capped = cap !== undefined && pRect.height >= cap - 0.5;
  const size = {
    width: pRect.width,
    height: capped
      ? Math.max(pRect.height, popoverRect.value?.height ?? 0)
      : pRect.height,
  };
  triggerRect.value = tRect;
  popoverRect.value = size;
  ignoresCap.value = cap !== undefined && pRect.height > cap + 0.5;

  // first fitting candidate wins; none fits → the requested side or its
  // opposite, whichever has more room (the height cap shrinks it to that)
  const [requested, opposite = requested] = getFallbackPositions(
    props.position,
  ) as [PopoverPosition, PopoverPosition?];
  const roomier = (position: string) =>
    sideSpace(position.split("-")[0]!, tRect);
  currentPosition.value =
    getFallbackPositions(props.position).find((pos) =>
      checkIfFits(pos, tRect, size, props.offset),
    ) ?? (roomier(opposite) > roomier(requested) ? opposite : requested);
}

// a reopen measures afresh, uncapped, instead of starting from the last geometry
watch(showPopover, (open) => {
  if (open) return;
  triggerRect.value = null;
  popoverRect.value = null;
});

/**
 * Toggles popover visibility.
 * @param {boolean|null} force - If `true`/`false`, force that state; if `null`, toggle.
 */
async function togglePopover(force: boolean | null = null) {
  if (props.disabled) return;
  const open = force !== null ? force : !showPopover.value;
  if (open && !showPopover.value) {
    resolvedPresentation.value =
      props.presentation === "auto"
        ? isCompactViewport.value
          ? "panel"
          : "anchored"
        : props.presentation;
  }
  showPopover.value = open;

  if (!showPopover.value) return;

  await nextTick();
  updateRects();
}

/**
 * Closes the popover if the click is outside trigger/popover.
 */
onClickOutside(
  containerRef,
  () => {
    showPopover.value = false;
  },
  { ignore: [triggerRef] },
);

/**
 * Updates position of popover on scroll/resize if popover is open.
 */
function redrawPopover() {
  if (!showPopover.value) return;
  updateRects();
}

watch([popoverWidth, popoverHeight], redrawPopover);
// iOS keyboard open/close and pans fire no window scroll/resize
watch(
  [
    visualViewport.height,
    visualViewport.width,
    visualViewport.offsetTop,
    visualViewport.offsetLeft,
  ],
  redrawPopover,
);

// scrolls and transitions inside the panel (row hover backgrounds) can't move
// the trigger; skip the re-measure work while the user scrolls the list
function redrawUnlessInsidePanel(event: Event) {
  // a synthetic window scroll has window as target, not a Node
  const target = event.target;
  if (target instanceof Node && containerRef.value?.contains(target)) return;
  redrawPopover();
}

useEventListener("scroll", redrawUnlessInsidePanel, { capture: true });
useEventListener("resize", redrawPopover, { capture: true });
// a parent modal's open morph moves the trigger; re-measure once it settles
useEventListener("transitionend", redrawUnlessInsidePanel, { capture: true });
</script>
<style lang="scss" scoped>
.popover {
  border: 0;
  background-color: transparent;
  position: fixed;
  z-index: 999999;
  /* matches VIEWPORT_MARGIN on both sides */
  max-width: calc(100% - 16px);
}

/* left / width / bottom come from panelStyle() */
.popover[data-presentation="panel"] {
  max-width: none;
}

/* same tint and blur as Modal's overlay; covers the containing block (the
   viewport, or a Modal overlay that already sits on the visible area) */
.popover-backdrop {
  position: fixed;
  inset: 0;
  z-index: 999998;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(6px);
}

/* slides up from the bottom edge; reduced motion: appears in place */
@media (prefers-reduced-motion: no-preference) {
  .popover-panel-enter-active,
  .popover-panel-appear-active,
  .popover-panel-leave-active {
    transition: translate var(--motion-duration-medium)
      var(--motion-ease-smooth);
  }

  .popover-panel-enter-from,
  .popover-panel-appear-from,
  .popover-panel-leave-to {
    translate: 0 100%;
  }

  .popover-backdrop-enter-active,
  .popover-backdrop-appear-active,
  .popover-backdrop-leave-active {
    transition: opacity var(--motion-duration-medium) var(--motion-ease-smooth);
  }

  .popover-backdrop-enter-from,
  .popover-backdrop-appear-from,
  .popover-backdrop-leave-to {
    opacity: 0;
  }
}
</style>
