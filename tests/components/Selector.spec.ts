import { describe, it, expect, vi, beforeAll } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import Selector from "../../src/runtime/components/Selector.vue";
import ControlElement from "../../src/runtime/components/ControlElement.vue";
import ListItem from "../../src/runtime/components/ListItem.vue";
import Popover from "../../src/runtime/components/Popover.vue";
import { i18n } from "../../src/runtime/i18n";

const ControlStub = {
  template: '<div class="control-stub"><slot /></div>',
};

const PopoverStub = defineComponent({
  name: "PopoverStub",
  setup(_, { slots }) {
    const toggle = vi.fn();
    return () =>
      h("div", { class: "popover-stub" }, [
        slots.default?.({ toggle }),
        h("div", { class: "popover-content" }, slots.content?.({ toggle })),
      ]);
  },
});

const EmptyStateStub = {
  template: '<div class="empty-state-stub">empty</div>',
};

describe("Selector", () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  const stringOptions = ["Option 1", "Option 2"];
  const objectOptions = [
    { id: 1, name: "First" },
    { id: 2, name: "Second" },
  ];

  it("T5: passes presentation (default auto) to the popover, not the control", () => {
    const mountWith = (props: Record<string, unknown> = {}) =>
      mount(Selector, {
        props: { options: stringOptions, modelValue: null, ...props },
        global: {
          plugins: [i18n],
          stubs: {
            "orio-control-element": ControlStub,
            "orio-popover": PopoverStub,
            "orio-icon": true,
          },
        },
      });
    const fallback = mountWith();
    expect(fallback.findComponent(PopoverStub).attributes("presentation")).toBe(
      "auto",
    );
    expect(fallback.find(".selector-trigger").attributes("presentation")).toBe(
      undefined,
    );
    const anchored = mountWith({ presentation: "anchored" });
    expect(anchored.findComponent(PopoverStub).attributes("presentation")).toBe(
      "anchored",
    );
  });

  it("shows default placeholder when no option selected", () => {
    const wrapper = mount(Selector, {
      props: {
        options: stringOptions,
        modelValue: null,
      },
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlStub,
          "orio-popover": PopoverStub,
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
    });

    expect(wrapper.find(".trigger-content").text()).toContain(
      "Select an option",
    );
  });

  it("emits update when selecting a string option", async () => {
    const wrapper = mount(Selector, {
      props: {
        options: stringOptions,
        modelValue: null,
      },
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlStub,
          "orio-popover": PopoverStub,
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
    });

    await wrapper.findAll(".list-item")[0].trigger("click");

    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["Option 1"]);
  });

  it("renders object option labels using optionName", () => {
    const wrapper = mount(Selector, {
      props: {
        options: objectOptions,
        modelValue: null,
        optionName: "name",
      },
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlStub,
          "orio-popover": PopoverStub,
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
    });

    expect(wrapper.findAll(".list-item")[0].text()).toBe("First");
  });

  it("shows empty state when options are empty", () => {
    const wrapper = mount(Selector, {
      props: {
        options: [],
        modelValue: null,
      },
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlStub,
          "orio-popover": PopoverStub,
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
    });

    expect(wrapper.find(".empty-state-stub").exists()).toBe(true);
  });

  it("updates selected count in multiple mode", async () => {
    const wrapper = mount(Selector, {
      props: {
        options: stringOptions,
        modelValue: [],
        multiple: true,
      },
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlStub,
          "orio-popover": PopoverStub,
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
    });

    await wrapper.findAll(".list-item")[0].trigger("click");
    await nextTick();

    expect(wrapper.find(".trigger-content").text()).toContain("1 selected");
  });

  it("does not throw in multiple mode when model is null", () => {
    const wrapper = mount(Selector, {
      props: {
        options: stringOptions,
        modelValue: null,
        multiple: true,
      },
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlStub,
          "orio-popover": PopoverStub,
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
    });

    const listItems = wrapper.findAll(".list-item");
    expect(listItems).toHaveLength(2);
    listItems.forEach((listItem) => {
      expect(listItem.attributes("aria-selected")).toBe("false");
    });
  });

  function createPopoverStub(toggleSpy: ReturnType<typeof vi.fn>) {
    return defineComponent({
      name: "PopoverSpyStub",
      setup(_, { slots }) {
        return () =>
          h("div", { class: "popover-stub" }, [
            slots.default?.({ toggle: toggleSpy, isOpen: false }),
            h(
              "div",
              { class: "popover-content" },
              slots.content?.({ toggle: toggleSpy }),
            ),
          ]);
      },
    });
  }

  it("exposes selectHighlighted on the trigger slot to select the highlighted option", async () => {
    let didSelect: boolean | undefined;
    const wrapper = mount(Selector, {
      props: { options: stringOptions, modelValue: null },
      slots: {
        trigger: (slotProps) => {
          const { selectHighlighted, triggerKeydown } = slotProps as {
            selectHighlighted: () => boolean;
            triggerKeydown: (event: KeyboardEvent) => void;
          };
          return h("button", {
            class: "custom-trigger",
            onKeydown: triggerKeydown,
            onClick: () => {
              didSelect = selectHighlighted();
            },
          });
        },
      },
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlStub,
          "orio-popover": PopoverStub,
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
    });

    const customTrigger = wrapper.find(".custom-trigger");

    // No highlight yet: selection must be refused
    await customTrigger.trigger("click");
    expect(didSelect).toBe(false);
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();

    // ArrowDown opens the list and highlights the first option
    await customTrigger.trigger("keydown", { key: "ArrowDown" });
    await customTrigger.trigger("click");
    expect(didSelect).toBe(true);
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["Option 1"]);
  });

  it("leaves typing keys to editable elements slotted into the trigger", () => {
    const toggleSpy = vi.fn();
    const wrapper = mount(Selector, {
      props: { options: stringOptions, modelValue: [], multiple: true },
      slots: { "trigger-label": '<input class="inner-input" />' },
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlStub,
          "orio-popover": createPopoverStub(toggleSpy),
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
      attachTo: document.body,
    });

    const inputElement = wrapper.find(".inner-input").element;
    // Home/End follow the text-field rule (TaggableSelector.spec)
    [" ", "ArrowLeft", "ArrowRight", "Enter"].forEach((key) => {
      const event = new KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
      });
      inputElement.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    });
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();

    wrapper.unmount();
  });

  it("leaves typing keys to descendants of a contenteditable trigger element", () => {
    const toggleSpy = vi.fn();
    const wrapper = mount(Selector, {
      props: { options: stringOptions, modelValue: [], multiple: true },
      slots: {
        "trigger-label":
          '<div class="inner-editable" contenteditable="true"><span class="editable-child">text</span></div>',
      },
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlStub,
          "orio-popover": createPopoverStub(toggleSpy),
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
      attachTo: document.body,
    });

    const childElement = wrapper.find(".editable-child").element;
    ["Home", "End", " ", "Enter"].forEach((key) => {
      const event = new KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
      });
      childElement.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    });

    childElement.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowDown",
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(toggleSpy).toHaveBeenCalledWith(true);

    wrapper.unmount();
  });

  it("still opens the list on ArrowDown from a slotted input", () => {
    const toggleSpy = vi.fn();
    const wrapper = mount(Selector, {
      props: { options: stringOptions, modelValue: [], multiple: true },
      slots: { "trigger-label": '<input class="inner-input" />' },
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlStub,
          "orio-popover": createPopoverStub(toggleSpy),
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
      attachTo: document.body,
    });

    const inputElement = wrapper.find(".inner-input").element;
    inputElement.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowDown",
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(toggleSpy).toHaveBeenCalledWith(true);

    wrapper.unmount();
  });
  it("forwards fallthrough attrs to the default trigger button", () => {
    const wrapper = mount(Selector, {
      props: { options: stringOptions, modelValue: null },
      attrs: {
        "data-testid": "country-selector",
        title: "Pick a country",
        "aria-describedby": "country-hint",
      },
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlStub,
          "orio-popover": PopoverStub,
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
    });

    const trigger = wrapper.find("button.selector-trigger");
    expect(trigger.attributes("data-testid")).toBe("country-selector");
    expect(trigger.attributes("title")).toBe("Pick a country");
    expect(trigger.attributes("aria-describedby")).toBe("country-hint");
  });

  describe("listboxId", () => {
    const stubs = {
      "orio-control-element": ControlStub,
      "orio-popover": PopoverStub,
      "orio-empty-state": EmptyStateStub,
      "orio-icon": true,
      "orio-list-item": ListItem,
      "orio-check-box": true,
    };

    function mountWithTrigger(received: string[]) {
      return mount(Selector, {
        props: { options: stringOptions, modelValue: null },
        slots: {
          trigger: (slotProps: { listboxId: string }) => {
            received.push(slotProps.listboxId);
            return h("button", { "aria-controls": slotProps.listboxId });
          },
        },
        global: { plugins: [i18n], stubs },
      });
    }

    it("sets the listbox id to the trigger slot prop", () => {
      const received: string[] = [];
      const wrapper = mountWithTrigger(received);
      const id = received[0]!;
      expect(id).toBeTruthy();
      expect(wrapper.get("ul[role=listbox]").attributes("id")).toBe(id);
      expect(wrapper.get("button").attributes("aria-controls")).toBe(id);
    });

    it("gives two selectors on one page different ids", () => {
      const wrapper = mount(
        defineComponent({
          render: () =>
            h("div", [
              h(Selector, { options: stringOptions, modelValue: null }),
              h(Selector, { options: stringOptions, modelValue: null }),
            ]),
        }),
        { global: { plugins: [i18n], stubs } },
      );
      const [first, second] = wrapper
        .findAll("ul[role=listbox]")
        .map((list) => list.attributes("id"));
      expect(first).toBeTruthy();
      expect(first).not.toBe(second);
    });
  });

  describe("options-addon keyboard", () => {
    const toggleSpy = vi.fn();
    const focusTriggerSpy = vi.fn();
    const OpenPopoverStub = defineComponent({
      name: "OpenPopoverStub",
      setup(_, { slots, expose }) {
        expose({ focusTrigger: focusTriggerSpy });
        return () =>
          h("div", [
            slots.default?.({ toggle: toggleSpy, isOpen: true }),
            h("div", slots.content?.({ toggle: toggleSpy })),
          ]);
      },
    });
    const stubs = {
      "orio-control-element": ControlStub,
      "orio-popover": OpenPopoverStub,
      "orio-empty-state": EmptyStateStub,
      "orio-icon": true,
      "orio-list-item": ListItem,
      "orio-check-box": true,
    };

    function mountOpen(addon?: () => ReturnType<typeof h>, slots = {}) {
      toggleSpy.mockClear();
      focusTriggerSpy.mockClear();
      return mount(Selector, {
        props: { options: stringOptions, modelValue: null },
        slots: { ...(addon ? { "options-addon": addon } : {}), ...slots },
        attachTo: document.body,
        global: { plugins: [i18n], stubs },
      });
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

    const searchAddon = () =>
      h("div", [
        h("input", { class: "first", "aria-label": "Search" }),
        h("button", { class: "last", type: "button" }, "Go"),
      ]);

    it("Tab from the open trigger focuses the first addon control", () => {
      const wrapper = mountOpen(searchAddon);
      const event = press(wrapper.get(".selector-trigger").element, "Tab");
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(wrapper.get("input.first").element);
      wrapper.unmount();
    });

    it("Tab is untouched with no addon or no focusable addon content", () => {
      for (const addon of [undefined, () => h("p", "just text")]) {
        const wrapper = mountOpen(addon);
        const event = press(wrapper.get(".selector-trigger").element, "Tab");
        expect(event.defaultPrevented).toBe(false);
        wrapper.unmount();
      }
    });

    it("Tab from a custom trigger using triggerKeydown enters the addon", () => {
      const wrapper = mountOpen(searchAddon, {
        trigger: (slotProps: { triggerKeydown: (e: KeyboardEvent) => void }) =>
          h("button", { class: "custom", onKeydown: slotProps.triggerKeydown }),
      });
      press(wrapper.get("button.custom").element, "Tab");
      expect(document.activeElement).toBe(wrapper.get("input.first").element);
      wrapper.unmount();
    });

    it("Tab inside a custom trigger stays native until its last focusable", () => {
      const wrapper = mountOpen(searchAddon, {
        trigger: (slotProps: { triggerKeydown: (e: KeyboardEvent) => void }) =>
          h("div", { class: "custom", onKeydown: slotProps.triggerKeydown }, [
            h("input", { class: "inner-first", "aria-label": "First" }),
            h("button", { class: "inner-middle", type: "button" }, "Mid"),
            h("input", { class: "inner-last", "aria-label": "Last" }),
          ]),
      });
      for (const name of ["inner-first", "inner-middle"]) {
        const inner = wrapper.get(`.${name}`).element as HTMLElement;
        inner.focus();
        expect(press(inner, "Tab").defaultPrevented).toBe(false);
        expect(document.activeElement).toBe(inner);
      }
      const last = wrapper.get("input.inner-last").element as HTMLElement;
      last.focus();
      expect(press(last, "Tab").defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(wrapper.get("input.first").element);
      wrapper.unmount();
    });

    it("Shift+Tab from the first addon control returns to the trigger", () => {
      const wrapper = mountOpen(searchAddon);
      const event = press(wrapper.get("input.first").element, "Tab", {
        shiftKey: true,
      });
      expect(event.defaultPrevented).toBe(true);
      expect(focusTriggerSpy).toHaveBeenCalledTimes(1);
      wrapper.unmount();
    });

    it("Tab from the last addon control closes without trapping", () => {
      const wrapper = mountOpen(searchAddon);
      const event = press(wrapper.get("button.last").element, "Tab");
      expect(event.defaultPrevented).toBe(false);
      expect(toggleSpy).toHaveBeenCalledWith(false);
      // the trigger's last control, so native Tab leaves the whole widget
      expect(focusTriggerSpy).toHaveBeenCalledExactlyOnceWith("last");
      wrapper.unmount();
    });

    it("ArrowDown/ArrowUp in the addon move the highlight, Enter selects", async () => {
      const wrapper = mountOpen(searchAddon);
      const input = wrapper.get("input.first").element;
      press(input, "ArrowDown");
      press(input, "ArrowDown");
      press(input, "ArrowUp");
      await nextTick();
      expect(wrapper.findAll("li")[0]!.classes()).toContain("highlighted");
      press(input, "Enter");
      expect(wrapper.emitted("update:modelValue")![0]).toEqual(["Option 1"]);
      wrapper.unmount();
    });

    it("letters and Space typed in the addon do not select or navigate", async () => {
      const wrapper = mountOpen(searchAddon);
      const input = wrapper.get("input.first").element as HTMLInputElement;
      press(input, "ArrowDown");
      await nextTick();
      // with text, Home/End belong to the caret (an empty field moves the highlight)
      input.value = "a";
      for (const key of ["a", " ", "Home", "End"]) press(input, key);
      await nextTick();
      expect(wrapper.emitted("update:modelValue")).toBeUndefined();
      expect(wrapper.findAll("li")[0]!.classes()).toContain("highlighted");
      wrapper.unmount();
    });

    it("Tab from an open multi-select skips the options and enters the addon", () => {
      const wrapper = mount(Selector, {
        props: { options: stringOptions, modelValue: [], multiple: true },
        slots: { "options-addon": searchAddon },
        attachTo: document.body,
        global: { plugins: [i18n], stubs },
      });
      const event = press(wrapper.get(".selector-trigger").element, "Tab");
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(wrapper.get("input.first").element);
      wrapper.unmount();
    });

    it("Tab on an open multi-select without addon controls is left alone", () => {
      const wrapper = mount(Selector, {
        props: { options: stringOptions, modelValue: [], multiple: true },
        attachTo: document.body,
        global: { plugins: [i18n], stubs },
      });
      const event = press(wrapper.get(".selector-trigger").element, "Tab");
      expect(event.defaultPrevented).toBe(false);
      wrapper.unmount();
    });

    it("Enter in the addon that closes a single select refocuses the trigger", async () => {
      const wrapper = mountOpen(searchAddon);
      const input = wrapper.get("input.first").element;
      press(input, "ArrowDown");
      await nextTick();
      press(input, "Enter");
      expect(toggleSpy).toHaveBeenCalledWith(false);
      expect(focusTriggerSpy).toHaveBeenCalledTimes(1);
      wrapper.unmount();
    });

    it("Enter in the addon of a multi-select keeps focus where it is", async () => {
      const wrapper = mount(Selector, {
        props: { options: stringOptions, modelValue: [], multiple: true },
        slots: { "options-addon": searchAddon },
        attachTo: document.body,
        global: { plugins: [i18n], stubs },
      });
      focusTriggerSpy.mockClear();
      const input = wrapper.get("input.first").element;
      press(input, "ArrowDown");
      await nextTick();
      press(input, "Enter");
      expect(focusTriggerSpy).not.toHaveBeenCalled();
      wrapper.unmount();
    });

    it("gives the listbox an accessible name", () => {
      const named = mount(Selector, {
        props: { options: stringOptions, modelValue: null, label: "Country" },
        global: { plugins: [i18n], stubs },
      });
      expect(named.get("ul[role=listbox]").attributes("aria-label")).toBe(
        "Country",
      );
      const placeholder = mount(Selector, {
        props: { options: stringOptions, modelValue: null },
        global: { plugins: [i18n], stubs },
      });
      expect(placeholder.get("ul[role=listbox]").attributes("aria-label")).toBe(
        "Select an option",
      );
    });

    describe("a focused addon control that unmounts", () => {
      function mountVanishing() {
        const shown = ref(true);
        const wrapper = mountOpen(() =>
          shown.value
            ? h(
                "button",
                {
                  class: "vanish",
                  type: "button",
                  onClick: (event: MouseEvent) => {
                    shown.value = false;
                    // a real click runs microtasks (Vue's flush) between
                    // listeners, so focus is already gone when it bubbles
                    (event.currentTarget as HTMLElement).blur();
                  },
                },
                "Create",
              )
            : h("span", "created"),
        );
        return wrapper;
      }

      it("hands focus back to the trigger", async () => {
        const wrapper = mountVanishing();
        const button = wrapper.get("button.vanish").element as HTMLElement;
        button.focus();
        button.click();
        await nextTick();
        await nextTick();
        expect(wrapper.find("button.vanish").exists()).toBe(false);
        expect(focusTriggerSpy).toHaveBeenCalledTimes(1);
        expect(toggleSpy).not.toHaveBeenCalledWith(false);
        wrapper.unmount();
      });

      it("leaves focus alone when the clicked control stays", async () => {
        const wrapper = mountOpen(searchAddon);
        const button = wrapper.get("button.last").element as HTMLElement;
        button.focus();
        button.click();
        await nextTick();
        await nextTick();
        expect(document.activeElement).toBe(button);
        expect(focusTriggerSpy).not.toHaveBeenCalled();
        wrapper.unmount();
      });

      it("leaves focus alone when focus was not in the content", async () => {
        const wrapper = mountVanishing();
        (document.activeElement as HTMLElement | null)?.blur();
        wrapper
          .get("button.vanish")
          .element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        await nextTick();
        await nextTick();
        expect(focusTriggerSpy).not.toHaveBeenCalled();
        wrapper.unmount();
      });
    });

    it("Enter on an addon button is left to the button", () => {
      const wrapper = mountOpen(searchAddon);
      const event = press(wrapper.get("button.last").element, "Enter");
      expect(event.defaultPrevented).toBe(false);
      expect(wrapper.emitted("update:modelValue")).toBeUndefined();
      wrapper.unmount();
    });
  });

  describe("options-header and option ids", () => {
    const toggleSpy = vi.fn();
    const focusTriggerSpy = vi.fn();
    // renders the content only while open, like the real Popover
    const StatefulPopoverStub = defineComponent({
      name: "StatefulPopoverStub",
      setup(_, { slots, expose }) {
        const isOpen = ref(false);
        const toggle = (force: boolean | null = null) => {
          toggleSpy(force);
          isOpen.value = force ?? !isOpen.value;
        };
        expose({ focusTrigger: focusTriggerSpy, toggle });
        return () =>
          h("div", [
            slots.default?.({ toggle, isOpen: isOpen.value }),
            isOpen.value ? h("div", slots.content?.({ toggle })) : null,
          ]);
      },
    });
    const stubs = {
      "orio-control-element": ControlStub,
      "orio-popover": StatefulPopoverStub,
      "orio-empty-state": EmptyStateStub,
      "orio-icon": true,
      "orio-list-item": ListItem,
      "orio-check-box": true,
    };
    const threeOptions = ["Alpha", "Beta", "Gamma"];

    interface HeaderProps {
      listboxId: string;
      activeOptionId: string | undefined;
      highlightedIndex: number;
    }
    let headerProps: HeaderProps | undefined;
    const searchHeader = (slotProps: HeaderProps) => {
      headerProps = slotProps;
      return h("input", { class: "search", "aria-label": "Search" });
    };

    function mountSelector(
      props: Record<string, unknown> = {},
      slots: Record<string, unknown> = { "options-header": searchHeader },
    ) {
      toggleSpy.mockClear();
      focusTriggerSpy.mockClear();
      headerProps = undefined;
      return mount(Selector, {
        props: { options: threeOptions, modelValue: null, ...props },
        slots,
        attachTo: document.body,
        global: { plugins: [i18n], stubs },
      });
    }

    async function openList(wrapper: ReturnType<typeof mountSelector>) {
      (wrapper.vm as unknown as { open: () => void }).open();
      await nextTick();
      await nextTick();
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

    it("open() opens the list and highlights the selected option", async () => {
      const wrapper = mountSelector({ modelValue: "Beta" });
      expect(wrapper.find("ul").exists()).toBe(false);
      await openList(wrapper);
      expect(toggleSpy).toHaveBeenCalledWith(true);
      expect(wrapper.findAll("li")[1]!.classes()).toContain("highlighted");
      wrapper.unmount();
    });

    it("gives every option a listbox-scoped id and reports the active one", async () => {
      const wrapper = mountSelector();
      await openList(wrapper);
      const listboxId = wrapper.get("ul").attributes("id")!;
      const ids = wrapper.findAll("li").map((item) => item.attributes("id"));
      expect(ids).toEqual(
        [0, 1, 2].map((index) => `${listboxId}-option-${index}`),
      );
      expect(headerProps!.listboxId).toBe(listboxId);
      expect(headerProps!.highlightedIndex).toBe(0);
      expect(headerProps!.activeOptionId).toBe(ids[0]);

      press(wrapper.get("input.search").element, "ArrowDown");
      await nextTick();
      expect(headerProps!.activeOptionId).toBe(ids[1]);
      wrapper.unmount();
    });

    it("option ids differ between two selectors on one page", () => {
      const wrapper = mount(
        defineComponent({
          render: () =>
            h("div", [
              h(Selector, { options: threeOptions, modelValue: null }),
              h(Selector, { options: threeOptions, modelValue: null }),
            ]),
        }),
        {
          global: {
            plugins: [i18n],
            stubs: { ...stubs, "orio-popover": PopoverStub },
          },
        },
      );
      const ids = wrapper.findAll("li").map((item) => item.attributes("id"));
      expect(ids).toHaveLength(6);
      expect(new Set(ids).size).toBe(6);
    });

    it("renders the header before the list", async () => {
      const wrapper = mountSelector();
      await openList(wrapper);
      const content = wrapper.get(".selector-content").element;
      expect(content.firstElementChild!.classList).toContain(
        "selector-options-header",
      );
      expect(content.firstElementChild!.nextElementSibling!.tagName).toBe("UL");
      wrapper.unmount();
    });

    it("re-seeds the highlight when options shrink below it while open", async () => {
      const wrapper = mountSelector();
      await openList(wrapper);
      const input = wrapper.get("input.search").element;
      press(input, "End");
      press(input, "ArrowDown");
      press(input, "ArrowDown");
      await nextTick();
      expect(headerProps!.highlightedIndex).toBe(2);

      await wrapper.setProps({ options: ["Gamma"] });
      expect(headerProps!.highlightedIndex).toBe(0);
      expect(wrapper.get("li").classes()).toContain("highlighted");

      // the selected option stays highlighted when it survives the filter
      await wrapper.setProps({ modelValue: "Gamma" });
      await wrapper.setProps({ options: ["Alpha", "Gamma"] });
      expect(headerProps!.highlightedIndex).toBe(1);

      await wrapper.setProps({ options: [] });
      expect(headerProps!.highlightedIndex).toBe(-1);
      expect(headerProps!.activeOptionId).toBeUndefined();
      press(input, "Enter");
      expect(wrapper.emitted("update:modelValue")).toBeUndefined();
      wrapper.unmount();
    });

    it("keeps the highlight when a new array carries the same options", async () => {
      const wrapper = mountSelector({ multiple: true, modelValue: ["Alpha"] });
      await openList(wrapper);
      const input = wrapper.get("input.search").element;
      press(input, "ArrowDown");
      press(input, "ArrowDown");
      await nextTick();
      expect(headerProps!.highlightedIndex).toBe(2);

      // a parent that rebuilds its options array on every render
      await wrapper.setProps({ options: [...threeOptions] });
      expect(headerProps!.highlightedIndex).toBe(2);

      await wrapper.setProps({ options: ["Alpha", "Gamma"] });
      expect(headerProps!.highlightedIndex).toBe(0);
      wrapper.unmount();
    });

    it("a single-select click from the header refocuses the trigger", async () => {
      const wrapper = mountSelector();
      await openList(wrapper);
      (wrapper.get("input.search").element as HTMLInputElement).focus();
      await wrapper.findAll("li")[1]!.trigger("click");
      expect(wrapper.emitted("update:modelValue")!.at(-1)).toEqual(["Beta"]);
      expect(focusTriggerSpy).toHaveBeenCalledTimes(1);
      wrapper.unmount();
    });

    it("a click with focus outside the content leaves focus alone", async () => {
      const wrapper = mountSelector();
      await openList(wrapper);
      (wrapper.get(".selector-trigger").element as HTMLElement).focus();
      await wrapper.findAll("li")[1]!.trigger("click");
      expect(focusTriggerSpy).not.toHaveBeenCalled();

      const multi = mountSelector({ multiple: true, modelValue: [] });
      await openList(multi);
      (multi.get("input.search").element as HTMLInputElement).focus();
      await multi.findAll("li")[1]!.trigger("click");
      expect(focusTriggerSpy).not.toHaveBeenCalled();
      multi.unmount();
      wrapper.unmount();
    });

    it("ignores option changes while closed and re-seeds on the next open", async () => {
      const wrapper = mountSelector();
      await openList(wrapper);
      press(wrapper.get("input.search").element, "ArrowDown");
      await wrapper.get(".selector-trigger").trigger("click");
      expect(wrapper.find("ul").exists()).toBe(false);

      // the watcher skips a closed list; this must not throw
      await wrapper.setProps({ options: ["Gamma"] });

      await openList(wrapper);
      expect(headerProps!.highlightedIndex).toBe(0);
      expect(wrapper.get("li").classes()).toContain("highlighted");
      wrapper.unmount();
    });

    it("locks the content min-height while open only with a header", async () => {
      const heightSpy = vi
        .spyOn(HTMLElement.prototype, "offsetHeight", "get")
        .mockReturnValue(120);
      const withHeader = mountSelector();
      await openList(withHeader);
      const style = withHeader.get(".selector-content").attributes("style");
      // a variable: the stylesheet caps it by the popover's room (E11)
      expect(style).toContain("--selector-height-lock: 120px");
      withHeader.get(".selector-trigger").trigger("click");
      await nextTick();
      await openList(withHeader);
      expect(withHeader.get(".selector-content").attributes("style")).toContain(
        "--selector-height-lock: 120px",
      );
      withHeader.unmount();

      const plain = mountSelector({}, {});
      await openList(plain);
      expect(plain.find(".selector-options-header").exists()).toBe(false);
      expect(
        plain.get(".selector-content").attributes("style") ?? "",
      ).not.toContain("--selector-height-lock");
      plain.unmount();
      heightSpy.mockRestore();
    });

    it("Tab order runs header, then addon, then leaves", async () => {
      const wrapper = mountSelector(
        {},
        {
          "options-header": searchHeader,
          "options-addon": () =>
            h("button", { class: "addon", type: "button" }, "Add"),
        },
      );
      await openList(wrapper);
      const trigger = wrapper.get(".selector-trigger").element;
      const search = wrapper.get("input.search").element;
      const addon = wrapper.get("button.addon").element;

      const fromTrigger = press(trigger, "Tab");
      expect(fromTrigger.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(search);

      // header -> addon is the browser's own Tab move
      const fromSearch = press(search, "Tab");
      expect(fromSearch.defaultPrevented).toBe(false);
      expect(toggleSpy).not.toHaveBeenCalledWith(false);

      const fromAddon = press(addon, "Tab");
      expect(fromAddon.defaultPrevented).toBe(false);
      expect(toggleSpy).toHaveBeenCalledWith(false);
      expect(focusTriggerSpy).toHaveBeenCalledTimes(1);
      wrapper.unmount();
    });

    it("Shift+Tab from the first header control returns to the trigger", async () => {
      const wrapper = mountSelector(
        {},
        {
          "options-header": searchHeader,
          "options-addon": () =>
            h("button", { class: "addon", type: "button" }, "Add"),
        },
      );
      await openList(wrapper);
      const event = press(wrapper.get("input.search").element, "Tab", {
        shiftKey: true,
      });
      expect(event.defaultPrevented).toBe(true);
      expect(focusTriggerSpy).toHaveBeenCalledTimes(1);
      wrapper.unmount();
    });

    describe("Home/End in a header text field", () => {
      it("with an empty field move the highlight to the first/last option", async () => {
        const wrapper = mountSelector({ modelValue: "Beta" });
        await openList(wrapper);
        const input = wrapper.get("input.search").element;
        const scrollSpy = vi.mocked(Element.prototype.scrollIntoView);
        scrollSpy.mockClear();

        const end = press(input, "End");
        await nextTick();
        expect(end.defaultPrevented).toBe(true);
        expect(headerProps!.highlightedIndex).toBe(2);
        expect(scrollSpy).toHaveBeenLastCalledWith({ block: "nearest" });

        const home = press(input, "Home");
        await nextTick();
        expect(home.defaultPrevented).toBe(true);
        expect(headerProps!.highlightedIndex).toBe(0);
        wrapper.unmount();
      });

      it("with an empty field and no options do nothing", async () => {
        const wrapper = mountSelector({ options: [] });
        await openList(wrapper);
        const input = wrapper.get("input.search").element;
        expect(() => {
          press(input, "Home");
          press(input, "End");
        }).not.toThrow();
        expect(headerProps!.highlightedIndex).toBe(-1);
        expect(wrapper.emitted("update:modelValue")).toBeUndefined();
        wrapper.unmount();
      });

      it("with text move only the caret, never the highlight or the list", async () => {
        const wrapper = mountSelector({ modelValue: "Beta" });
        await openList(wrapper);
        const input = wrapper.get("input.search").element as HTMLInputElement;
        input.value = "Alph";
        input.setSelectionRange(2, 2);
        const scrollSpy = vi.mocked(Element.prototype.scrollIntoView);
        scrollSpy.mockClear();

        // macOS maps Home/End to "scroll the nearest scroller", which is
        // the list: the default must be stopped and the caret moved by hand
        const end = press(input, "End");
        expect(end.defaultPrevented).toBe(true);
        expect([input.selectionStart, input.selectionEnd]).toEqual([4, 4]);

        const home = press(input, "Home");
        expect(home.defaultPrevented).toBe(true);
        expect([input.selectionStart, input.selectionEnd]).toEqual([0, 0]);

        // caret already at the start: still no list scroll
        const again = press(input, "Home");
        expect(again.defaultPrevented).toBe(true);
        expect([input.selectionStart, input.selectionEnd]).toEqual([0, 0]);

        await nextTick();
        expect(headerProps!.highlightedIndex).toBe(1);
        expect(scrollSpy).not.toHaveBeenCalled();
        wrapper.unmount();
      });

      it("leaves Shift and other modified Home/End to the browser", async () => {
        const wrapper = mountSelector({ modelValue: "Beta" });
        await openList(wrapper);
        const input = wrapper.get("input.search").element as HTMLInputElement;
        for (const value of ["", "Alph"]) {
          input.value = value;
          for (const init of [
            { shiftKey: true },
            { metaKey: true },
            { ctrlKey: true },
            { altKey: true },
          ]) {
            expect(press(input, "Home", init).defaultPrevented).toBe(false);
            expect(press(input, "End", init).defaultPrevented).toBe(false);
          }
        }
        await nextTick();
        expect(headerProps!.highlightedIndex).toBe(1);
        wrapper.unmount();
      });
    });
  });

  describe("focus leaving the widget", () => {
    function mountWithNeighbours(slots = {}) {
      const Host = defineComponent({
        setup() {
          return () =>
            h("div", [
              h("button", { class: "before", type: "button" }, "Before"),
              h(Selector, { options: stringOptions, modelValue: null }, slots),
              h("button", { class: "after", type: "button" }, "After"),
            ]);
        },
      });
      return mount(Host, {
        attachTo: document.body,
        global: {
          plugins: [i18n],
          stubs: {
            "orio-control-element": ControlStub,
            "orio-popover": Popover,
            "orio-empty-state": EmptyStateStub,
            "orio-icon": true,
            "orio-list-item": ListItem,
            "orio-check-box": true,
          },
        },
      });
    }

    const isOpen = () => !!document.querySelector(".selector-content");

    async function openFromTrigger(wrapper: ReturnType<typeof mount>) {
      const trigger = wrapper.get(".selector-trigger").element as HTMLElement;
      trigger.focus();
      trigger.click();
      await flushPromises();
      expect(isOpen()).toBe(true);
      return trigger;
    }

    it("closes when focus moves from the trigger to an outside element", async () => {
      for (const target of [".after", ".before"]) {
        const wrapper = mountWithNeighbours();
        await openFromTrigger(wrapper);
        (wrapper.get(target).element as HTMLElement).focus();
        await flushPromises();
        expect(isOpen()).toBe(false);
        wrapper.unmount();
      }
    });

    it("closes when focus moves from the dropdown to an outside element", async () => {
      const wrapper = mountWithNeighbours({
        "options-addon": () =>
          h("button", { class: "addon", type: "button" }, "Add"),
      });
      await openFromTrigger(wrapper);
      document.querySelector<HTMLElement>("button.addon")!.focus();
      await flushPromises();
      expect(isOpen()).toBe(true);
      (wrapper.get(".after").element as HTMLElement).focus();
      await flushPromises();
      expect(isOpen()).toBe(false);
      wrapper.unmount();
    });

    it("stays open when focus moves within the widget or to nowhere", async () => {
      const wrapper = mountWithNeighbours({
        "options-addon": () =>
          h("button", { class: "addon", type: "button" }, "Add"),
      });
      const trigger = await openFromTrigger(wrapper);
      const addon = document.querySelector<HTMLElement>("button.addon")!;
      addon.focus();
      trigger.focus();
      await flushPromises();
      expect(isOpen()).toBe(true);
      // no relatedTarget: window switch, focused node removed, blank click
      trigger.blur();
      await flushPromises();
      expect(isOpen()).toBe(true);
      wrapper.unmount();
    });
  });

  it("option mousedown is prevented so focus stays on the trigger", async () => {
    const wrapper = mount(Selector, {
      props: { options: stringOptions, modelValue: [], multiple: true },
      attachTo: document.body,
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlStub,
          "orio-popover": PopoverStub,
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
    });
    const option = wrapper.get('[role="option"]');
    const mousedown = new MouseEvent("mousedown", {
      bubbles: true,
      cancelable: true,
    });
    option.element.dispatchEvent(mousedown);
    expect(mousedown.defaultPrevented).toBe(true);
    wrapper.unmount();
  });

  it("renders a disabled trigger button when disabled", () => {
    const wrapper = mount(Selector, {
      props: { options: stringOptions, modelValue: null, disabled: true },
      global: {
        plugins: [i18n],
        stubs: {
          "orio-control-element": ControlElement,
          "orio-popover": PopoverStub,
          "orio-empty-state": EmptyStateStub,
          "orio-icon": true,
          "orio-list-item": ListItem,
          "orio-check-box": true,
        },
      },
    });
    expect(
      wrapper.get(".selector-trigger").attributes("disabled"),
    ).toBeDefined();
  });
});
