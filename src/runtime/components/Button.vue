<script setup lang="ts">
import { computed, toRefs, useSlots } from "vue";
import type { RouteLocationRaw } from "vue-router";
import { useLinkNavigation } from "../utils/link";
import type { ControlProps } from "./ControlElement.vue";

interface Props extends ControlProps {
  variant?: "primary" | "secondary" | "subdued";
  icon?: string;
  loading?: boolean;
  pill?: boolean;
  /** Renders a real `<a href>` instead of a `<button>`; internal paths navigate through the Vue router when one is installed (no reload). External URLs, `tel:`/`mailto:` and `#hash` are left to the browser. Ignored while `disabled` or `loading`. */
  to?: RouteLocationRaw;
}

const props = withDefaults(defineProps<Props>(), {
  variant: "primary",
});

const { loading, disabled } = toRefs(props);

const slots = useSlots();

const asLink = computed(
  () => props.to !== undefined && !loading.value && !disabled.value,
);
const { hrefFor, navigate } = useLinkNavigation();

const isIconOnly = computed(() => {
  const hasIcon = !!props.icon || !!slots.icon;
  const hasDefault = !!slots.default;
  return hasIcon && !hasDefault;
});

const emit = defineEmits<{
  (e: "click", event: PointerEvent): void;
  (e: "mousedown", event: MouseEvent): void;
  (e: "mouseup", event: MouseEvent): void;
  (e: "mouseleave", event: MouseEvent): void;
}>();

function click(event: PointerEvent) {
  if (loading.value || disabled.value) return;
  emit("click", event);
  if (asLink.value) navigate(event, props.to!);
}

function onMousedown(event: MouseEvent) {
  if (loading.value || disabled.value) return;
  emit("mousedown", event);
}

function onMouseup(event: MouseEvent) {
  emit("mouseup", event);
}

function onMouseleave(event: MouseEvent) {
  emit("mouseleave", event);
}
</script>

<template>
  <orio-control-element
    v-slot="{ control }"
    v-bind="props"
    class="button-control"
  >
    <component
      :is="asLink ? 'a' : 'button'"
      v-bind="{ ...$attrs, ...control }"
      :href="asLink ? hrefFor(to!) : undefined"
      :class="[
        variant,
        'gradient-hover',
        'button-element',
        { 'icon-only': isIconOnly, pill },
      ]"
      @click="click"
      @mousedown="onMousedown"
      @mouseup="onMouseup"
      @mouseleave="onMouseleave"
    >
      <orio-loading-spinner v-if="loading" />
      <template v-else>
        <slot name="icon">
          <orio-icon v-if="icon" :name="icon" />
        </slot>

        <slot />

        <slot name="icon-right" />
      </template>
    </component>
  </orio-control-element>
</template>

<style lang="scss" scoped>
/* ControlElement sets min-width: 0 for form controls; buttons must not shrink below their content. Doubled selector beats its scoped rule regardless of CSS order. */
.button-control.button-control {
  min-width: auto;
}

.button-element {
  text-decoration: none;
  box-sizing: border-box;
  background-color: var(--color-accent);
  color: var(--color-accent-ink);
  border: 1px solid transparent;
  border-radius: var(--control-radius);
  padding: var(--control-py) var(--control-px);
  cursor: pointer;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: var(--control-gap);
  user-select: none;

  /* Same height as a text button of the same size: a text button is one line box (1lh) plus py and border, so icon-only gets a 1lh × 1lh cell (or the icon, if bigger) and py on every side. Square at natural width; stretched (block group, stacked) it widens but keeps that height. */
  &.icon-only {
    display: inline-grid;
    place-items: center;
    grid-template: minmax(1lh, auto) / minmax(1lh, auto);
    /* Several icons (#icon with more than one element, or icon + #icon-right) sit in one row, spaced by the button's gap. */
    grid-auto-flow: column;
    grid-auto-columns: minmax(1lh, auto);
    padding: var(--control-py);
  }

  &.pill {
    border-radius: var(--border-radius-pill);
  }

  &:disabled,
  &:disabled:hover {
    background-color: var(--color-accent-soft-base);
    color: var(--color-muted);
    border-color: var(--color-accent-border);
    cursor: not-allowed;
    background-image: none;
  }

  &:active {
    border: 1px solid var(--color-accent-border);
  }

  &.primary {
    --gh-color: var(--color-accent);
    /* Ink sits on the accent fill here: dark-ink themes lighten the hover
       (shade white) instead of darkening under the ink. */
    --gh-mix-base: var(--color-accent-hover-shade, var(--gh-mix-default));
    --gh-depth-start: var(--color-accent-hover-depth-start, 90%);
    --gh-depth-end: var(--color-accent-hover-depth-end, 80%);
  }

  &.secondary {
    background-color: transparent;
    border: 1px solid var(--color-accent);
    color: var(--color-accent-active);
    &:hover {
      color: var(--color-accent-hover);
    }
  }

  &.subdued {
    background-color: transparent;
    color: var(--color-accent-active);
    &:hover {
      color: var(--color-accent-hover);
    }
  }

  &:active {
    border-color: var(--color-accent-border) !important;
  }

  &:hover {
    color: var(--color-accent-ink);
  }
}
</style>
