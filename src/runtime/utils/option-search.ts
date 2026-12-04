import { computed, type ComputedRef, type Ref } from "vue";
import type { SelectableOption } from "../components/Selector.vue";
import { useFuzzySearch } from "../composables/useFuzzySearch";

/**
 * Fuzzy-filters Selector options by `search`. Each option is typed on its
 * own: strings are matched directly, objects by their `optionName` key
 * (threshold 0.3), so a mixed list searches both. Results are the original
 * option values; with both kinds, string matches come before object matches.
 * Empty search returns all options in original order. Fuse keys are fixed at
 * setup — `optionName` must not change at runtime.
 */
export function useOptionSearch(
  options: Ref<SelectableOption[]>,
  search: Ref<string>,
  optionName: string,
): ComputedRef<SelectableOption[]> {
  const filteredStringOptions = useFuzzySearch(
    computed(() =>
      options.value.filter(
        (option): option is string => typeof option === "string",
      ),
    ),
    search,
  );
  const filteredObjectOptions = useFuzzySearch<object>(
    computed(() =>
      options.value.filter(
        (option): option is object => typeof option !== "string",
      ),
    ),
    search,
    { keys: [optionName], threshold: 0.3 },
  );

  return computed<SelectableOption[]>(() =>
    search.value
      ? [...filteredStringOptions.value, ...filteredObjectOptions.value]
      : options.value,
  );
}
