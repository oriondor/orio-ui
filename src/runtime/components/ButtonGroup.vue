<script setup lang="ts">
import { computed, ref } from "vue";
import { useElementSize } from "@vueuse/core";
import { useControlTokens } from "../composables/useControlSize";

export interface ButtonGroupProps {
  /** Accessible name (aria-label). Use `aria-labelledby` for a visible label. */
  label?: string;
  /** Row: main-axis placement. Vertical: horizontal placement (`between` acts as `start`). */
  align?: "start" | "center" | "end" | "between";
  /** Full width. `true` / `"equal"`: equal-width children; `"content"`: children sized by content, spare space shared. */
  block?: boolean | "equal" | "content";
  vertical?: boolean;
  /** Row only. On by default so a long row never overflows narrow screens (WCAG 1.4.10 reflow); `:wrap="false"` keeps one line. */
  wrap?: boolean;
  /** Group width in px below which it renders as `vertical` + `block`. The group then fills its container. */
  stackBelow?: number;
}

const props = withDefaults(defineProps<ButtonGroupProps>(), {
  align: "start",
  wrap: true,
});

defineSlots<{
  default?(props: { stacked: boolean }): unknown;
}>();

const { tokens } = useControlTokens();

const rootRef = ref<HTMLElement>();
const { width } = useElementSize(rootRef);

const measured = computed(() => props.stackBelow !== undefined);
/** Width 0 = not measured yet (SSR, first paint) or hidden: never counts as narrow. */
const stacked = computed(
  () => measured.value && width.value > 0 && width.value < props.stackBelow!,
);
const vertical = computed(() => props.vertical || stacked.value);
const fill = computed(() => props.block || stacked.value);
</script>

<template>
  <div
    ref="rootRef"
    role="group"
    :aria-label="label"
    :data-stacked="stacked || undefined"
    :class="[
      'button-group',
      `align-${align}`,
      {
        vertical,
        block: !!fill,
        'fill-content': fill === 'content',
        wrap,
        stacked,
        measured,
      },
    ]"
    :style="tokens"
  >
    <slot :stacked />
  </div>
</template>

<style lang="scss" scoped>
/* Children come from the consumer's slot, so they never carry this component's scope id: every child selector goes through :deep(). Layout targets the direct child; only the stretch rule reaches into orio-button's own .button-element. */
.button-group {
  display: flex;
  align-items: center;
  gap: var(--control-gap);
  min-width: 0;
  box-sizing: border-box;

  &.align-center {
    justify-content: center;
  }

  &.align-end {
    justify-content: flex-end;
  }

  &.align-between {
    justify-content: space-between;
  }

  &.wrap:not(.vertical) {
    flex-wrap: wrap;
  }

  /* stackBelow: the measured width must not depend on the stacked state, or stacking would flip itself back. Fill the container, and size containment drops the children from the group's intrinsic width, so even a shrink-to-fit parent cannot feed it back. */
  &.measured {
    width: 100%;
    contain: inline-size;
  }

  /* In a column `align` is horizontal placement only: items always start at the top, even when the group is taller than its items (grid stretch, fixed height). Nested selector outranks the .align-* rules above. */
  &.vertical {
    flex-direction: column;
    align-items: flex-start;

    &.align-center,
    &.align-end,
    &.align-between {
      justify-content: flex-start;
    }

    &.align-center {
      align-items: center;
    }

    &.align-end {
      align-items: flex-end;
    }
  }

  &.block {
    width: 100%;
  }

  &.block:not(.vertical) > :deep(*) {
    flex: 1 1 0;
  }

  &.block.fill-content:not(.vertical) > :deep(*) {
    flex: 1 1 auto;
  }

  &.block.vertical {
    align-items: stretch;
  }

  &.block > :deep(.button-control .button-element) {
    width: 100%;
  }
}
</style>
