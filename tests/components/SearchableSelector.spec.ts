import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { mount, flushPromises, type VueWrapper } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import SearchableSelector from "../../src/runtime/components/SearchableSelector.vue";
import Selector from "../../src/runtime/components/Selector.vue";
import Popover from "../../src/runtime/components/Popover.vue";
import ListItem from "../../src/runtime/components/ListItem.vue";

const stubs = {
  "orio-selector": Selector,
  "orio-popover": Popover,
  "orio-list-item": ListItem,
  "orio-check-box": true,
  "orio-empty-state": {
    props: ["title"],
    template: '<div class="empty-state-stub">{{ title }}</div>',
  },
};

const fruits = ["Apple", "Banana", "Cherry"];

let wrapper: VueWrapper | undefined;

function mountSearchable(
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = {},
) {
  wrapper = mount(SearchableSelector, {
    props: {
      options: fruits,
      modelValue: null,
      "onUpdate:modelValue": (value: unknown) =>
        wrapper!.setProps({ modelValue: value }),
      ...props,
    },
    slots,
    attachTo: document.body,
    global: { stubs },
  });
  return wrapper;
}

function press(target: Element, key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

const trigger = () =>
  document.querySelector<HTMLButtonElement>(".selector-trigger")!;
const searchInput = () =>
  document.querySelector<HTMLInputElement>(".searchable-search");
const optionTexts = () =>
  [...document.querySelectorAll('[role="option"]')].map((option) =>
    option.textContent?.trim(),
  );

const nextTask = () => new Promise((resolve) => setTimeout(resolve));

async function settle() {
  await flushPromises();
  await nextTick();
}

async function openByClick() {
  trigger().click();
  await settle();
}

const highlightedText = () =>
  document.querySelector('[role="option"].highlighted')?.textContent?.trim();

async function type(text: string) {
  const input = searchInput()!;
  input.value = text;
  input.dispatchEvent(new Event("input"));
  await settle();
}

describe("SearchableSelector", () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
  });

  it("T5: the list opens as a phone panel by default (auto); consumers can override", async () => {
    mountSearchable();
    expect(wrapper!.findComponent(Popover).props("presentation")).toBe("auto");
    // a prop for the popover, not an attribute on the trigger
    expect(trigger().hasAttribute("presentation")).toBe(false);
    wrapper!.unmount();

    mountSearchable({ presentation: "anchored" });
    expect(wrapper!.findComponent(Popover).props("presentation")).toBe(
      "anchored",
    );
  });

  it("E2: click open with autofocus focuses the search input", async () => {
    mountSearchable({ autofocus: true });
    expect(searchInput()).toBeNull();
    await openByClick();
    expect(document.activeElement).toBe(searchInput());
    expect(trigger().hasAttribute("autofocus")).toBe(false);
  });

  it("E1: click open without autofocus keeps focus on the trigger; arrows and Enter pick", async () => {
    mountSearchable();
    trigger().focus();
    await openByClick();
    expect(searchInput()).not.toBeNull();
    expect(document.activeElement).toBe(trigger());
    press(trigger(), "ArrowDown");
    await settle();
    expect(highlightedText()).toBe("Banana");
    press(trigger(), "Enter");
    await settle();
    expect(wrapper!.props("modelValue")).toBe("Banana");
    expect(searchInput()).toBeNull();
    expect(document.activeElement).toBe(trigger());
  });

  it("E1: click open without autofocus, tapping the search focuses it", async () => {
    mountSearchable();
    await openByClick();
    searchInput()!.focus();
    await type("ban");
    expect(document.activeElement).toBe(searchInput());
    expect(optionTexts()).toEqual(["Banana"]);
  });

  it.each(["Enter", " ", "ArrowDown", "ArrowUp"])(
    "E3: %s on the trigger focuses the search without autofocus",
    async (key) => {
      mountSearchable();
      trigger().focus();
      // nothing queued before the key, like a real keypress: a flush still
      // pending from mount would hide a check that runs before the open renders
      await settle();
      press(trigger(), key);
      await settle();
      expect(document.activeElement).toBe(searchInput());
    },
  );

  it("E3: a keyboard open does not leak into the next click open", async () => {
    mountSearchable();
    trigger().focus();
    press(trigger(), "Enter");
    await settle();
    press(searchInput()!, "Escape");
    await settle();
    await openByClick();
    expect(document.activeElement).toBe(trigger());
  });

  it("E3: Enter in a text field of a custom trigger does not arm focus", async () => {
    mountSearchable(
      {},
      {
        trigger: ({ attrs, toggle }: { attrs: object; toggle: () => void }) =>
          h("div", [
            h("input", { ...attrs, class: "custom-trigger-input" }),
            h("button", { class: "custom-open", onClick: () => toggle() }),
          ]),
      },
    );
    const input = document.querySelector(".custom-trigger-input")!;
    press(input, "Enter");
    await settle();
    await nextTask();
    expect(searchInput()).toBeNull();
    document.querySelector<HTMLButtonElement>(".custom-open")!.click();
    await settle();
    expect(searchInput()).not.toBeNull();
    expect(document.activeElement).not.toBe(searchInput());
  });

  it("E3: Enter on a custom trigger whose root is an input opens with focus", async () => {
    // Selector treats a trigger root that is itself an input like a button
    mountSearchable(
      {},
      {
        trigger: ({
          attrs,
          triggerKeydown,
        }: {
          attrs: { onKeydown?: (event: KeyboardEvent) => void };
          triggerKeydown: (event: KeyboardEvent) => void;
        }) =>
          h("input", {
            ...attrs,
            class: "root-input-trigger",
            onKeydown: [attrs.onKeydown, triggerKeydown],
          }),
      },
    );
    press(document.querySelector(".root-input-trigger")!, "Enter");
    await settle();
    expect(searchInput()).not.toBeNull();
    expect(document.activeElement).toBe(searchInput());
  });

  it("E3: a key that doesn't open the list leaves no focus for a later click", async () => {
    // custom trigger that opens on click only; Enter reaches the attrs listener
    mountSearchable(
      {},
      {
        trigger: ({ attrs, toggle }: { attrs: object; toggle: () => void }) =>
          h("button", {
            ...attrs,
            class: "click-only",
            onClick: () => toggle(),
          }),
      },
    );
    const button = document.querySelector<HTMLButtonElement>(".click-only")!;
    press(button, "Enter");
    await settle();
    // a real click comes at least a task later
    await nextTask();
    expect(searchInput()).toBeNull();
    button.click();
    await settle();
    expect(searchInput()).not.toBeNull();
    expect(document.activeElement).not.toBe(searchInput());
  });

  it("E4: Escape on the trigger closes, clears the search, keeps focus", async () => {
    mountSearchable();
    trigger().focus();
    await openByClick();
    await type("ban");
    trigger().focus();
    press(trigger(), "Escape");
    await settle();
    expect(searchInput()).toBeNull();
    expect(wrapper!.emitted("update:search")!.at(-1)).toEqual([""]);
    expect(document.activeElement).toBe(trigger());
  });

  it("R3: ArrowDown on the trigger opens and focuses the search input", async () => {
    mountSearchable();
    trigger().focus();
    press(trigger(), "ArrowDown");
    await settle();
    expect(document.activeElement).toBe(searchInput());
  });

  it("R4: typing fuzzy-filters options; empty search restores all", async () => {
    mountSearchable();
    await openByClick();
    await type("ban");
    expect(optionTexts()).toEqual(["Banana"]);
    await type("");
    expect(optionTexts()).toEqual(fruits);
  });

  it("R5: arrows move the highlight, Enter selects it; highlight resets on filter", async () => {
    mountSearchable({ multiple: true, modelValue: [] });
    await openByClick();
    const input = searchInput()!;
    press(input, "ArrowDown");
    await settle();
    expect(
      document.querySelectorAll('[role="option"]')[1]!.classList,
    ).toContain("highlighted");
    await type("che");
    expect(document.querySelector('[role="option"]')!.classList).toContain(
      "highlighted",
    );
    press(input, "Enter");
    await settle();
    expect(wrapper!.props("modelValue")).toEqual(["Cherry"]);
  });

  it("R5: Space stays with the field", async () => {
    mountSearchable();
    await openByClick();
    const input = searchInput()!;
    expect(press(input, " ").defaultPrevented).toBe(false);
    expect(searchInput()).not.toBeNull();
    expect(wrapper!.props("modelValue")).toBeNull();
  });

  it("T5: Home/End on an empty search move the highlight to first/last", async () => {
    mountSearchable({ modelValue: "Banana" });
    await openByClick();
    const input = searchInput()!;
    expect(press(input, "End").defaultPrevented).toBe(true);
    await settle();
    expect(highlightedText()).toBe("Cherry");
    expect(press(input, "Home").defaultPrevented).toBe(true);
    await settle();
    expect(highlightedText()).toBe("Apple");
    expect(wrapper!.props("modelValue")).toBe("Banana");
  });

  it("T5: Home/End with a search move only the caret", async () => {
    mountSearchable({ options: ["Apple", "Pineapple", "Grape"] });
    await openByClick();
    await type("ap");
    const input = searchInput()!;
    press(input, "ArrowDown");
    await settle();
    const highlighted = highlightedText();
    expect(press(input, "Home").defaultPrevented).toBe(true);
    expect(input.selectionStart).toBe(0);
    expect(press(input, "End").defaultPrevented).toBe(true);
    expect(input.selectionStart).toBe(2);
    expect(press(input, "Home", { shiftKey: true }).defaultPrevented).toBe(
      false,
    );
    await settle();
    expect(highlightedText()).toBe(highlighted);
    expect(input.value).toBe("ap");
  });

  it("R6: Escape with text clears the search and keeps the list open", async () => {
    mountSearchable();
    await openByClick();
    await type("ban");
    const event = press(searchInput()!, "Escape");
    await settle();
    expect(event.defaultPrevented).toBe(true);
    expect(searchInput()).not.toBeNull();
    expect(searchInput()!.value).toBe("");
    expect(optionTexts()).toEqual(fruits);
  });

  it("R6: Escape on an empty search closes and refocuses the trigger", async () => {
    mountSearchable();
    await openByClick();
    press(searchInput()!, "Escape");
    await settle();
    expect(searchInput()).toBeNull();
    expect(document.activeElement).toBe(trigger());
  });

  it("R7: closing the list clears the search", async () => {
    mountSearchable();
    await openByClick();
    await type("ban");
    trigger().click();
    await settle();
    expect(searchInput()).toBeNull();
    expect(wrapper!.emitted("update:search")!.at(-1)).toEqual([""]);
  });

  it("E10: single-select pick closes, clears search, focuses trigger", async () => {
    mountSearchable();
    await openByClick();
    await type("che");
    press(searchInput()!, "Enter");
    await settle();
    expect(wrapper!.props("modelValue")).toBe("Cherry");
    expect(searchInput()).toBeNull();
    expect(wrapper!.emitted("update:search")!.at(-1)).toEqual([""]);
    expect(document.activeElement).toBe(trigger());
  });

  it("E10: single-select mouse click closes and focuses the trigger", async () => {
    mountSearchable({ autofocus: true });
    await openByClick();
    await type("che");
    (document.querySelector('[role="option"]') as HTMLElement).click();
    await settle();
    expect(wrapper!.props("modelValue")).toBe("Cherry");
    expect(searchInput()).toBeNull();
    expect(document.activeElement).toBe(trigger());
  });

  it("E11: multi-select pick keeps the list, search and focus", async () => {
    mountSearchable({ autofocus: true, multiple: true, modelValue: [] });
    await openByClick();
    await type("ban");
    press(searchInput()!, "Enter");
    await settle();
    expect(wrapper!.props("modelValue")).toEqual(["Banana"]);
    expect(searchInput()!.value).toBe("ban");
    expect(document.activeElement).toBe(searchInput());
  });

  it("E11: multi-select mouse click on an option keeps the search focused", async () => {
    mountSearchable({ autofocus: true, multiple: true, modelValue: [] });
    await openByClick();
    await type("ban");
    const option = document.querySelector('[role="option"]')!;
    // jsdom never moves focus on mousedown; the browser does unless prevented
    const mousedown = new MouseEvent("mousedown", {
      bubbles: true,
      cancelable: true,
    });
    option.dispatchEvent(mousedown);
    expect(mousedown.defaultPrevented).toBe(true);
    (option as HTMLElement).click();
    await settle();
    expect(wrapper!.props("modelValue")).toEqual(["Banana"]);
    expect(document.activeElement).toBe(searchInput());
    press(searchInput()!, "Escape");
    await settle();
    expect(searchInput()!.value).toBe("");
  });

  it("R8: a printable key on the closed trigger opens and seeds the search", async () => {
    mountSearchable();
    trigger().focus();
    const event = press(trigger(), "c");
    await settle();
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(searchInput());
    expect(searchInput()!.value).toBe("c");
    expect(optionTexts()).toEqual(["Cherry"]);
  });

  it("R8: a printable key on the trigger while open replaces the search", async () => {
    mountSearchable();
    await openByClick();
    await type("ban");
    trigger().focus();
    press(trigger(), "a");
    await settle();
    expect(searchInput()!.value).toBe("a");
    expect(document.activeElement).toBe(searchInput());
  });

  it("R8: keeps a consumer keydown listener on the trigger", async () => {
    const onKeydown = vi.fn();
    mountSearchable({ onKeydown });
    press(trigger(), "x");
    await settle();
    expect(onKeydown).toHaveBeenCalledOnce();
    expect(trigger().hasAttribute("search")).toBe(false);
  });

  it.each([
    ["ctrl", { ctrlKey: true }],
    ["meta", { metaKey: true }],
    ["alt", { altKey: true }],
  ])("E8: %s+key on the trigger is not type-ahead", async (_, modifier) => {
    mountSearchable();
    const event = press(trigger(), "a", modifier);
    await settle();
    expect(event.defaultPrevented).toBe(false);
    expect(searchInput()).toBeNull();
  });

  it.each(["Tab", "Shift", "ArrowLeft", "F2"])(
    "E8: %s on the trigger is not type-ahead",
    async (key) => {
      mountSearchable();
      press(trigger(), key);
      await settle();
      expect(searchInput()).toBeNull();
    },
  );

  it("E8: Space on the trigger opens with an empty search", async () => {
    mountSearchable();
    press(trigger(), " ");
    await settle();
    expect(searchInput()!.value).toBe("");
  });

  it("E7: disabled → no open on click, no type-ahead", async () => {
    mountSearchable({ disabled: true });
    expect(trigger().disabled).toBe(true);
    trigger().click();
    press(trigger(), "a");
    await settle();
    expect(searchInput()).toBeNull();
  });

  it("R10: search input exposes combobox semantics", async () => {
    mountSearchable({ modelValue: "Banana" });
    await openByClick();
    const input = searchInput()!;
    const listbox = document.querySelector('[role="listbox"]')!;
    expect(input.getAttribute("role")).toBe("combobox");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(input.getAttribute("aria-autocomplete")).toBe("list");
    expect(input.getAttribute("aria-controls")).toBe(listbox.id);
    expect(input.getAttribute("aria-label")).toBe("Search…");
    const active = input.getAttribute("aria-activedescendant")!;
    expect(document.getElementById(active)!.textContent?.trim()).toBe("Banana");
  });

  it("R10/R11: no matches → empty state, no activedescendant or controls", async () => {
    mountSearchable();
    await openByClick();
    await type("zzzz");
    const input = searchInput()!;
    expect(document.querySelector(".empty-state-stub")!.textContent).toBe(
      "No matches found",
    );
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    expect(input.hasAttribute("aria-controls")).toBe(false);
    // no listbox to point at: collapsed, so axe needs no aria-controls
    expect(input.getAttribute("aria-expanded")).toBe("false");
    await type("ban");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(input.getAttribute("aria-controls")).toBeTruthy();
    await type("zzzz");
    press(input, "Enter");
    await settle();
    expect(wrapper!.props("modelValue")).toBeNull();
  });

  it("E9: selected option filtered out keeps the model and trigger label", async () => {
    mountSearchable({ modelValue: "Apple" });
    await openByClick();
    await type("ban");
    expect(wrapper!.props("modelValue")).toBe("Apple");
    expect(trigger().textContent).toContain("Apple");
  });

  it("E12: object options without optionName do not crash", async () => {
    mountSearchable({ options: [{ id: 1 }, { id: 2 }] });
    await openByClick();
    expect(optionTexts()).toHaveLength(2);
    await type("1");
    expect(document.querySelector(".empty-state-stub")).not.toBeNull();
  });

  it("R4: object options filter by optionName", async () => {
    mountSearchable({
      options: [
        { id: 1, name: "Vue" },
        { id: 2, name: "Nuxt" },
      ],
      optionName: "name",
    });
    await openByClick();
    await type("nux");
    expect(optionTexts()).toEqual(["Nuxt"]);
  });

  it("R12/E13: forwards consumer slots; #options-addon renders below the list", async () => {
    mountSearchable(
      {},
      {
        option: ({ option }: { option: string }) =>
          h("b", { class: "custom-option" }, option),
        "trigger-label": () => h("i", { class: "custom-label" }, "Pick"),
        "options-addon": () => h("div", { class: "custom-addon" }, "Addon"),
      },
    );
    expect(document.querySelector(".custom-label")).not.toBeNull();
    await openByClick();
    expect(document.querySelectorAll(".custom-option")).toHaveLength(3);
    const addon = document.querySelector(".custom-addon")!;
    const list = document.querySelector('[role="listbox"]')!;
    expect(
      list.compareDocumentPosition(addon) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("R12: consumer #no-options overrides the default empty state", async () => {
    mountSearchable(
      {},
      { "no-options": () => h("p", { class: "custom-empty" }, "Nothing") },
    );
    await openByClick();
    await type("zzzz");
    expect(document.querySelector(".custom-empty")).not.toBeNull();
    expect(document.querySelector(".empty-state-stub")).toBeNull();
  });

  it("R12: a consumer slot added later is forwarded", async () => {
    const showLabel = ref(false);
    const Parent = defineComponent({
      setup: () => () =>
        h(
          SearchableSelector,
          { options: fruits, modelValue: null },
          showLabel.value
            ? { "trigger-label": () => h("i", { class: "late-label" }, "Pick") }
            : {},
        ),
    });
    wrapper = mount(Parent, { attachTo: document.body, global: { stubs } });
    expect(document.querySelector(".late-label")).toBeNull();
    showLabel.value = true;
    await settle();
    expect(document.querySelector(".late-label")).not.toBeNull();
  });

  it("IME: composing Enter/arrows/Escape are left to the IME", async () => {
    mountSearchable();
    await openByClick();
    await type("ban");
    const input = searchInput()!;
    const highlighted = () => input.getAttribute("aria-activedescendant");
    const before = highlighted();
    for (const key of ["ArrowDown", "Enter", "Escape"]) {
      const event = press(input, key, { isComposing: true });
      expect(event.defaultPrevented).toBe(false);
    }
    // Safari's committing Enter: isComposing false, keyCode 229
    press(input, "Enter", { keyCode: 229 } as KeyboardEventInit);
    await settle();
    expect(highlighted()).toBe(before);
    expect(wrapper!.props("modelValue")).toBeNull();
    expect(searchInput()).not.toBeNull();
    expect(searchInput()!.value).toBe("ban");
  });

  it("options are not Tab stops (multi-select rows)", async () => {
    mountSearchable({ multiple: true, modelValue: [] });
    await openByClick();
    const rows = [...document.querySelectorAll('[role="option"]')];
    expect(rows).toHaveLength(3);
    rows.forEach((row) => expect(row.getAttribute("tabindex")).toBe("-1"));
  });
});
