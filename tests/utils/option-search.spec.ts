import { describe, it, expect } from "vitest";
import { ref } from "vue";
import type { SelectableOption } from "../../src/runtime/components/Selector.vue";
import { useOptionSearch } from "../../src/runtime/utils/option-search";

describe("useOptionSearch", () => {
  it("filters string options and returns all in order when search is empty", () => {
    const options = ref<SelectableOption[]>(["Apple", "Banana", "Cherry"]);
    const search = ref("");
    const filtered = useOptionSearch(options, search, "text");
    expect(filtered.value).toEqual(["Apple", "Banana", "Cherry"]);
    search.value = "ban";
    expect(filtered.value).toEqual(["Banana"]);
  });

  it("filters object options by the custom optionName key", () => {
    const options = ref<SelectableOption[]>([
      { id: 1, label: "Apple" },
      { id: 2, label: "Banana" },
    ]);
    const search = ref("");
    const filtered = useOptionSearch(options, search, "label");
    expect(filtered.value).toEqual(options.value);
    search.value = "appl";
    expect(filtered.value).toEqual([{ id: 1, label: "Apple" }]);
  });

  it("returns an empty list for empty options", () => {
    const filtered = useOptionSearch(ref([]), ref("anything"), "text");
    expect(filtered.value).toEqual([]);
  });

  it("reacts when options switch from strings to objects", () => {
    const options = ref<SelectableOption[]>(["Apple"]);
    const search = ref("");
    const filtered = useOptionSearch(options, search, "text");
    options.value = [{ text: "Pear" }];
    expect(filtered.value).toEqual([{ text: "Pear" }]);
  });
});
