<template>
  <div>
    <div ref="triggerRef">
      <slot :toggle="togglePopover" :is-open="showPopover" />
    </div>

    <Teleport :to="teleportTarget" defer>
      <Transition name="animate-fade-slide" appear>
        <div
          v-if="showPopover"
          ref="containerRef"
          class="popover"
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
}

const props = withDefaults(defineProps<PopoverProps>(), {
  position: "bottom-left",
  offset: 10,
  disabled: false,
});

const triggerRef = useTemplateRef<HTMLElement>("triggerRef");
const containerRef = useTemplateRef<HTMLElement>("containerRef");

const { width: popoverWidth, height: popoverHeight } =
  useElementBounding(containerRef);

const showPopover = ref(false);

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
const popoverRect = ref<DOMRect | null>(null);
// layout-viewport position of the panel's `position: fixed` origin; non-zero
// when an ancestor is its containing block (Modal's overlay has a
// backdrop-filter and sits at the visual viewport's offsetTop)
const containerOrigin = ref({ top: 0, left: 0 });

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
  if (!parent) return { top: 0, left: 0 };
  // the panel itself may be mid enter-transform, so probe with a bare element
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:0;";
  parent.appendChild(probe);
  const { top, left } = probe.getBoundingClientRect();
  probe.remove();
  return { top, left };
}

/**
 * Calculates the inline style for the popover based on position & offset.
 */
const popoverStyle = computed(() => {
  if (!showPopover.value || !triggerRect.value || !popoverRect.value) {
    return;
  }

  const [main, sub = "center"] = currentPosition.value.split("-");
  const offset = props.offset;

  const tRect = triggerRect.value;
  const pRect = popoverRect.value;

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
  pRect: DOMRect,
  offset: number,
) {
  const [main] = position.split("-");
  const visible = visibleArea(window.innerWidth, window.innerHeight);

  const space = {
    top: tRect.top - visible.top,
    bottom: visible.bottom - tRect.bottom,
    left: tRect.left - visible.left,
    right: visible.right - tRect.right,
  };

  if (main === "top" && space.top < pRect.height + offset) return false;
  if (main === "bottom" && space.bottom < pRect.height + offset) return false;
  if (main === "left" && space.left < pRect.width + offset) return false;
  if (main === "right" && space.right < pRect.width + offset) return false;

  return true;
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
  triggerRect.value = tRect;
  popoverRect.value = pRect;

  // first fitting candidate wins; none fits → the requested position
  currentPosition.value =
    getFallbackPositions(props.position).find((pos) =>
      checkIfFits(pos, tRect, pRect, props.offset),
    ) ?? props.position;
}

/**
 * Toggles popover visibility.
 * @param {boolean|null} force - If `true`/`false`, force that state; if `null`, toggle.
 */
async function togglePopover(force: boolean | null = null) {
  if (props.disabled) return;
  showPopover.value = force !== null ? force : !showPopover.value;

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
</style>
