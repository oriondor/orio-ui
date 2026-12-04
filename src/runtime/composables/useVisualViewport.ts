import { computed, ref, toValue, watch, type MaybeRefOrGetter } from "vue";
import { useEventListener } from "@vueuse/core";

export interface VisualViewportOptions {
  /** listen only while true (e.g. while an overlay is open); default true */
  active?: MaybeRefOrGetter<boolean>;
}

/**
 * Reactive `window.visualViewport` metrics: the part of the page actually on
 * screen (shrinks when the on-screen keyboard opens, offset when iOS pans).
 * Offsets are in layout-viewport coordinates, the same space as
 * `position: fixed` and `getBoundingClientRect`.
 * All four are `undefined` during SSR, without the API, or while inactive.
 */
export function useVisualViewport(options: VisualViewportOptions = {}) {
  const height = ref<number>();
  const width = ref<number>();
  const offsetTop = ref<number>();
  const offsetLeft = ref<number>();

  // per caller, no module state: stacked overlays never share it
  const viewport = computed(() =>
    typeof window !== "undefined" && toValue(options.active ?? true)
      ? (window.visualViewport ?? null)
      : null,
  );

  function update() {
    const current = viewport.value;
    height.value = current?.height;
    width.value = current?.width;
    offsetTop.value = current?.offsetTop;
    offsetLeft.value = current?.offsetLeft;
  }

  watch(viewport, update, { immediate: true });
  // iOS pans the visual viewport without window scroll/resize
  useEventListener(viewport, ["resize", "scroll"], update, { passive: true });

  return { height, width, offsetTop, offsetLeft };
}
