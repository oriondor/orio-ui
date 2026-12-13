<script setup lang="ts">
import { computed, nextTick, ref, toRef, useSlots, watch } from "vue";
import { useI18n } from "vue-i18n";
import type { SelectableOption, SelectProps } from "./Selector.vue";
import { useOptionSearch } from "../utils/option-search";
import { isImeComposing } from "../utils/keyboard";

export interface SearchableSelectProps extends SelectProps {
  /** Focus the search when the list opens by click/tap (keyboard opens always do) */
  autofocus?: boolean;
}

const props = withDefaults(defineProps<SearchableSelectProps>(), {
  field: "id",
  autofocus: false,
});

const modelValue = defineModel<
  SelectableOption | SelectableOption[] | null | undefined
>({ required: true });
const search = defineModel<string>("search", { default: "" });

const { t } = useI18n();

// defineModel props and `autofocus` stay here; `search` would otherwise land on the trigger
const selectorProps = computed(() => {
  const {
    modelValue: _modelValue,
    search: _search,
    modelModifiers: _modelModifiers,
    searchModifiers: _searchModifiers,
    autofocus: _autofocus,
    ...rest
  } = props as typeof props & Record<string, unknown>;
  return rest;
});

// fuse keys are fixed at setup — optionName must not change at runtime.
// Without optionName, object options have no searchable key and only match
// an empty search.
const filteredOptions = useOptionSearch(
  toRef(props, "options"),
  search,
  props.optionName ?? "",
);

// #options-header is ours (the search field); #no-options keeps our default.
// Read on every render: $slots is not reactive, a computed would cache the
// first set and miss a consumer's v-if'd slot.
const slots = useSlots();
function forwardedSlotNames(): string[] {
  return Object.keys(slots).filter(
    (name) => name !== "options-header" && name !== "no-options",
  );
}

const selectorRef = ref<{ open: () => void } | null>(null);
// mounted only while the list is open
const searchInputRef = ref<HTMLInputElement | null>(null);

// A keyboard open (Enter/Space/arrows on the trigger) always moves focus into
// the search; a click/tap open only with `autofocus`, so phones don't pop the
// on-screen keyboard over the list.
const OPEN_KEYS = ["Enter", " ", "ArrowDown", "ArrowUp"];
// Selector opens from a text field in a custom trigger on arrows only
const EDITABLE_OPEN_KEYS = ["ArrowDown", "ArrowUp"];
let openedByKeyboard = false;

// open → focus the field; close (any way) → drop the search
watch(
  searchInputRef,
  (input) => {
    if (input && (props.autofocus || openedByKeyboard)) input.focus();
    if (!input) search.value = "";
    openedByKeyboard = false;
  },
  { flush: "post" },
);

function onSearchEscape(event: KeyboardEvent) {
  // the IME cancels its composition; otherwise an empty search lets the
  // Popover close and refocus the trigger
  if (!search.value || isImeComposing(event)) return;
  event.preventDefault();
  search.value = "";
}

function isEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, textarea, select"))
  );
}

// Lands on the trigger via $attrs: a printable key starts a search.
async function onTriggerKeydown(event: KeyboardEvent) {
  // Selector's own trigger handler opens the list on these keys; like
  // Selector, only a field nested in the trigger counts as editable, not a
  // trigger root that is itself an input
  const nestedEditable =
    event.target !== event.currentTarget && isEditable(event.target);
  const openKeys = nestedEditable ? EDITABLE_OPEN_KEYS : OPEN_KEYS;
  if (
    !searchInputRef.value &&
    openKeys.includes(event.key) &&
    !isImeComposing(event)
  ) {
    openedByKeyboard = true;
    // the key may not open the list (disabled, or a custom trigger that only
    // opens on click): don't let the flag leak into the next click open.
    // A task, not nextTick: this listener runs before Selector's, so a
    // microtask would check before the open has even been queued to render.
    // By the next task the search ref watch has consumed the flag if it opened.
    setTimeout(() => {
      if (!searchInputRef.value) openedByKeyboard = false;
    });
  }
  if (props.disabled || event.defaultPrevented || event.isComposing) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  // Space keeps the Selector's open/select; named keys are longer than one char
  if (event.key === " " || [...event.key].length !== 1) return;
  if (isEditable(event.target)) return;
  // the char goes into the search below, not wherever focus lands
  event.preventDefault();
  const character = event.key;
  selectorRef.value?.open();
  // let the full list render first so Selector locks its height
  await nextTick();
  search.value = character;
  searchInputRef.value?.focus();
}
</script>

<template>
  <orio-selector
    ref="selectorRef"
    v-bind="selectorProps"
    v-model="modelValue"
    :options="filteredOptions"
    @keydown="onTriggerKeydown"
  >
    <template v-for="name in forwardedSlotNames()" #[name]="slotProps">
      <slot :name v-bind="slotProps ?? {}" />
    </template>

    <!-- no matches: the listbox isn't rendered, so the combobox is collapsed
         (an expanded combobox must name its popup in aria-controls) -->
    <template #options-header="{ listboxId, activeOptionId }">
      <div class="searchable-search-wrapper">
        <input
          ref="searchInputRef"
          v-model="search"
          class="searchable-search"
          type="text"
          role="combobox"
          autocomplete="off"
          spellcheck="false"
          :aria-expanded="filteredOptions.length > 0"
          aria-autocomplete="list"
          :aria-controls="filteredOptions.length ? listboxId : undefined"
          :aria-activedescendant="activeOptionId"
          :aria-label="t('searchableSelector.searchPlaceholder')"
          :placeholder="t('searchableSelector.searchPlaceholder')"
          @keydown.esc="onSearchEscape"
        />
      </div>
    </template>

    <template #no-options>
      <slot name="no-options">
        <orio-empty-state
          :title="
            search ? t('searchableSelector.noMatches') : t('selector.noOptions')
          "
          size="small"
        />
      </slot>
    </template>
  </orio-selector>
</template>

<style lang="scss" scoped>
.searchable-search-wrapper {
  padding: var(--control-py) var(--control-px);
  border-bottom: 1px solid var(--color-border);
}

.searchable-search {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: var(--control-py) var(--control-px);
  border: 1px solid var(--color-border);
  border-radius: var(--control-radius);
  background: var(--color-bg);
  color: var(--color-text);
  font: inherit;

  &::placeholder {
    color: var(--color-muted);
  }

  &:focus-visible {
    outline: none;
    border-color: var(--color-accent);
    box-shadow: 0 0 0 2px var(--color-surface);
  }
}
</style>
