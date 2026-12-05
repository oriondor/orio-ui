import { describe, it, expect, vi, beforeAll } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import TaggableSelector from "../../src/runtime/components/TaggableSelector.vue";
import Selector from "../../src/runtime/components/Selector.vue";
import Tag from "../../src/runtime/components/Tag.vue";
import ListItem from "../../src/runtime/components/ListItem.vue";
import Popover from "../../src/runtime/components/Popover.vue";
import { i18n } from "../../src/runtime/i18n";

const ControlStub = {
  template: '<div class="control-stub"><slot :control="{}" /></div>',
};

const PopoverStub = defineComponent({
  name: "PopoverStub",
  setup(_, { slots }) {
    const toggle = vi.fn();
    return () =>
      h("div", { class: "popover-stub" }, [
        slots.default?.({ toggle, isOpen: true }),
        h("div", { class: "popover-content" }, slots.content?.({ toggle })),
      ]);
  },
});

const globalOptions = {
  plugins: [i18n],
  stubs: {
    "orio-selector": Selector,
    "orio-control-element": ControlStub,
    "orio-popover": PopoverStub,
    "orio-empty-state": {
      props: ["title"],
      template: '<div class="empty-state-stub">{{ title }}</div>',
    },
    "orio-icon": true,
    "orio-list-item": ListItem,
    "orio-check-box": true,
    "orio-tag": Tag,
    "orio-button": {
      template:
        '<button class="button-stub" @click="$emit(\'click\')"><slot /></button>',
    },
  },
};

const objectOptions = [
  { id: 1, name: "Vue" },
  { id: 2, name: "Nuxt" },
];

