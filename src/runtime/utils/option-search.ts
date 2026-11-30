import { computed, type ComputedRef, type Ref } from "vue";
import type { SelectableOption } from "../components/Selector.vue";
import { useFuzzySearch } from "../composables/useFuzzySearch";

/**
 * Fuzzy-filters Selector options by `search`. Strings are matched directly;
 * objects by their `optionName` key (threshold 0.3). Empty search returns all
 * options in original order. Fuse keys are fixed at setup — `optionName`
 * must not change at runtime.
 */
export function useOptionSearch(
  options: Ref<SelectableOption[]>,
  search: Ref<string>,
  optionName: string,
): ComputedRef<SelectableOption[]> {
  const optionsAreStrings = computed(
    () => typeof options.value[0] === "string",
  );

  const filteredStringOptions = useFuzzySearch(
    computed(() =>
      optionsAreStrings.value ? (options.value as string[]) : [],
    ),
    search,
  );
  const filteredObjectOptions = useFuzzySearch<object>(
    computed(() =>
      optionsAreStrings.value ? [] : (options.value as object[]),
    ),
    search,
    { keys: [optionName], threshold: 0.3 },
  );

  return computed<SelectableOption[]>(() =>
    optionsAreStrings.value
      ? filteredStringOptions.value
      : filteredObjectOptions.value,
  );
}
