<script setup lang="ts">
import { computed, nextTick, ref, toRef, useSlots, watch } from "vue";
import { useI18n } from "vue-i18n";
import type { SelectableOption, SelectProps } from "./Selector.vue";
import { useOptionSearch } from "../utils/option-search";
import { isImeComposing } from "../utils/keyboard";

const props = withDefaults(defineProps<SelectProps>(), {
  field: "id",
});

const modelValue = defineModel<
  SelectableOption | SelectableOption[] | null | undefined
>({ required: true });
const search = defineModel<string>("search", { default: "" });

const { t } = useI18n();

// defineModel props stay here; `search` would otherwise land on the trigger
const selectorProps = computed(() => {
  const {
    modelValue: _modelValue,
    search: _search,
    modelModifiers: _modelModifiers,
    searchModifiers: _searchModifiers,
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

// open → focus the field; close (any way) → drop the search
watch(
  searchInputRef,
  (input) => {
    if (input) input.focus();
    else search.value = "";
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
          aria-expanded="true"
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