describe("TaggableSelector", () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("T5: stays anchored on phones (its search sits in the trigger)", () => {
    const wrapper = mount(TaggableSelector, {
      props: { options: objectOptions, modelValue: [], optionName: "name" },
      global: globalOptions,
    });
    expect(wrapper.findComponent(PopoverStub).attributes("presentation")).toBe(
      "anchored",
    );
  });

  it("renders chips using field/optionName for arbitrary option shapes", () => {
    const wrapper = mount(TaggableSelector, {
      props: {
        options: objectOptions,
        modelValue: [objectOptions[0]],
        field: "id",
        optionName: "name",
      },
      global: globalOptions,
    });

    const chip = wrapper.find(".taggable-trigger .tag");
    expect(chip.exists()).toBe(true);
    expect(chip.text()).toBe("Vue");
  });

  it("renders a single checkbox per option, from the list item", () => {
    const wrapper = mount(TaggableSelector, {
      props: {
        options: objectOptions,
        modelValue: [],
        optionName: "name",
      },
      global: globalOptions,
    });

    const listItems = wrapper.findAll(".popover-content .list-item");
    expect(listItems.length).toBe(objectOptions.length);
    listItems.forEach((listItem) => {
      expect(listItem.findAll("orio-check-box-stub").length).toBe(1);
    });
  });

  it("initializes the dropdown highlight when opened from the search input", async () => {
    const wrapper = mount(TaggableSelector, {
      props: { options: objectOptions, modelValue: [], optionName: "name" },
      global: globalOptions,
    });

    expect(
      wrapper.findAll(".popover-content .list-item.highlighted"),
    ).toHaveLength(0);

    await wrapper.find(".taggable-search").trigger("click");

    expect(
      wrapper.findAll(".popover-content .list-item.highlighted"),
    ).toHaveLength(1);
  });

  it("filters options with the search model", async () => {
    const wrapper = mount(TaggableSelector, {
      props: {
        options: objectOptions,
        modelValue: [],
        optionName: "name",
        search: "vu",
        "onUpdate:search": () => {},
      },
      global: globalOptions,
    });

    const optionLabels = wrapper
      .findAll(".popover-content .list-item")
      .map((listItem) => listItem.text());
    expect(optionLabels.join(" ")).toContain("Vue");
    expect(optionLabels.join(" ")).not.toContain("Nuxt");
  });

  it("fires create on Enter when no options match the search and clears the input", async () => {
    const onCreate = vi.fn();
    const wrapper = mount(TaggableSelector, {
      props: {
        options: objectOptions,
        modelValue: [],
        optionName: "name",
        onCreate,
      },
      global: globalOptions,
    });

    const searchInput = wrapper.find(".taggable-search");
    await searchInput.setValue("Zzz");
    await searchInput.trigger("keydown", { key: "Enter" });

    expect(onCreate).toHaveBeenCalledWith("Zzz");
    expect(wrapper.emitted("update:search")?.at(-1)).toEqual([""]);
  });

  it("does not fire create on Enter while matching options exist", async () => {
    const onCreate = vi.fn();
    const wrapper = mount(TaggableSelector, {
      props: {
        options: objectOptions,
        modelValue: [],
        optionName: "name",
        onCreate,
      },
      global: globalOptions,
    });

    const searchInput = wrapper.find(".taggable-search");
    await searchInput.setValue("Vu");
    await searchInput.trigger("keydown", { key: "Enter" });

    expect(onCreate).not.toHaveBeenCalled();
  });

  it("selects the keyboard-highlighted option on Enter instead of creating", async () => {
    const onCreate = vi.fn();
    const modelValue: object[] = [];
    const wrapper = mount(TaggableSelector, {
      props: {
        options: objectOptions,
        modelValue,
        optionName: "name",
        onCreate,
      },
      global: globalOptions,
    });

    const searchInput = wrapper.find(".taggable-search");
    await searchInput.setValue("Vu");
    // ArrowDown bubbles from the search input up to the trigger keydown handler
    await searchInput.trigger("keydown", { key: "ArrowDown" });
    await searchInput.trigger("keydown", { key: "Enter" });

    expect(onCreate).not.toHaveBeenCalled();
    expect(modelValue).toEqual([objectOptions[0]]);
    const chip = wrapper.find(".taggable-trigger .tag");
    expect(chip.exists()).toBe(true);
    expect(chip.text()).toBe("Vue");
  });

  it("does not fire create for an exact label match", async () => {
    const onCreate = vi.fn();
    const wrapper = mount(TaggableSelector, {
      props: {
        options: objectOptions,
        modelValue: [],
        optionName: "name",
        onCreate,
      },
      global: globalOptions,
    });

    const searchInput = wrapper.find(".taggable-search");
    await searchInput.setValue("Vue");
    await searchInput.trigger("keydown", { key: "Enter" });

    expect(onCreate).not.toHaveBeenCalled();
  });

  it("fires create with the search text when the create button is clicked and clears the input", async () => {
    const onCreate = vi.fn();
    const wrapper = mount(TaggableSelector, {
      props: {
        options: objectOptions,
        modelValue: [],
        optionName: "name",
        onCreate,
      },
      global: globalOptions,
    });

    await wrapper.find(".taggable-search").setValue("Design");
    await wrapper.find(".create-option .button-stub").trigger("click");

    expect(onCreate).toHaveBeenCalledWith("Design");
    expect(wrapper.emitted("update:search")?.at(-1)).toEqual([""]);
  });

  it("shows the create button by default and hides it when allowCreate is false", async () => {
    const enabled = mount(TaggableSelector, {
      props: { options: objectOptions, modelValue: [], optionName: "name" },
      global: globalOptions,
    });
    await enabled.find(".taggable-search").setValue("New skill");
    expect(enabled.find(".create-option").exists()).toBe(true);

    const disabled = mount(TaggableSelector, {
      props: {
        options: objectOptions,
        modelValue: [],
        optionName: "name",
        allowCreate: false,
      },
      global: globalOptions,
    });
    await disabled.find(".taggable-search").setValue("New skill");
    expect(disabled.find(".create-option").exists()).toBe(false);
  });

  it("does not fire create on Enter when allowCreate is false", async () => {
    const onCreate = vi.fn();
    const wrapper = mount(TaggableSelector, {
      props: {
        options: objectOptions,
        modelValue: [],
        optionName: "name",
        allowCreate: false,
        onCreate,
      },
      global: globalOptions,
    });

    const searchInput = wrapper.find(".taggable-search");
    await searchInput.setValue("Zzz");
    await searchInput.trigger("keydown", { key: "Enter" });

    expect(onCreate).not.toHaveBeenCalled();
  });

  it("shows the no-matches empty state when the search has no results", async () => {
    const wrapper = mount(TaggableSelector, {
      props: { options: objectOptions, modelValue: [], optionName: "name" },
      global: globalOptions,
    });

    await wrapper.find(".taggable-search").setValue("Zzz");

    expect(wrapper.findAll(".popover-content .list-item")).toHaveLength(0);
    expect(wrapper.find(".empty-state-stub").text()).toBe("No matches found");
  });

  it("leaves typing keys to the search input instead of the trigger keydown handler", () => {
    const wrapper = mount(TaggableSelector, {
      props: {
        options: objectOptions,
        modelValue: [],
        optionName: "name",
      },
      global: globalOptions,
      attachTo: document.body,
    });

    const searchInputElement = wrapper.find(".taggable-search").element;
    [" ", "ArrowLeft", "ArrowRight"].forEach((key) => {
      const event = new KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
      });
      searchInputElement.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    });
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();

    wrapper.unmount();
  });

  it("prevents Enter in the search field from submitting a parent form", () => {
    const onSubmit = vi.fn();
    const Host = defineComponent({
      setup() {
        return () =>
          h("form", { onSubmit }, [
            h(TaggableSelector, {
              options: objectOptions,
              modelValue: [],
              optionName: "name",
            }),
          ]);
      },
    });

    const wrapper = mount(Host, {
      global: globalOptions,
      attachTo: document.body,
    });

    const event = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    wrapper.find(".taggable-search").element.dispatchEvent(event);

    // preventDefault on the keydown is what stops implicit form submission
    expect(event.defaultPrevented).toBe(true);
    expect(onSubmit).not.toHaveBeenCalled();

    wrapper.unmount();
  });
  it("forwards fallthrough attrs to the trigger", () => {
    const wrapper = mount(TaggableSelector, {
      props: { options: ["one"], modelValue: [] },
      attrs: { "data-testid": "tags", title: "Pick tags" },
      global: globalOptions,
    });

    const trigger = wrapper.find(".taggable-trigger");
    expect(trigger.attributes("data-testid")).toBe("tags");
    expect(trigger.attributes("title")).toBe("Pick tags");
  });

  it("combobox aria-controls matches the listbox id", () => {
    const wrapper = mount(TaggableSelector, {
      props: { options: objectOptions, modelValue: [], field: "id" },
      global: globalOptions,
    });
    const controls = wrapper
      .get(".taggable-trigger")
      .attributes("aria-controls");
    expect(controls).toBeTruthy();
    expect(wrapper.get("ul[role=listbox]").attributes("id")).toBe(controls);
  });

  it("keeps a non-empty listbox name after an option is selected", () => {
    const empty = mount(TaggableSelector, {
      props: { options: objectOptions, modelValue: [], field: "id" },
      global: globalOptions,
    });
    const selected = mount(TaggableSelector, {
      props: {
        options: objectOptions,
        modelValue: [objectOptions[0]],
        field: "id",
        optionName: "name",
      },
      global: globalOptions,
    });
    for (const wrapper of [empty, selected]) {
      const name = wrapper.get("ul[role=listbox]").attributes("aria-label");
      expect(name).toBe("Select options");
    }
  });

  describe("disabled", () => {
    const ControlWithDisabled = {
      props: ["disabled"],
      template:
        '<div class="control-stub"><slot :control="{ disabled: disabled || undefined }" /></div>',
    };
    const popoverToggle = vi.fn();
    const DisabledPopoverStub = defineComponent({
      name: "DisabledPopoverStub",
      setup(_, { slots }) {
        return () =>
          h("div", [
            slots.default?.({ toggle: popoverToggle, isOpen: false }),
            h("div", slots.content?.({ toggle: popoverToggle })),
          ]);
      },
    });

    function mountDisabled() {
      popoverToggle.mockClear();
      return mount(TaggableSelector, {
        props: { options: objectOptions, modelValue: [], disabled: true },
        global: {
          ...globalOptions,
          stubs: {
            ...globalOptions.stubs,
            "orio-control-element": ControlWithDisabled,
            "orio-popover": DisabledPopoverStub,
          },
        },
      });
    }

    it("click, Enter and ArrowDown on the combobox do not open it", async () => {
      const wrapper = mountDisabled();
      const trigger = wrapper.get(".taggable-trigger");
      await trigger.trigger("click");
      await trigger.trigger("keydown", { key: "Enter" });
      await trigger.trigger("keydown", { key: "ArrowDown" });
      expect(popoverToggle).not.toHaveBeenCalled();
    });

    it("disables the search input", () => {
      const wrapper = mountDisabled();
      expect(
        wrapper.get(".taggable-search").attributes("disabled"),
      ).toBeDefined();
    });
  });

  describe("Home/End in the search input", () => {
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

    const highlighted = (wrapper: ReturnType<typeof mount>) =>
      wrapper.find("li.highlighted").text();

    function mountOpen(search = "") {
      return mount(TaggableSelector, {
        props: { options: objectOptions, optionName: "name", search },
        global: globalOptions,
        attachTo: document.body,
      });
    }

    it("list open, empty search: highlight the first/last option", async () => {
      const wrapper = mountOpen();
      const input = wrapper.get(".taggable-search").element;
      expect(press(input, "End").defaultPrevented).toBe(true);
      await flushPromises();
      expect(highlighted(wrapper)).toBe("Nuxt");
      expect(press(input, "Home").defaultPrevented).toBe(true);
      await flushPromises();
      expect(highlighted(wrapper)).toBe("Vue");
      wrapper.unmount();
    });

    it("list open, with text: move only the caret (no page or list scroll)", async () => {
      const wrapper = mountOpen("u");
      const input = wrapper.get(".taggable-search").element as HTMLInputElement;
      input.setSelectionRange(1, 1);
      await flushPromises();
      const before = wrapper.find("li.highlighted").exists()
        ? highlighted(wrapper)
        : null;
      const home = press(input, "Home");
      expect(home.defaultPrevented).toBe(true);
      expect([input.selectionStart, input.selectionEnd]).toEqual([0, 0]);
      const end = press(input, "End");
      expect(end.defaultPrevented).toBe(true);
      expect([input.selectionStart, input.selectionEnd]).toEqual([1, 1]);
      await flushPromises();
      expect(
        wrapper.find("li.highlighted").exists() ? highlighted(wrapper) : null,
      ).toBe(before);
      wrapper.unmount();
    });

    it("list closed: caret only, the list stays closed", async () => {
      for (const search of ["", "re"]) {
        const wrapper = mount(TaggableSelector, {
          props: { options: objectOptions, optionName: "name", search },
          global: {
            ...globalOptions,
            stubs: { ...globalOptions.stubs, "orio-popover": Popover },
          },
          attachTo: document.body,
        });
        const input = wrapper.get(".taggable-search")
          .element as HTMLInputElement;
        input.setSelectionRange(1, 1);
        expect(press(input, "Home").defaultPrevented).toBe(true);
        expect([input.selectionStart, input.selectionEnd]).toEqual([0, 0]);
        expect(press(input, "End").defaultPrevented).toBe(true);
        expect(input.selectionStart).toBe(search.length);
        await flushPromises();
        expect(document.querySelector(".selector-content")).toBeNull();
        wrapper.unmount();
      }
    });

    it("leaves Shift and other modified Home/End to the browser", () => {
      const wrapper = mountOpen("u");
      const input = wrapper.get(".taggable-search").element;
      for (const init of [
        { shiftKey: true },
        { metaKey: true },
        { ctrlKey: true },
        { altKey: true },
      ]) {
        expect(press(input, "Home", init).defaultPrevented).toBe(false);
        expect(press(input, "End", init).defaultPrevented).toBe(false);
      }
      wrapper.unmount();
    });
  });

  describe("Tab from the search input into the create addon", () => {
    function mountReal(props: Record<string, unknown> = {}) {
      return mount(TaggableSelector, {
        props: { options: objectOptions, optionName: "name", ...props },
        global: {
          ...globalOptions,
          stubs: { ...globalOptions.stubs, "orio-popover": Popover },
        },
        attachTo: document.body,
      });
    }

    function pressTab(target: Element, init: KeyboardEventInit = {}) {
      const event = new KeyboardEvent("keydown", {
        key: "Tab",
        bubbles: true,
        cancelable: true,
        ...init,
      });
      target.dispatchEvent(event);
      return event;
    }

    const createButton = () =>
      document.querySelector<HTMLButtonElement>(".create-option button");

    async function typeAndOpen(wrapper: ReturnType<typeof mountReal>) {
      const input = wrapper.get(".taggable-search");
      (input.element as HTMLInputElement).focus();
      await input.setValue("Zzz");
      await flushPromises();
      return input.element as HTMLInputElement;
    }

    it("moves focus into the open addon's Create button", async () => {
      const wrapper = mountReal();
      const input = await typeAndOpen(wrapper);
      expect(createButton()).not.toBeNull();
      const event = pressTab(input);
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(createButton());
      wrapper.unmount();
    });

    it("leaves Tab native while the list is closed", async () => {
      const wrapper = mountReal({ search: "Zzz" });
      const input = wrapper.get(".taggable-search").element;
      expect(createButton()).toBeNull();
      expect(pressTab(input).defaultPrevented).toBe(false);
      wrapper.unmount();
    });

    it("leaves Tab native when the addon has nothing focusable", async () => {
      const wrapper = mountReal({ allowCreate: false });
      const input = await typeAndOpen(wrapper);
      expect(
        document.querySelector('[role="listbox"], .empty-state-stub'),
      ).not.toBeNull();
      expect(pressTab(input).defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(input);
      wrapper.unmount();
    });

    it("Create by keyboard returns focus to the search input, list open", async () => {
      const wrapper = mountReal();
      const input = await typeAndOpen(wrapper);
      pressTab(input);
      const button = createButton()!;
      expect(document.activeElement).toBe(button);
      // Enter/Space on a button fire click; the create clears the search,
      // so the focused Create button unmounts
      button.click();
      await flushPromises();
      expect(wrapper.emitted("create")).toEqual([["Zzz"]]);
      expect(createButton()).toBeNull();
      expect(document.activeElement).toBe(input);
      expect(document.querySelector(".selector-content")).not.toBeNull();

      // Escape still closes from there
      input.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          cancelable: true,
        }),
      );
      await flushPromises();
      expect(document.querySelector(".selector-content")).toBeNull();
      wrapper.unmount();
    });

    it("closes when focus leaves the widget (no Create button)", async () => {
      const outside = document.createElement("button");
      document.body.append(outside);
      const wrapper = mountReal({ allowCreate: false });
      await typeAndOpen(wrapper);
      expect(document.querySelector(".selector-content")).not.toBeNull();
      outside.focus();
      await flushPromises();
      expect(document.querySelector(".selector-content")).toBeNull();
      wrapper.unmount();
      outside.remove();
    });

    it("Shift+Tab from the Create button returns to the search input", async () => {
      const wrapper = mountReal();
      const input = await typeAndOpen(wrapper);
      pressTab(input);
      const event = pressTab(createButton()!, { shiftKey: true });
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(input);
      wrapper.unmount();
    });
  });
});
