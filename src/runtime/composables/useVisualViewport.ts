import { computed, ref, toValue, watch, type MaybeRefOrGetter } from "vue";
import { isIOS, useEventListener, useRafFn } from "@vueuse/core";

// iOS keyboard animation: stop polling once height held still this long,
// and never poll longer than the cap (calibration knobs, not device-tuned)
const SETTLE_MS = 500;
const SETTLE_CAP_MS = 1000;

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

  // iOS fires visualViewport events late (resize only after the keyboard
  // animation, offsetTop may not reset after close), so on focus changes
  // re-read every frame until height is stable. Idea from React Aria's
  // useViewportSize (blur → re-measure after the keyboard), adobe/react-spectrum.
  let settleStart: number | undefined;
  let lastChange: number | undefined;
  let lastHeight: number | undefined;
  const settle = useRafFn(
    ({ timestamp }) => {
      settleStart ??= timestamp;
      update();
      if (lastChange === undefined || height.value !== lastHeight) {
        lastHeight = height.value;
        lastChange = timestamp;
      }
      if (
        timestamp - lastChange >= SETTLE_MS ||
        timestamp - settleStart >= SETTLE_CAP_MS
      ) {
        settle.pause();
      }
    },
    { immediate: false },
  );
  function startSettle() {
    settleStart = undefined;
    lastChange = undefined;
    update();
    settle.resume();
  }
  useEventListener(
    () => (isIOS && viewport.value ? document : null),
    ["focusin", "focusout"],
    startSettle,
    { passive: true },
  );
  watch(viewport, (current) => {
    if (!current) settle.pause();
  });

  return { height, width, offsetTop, offsetLeft };
}
