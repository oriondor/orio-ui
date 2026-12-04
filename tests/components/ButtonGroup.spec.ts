import { afterEach, describe, it, expect, vi } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import { mount } from "@vue/test-utils";
import ButtonGroup from "../../src/runtime/components/ButtonGroup.vue";

// useElementSize is driven by hand: jsdom has no layout, so a spec sets the width it wants.
const measuredWidth = vi.hoisted(() => ({ current: null as never }));
vi.mock("@vueuse/core", async (importOriginal) => {
  const original = await importOriginal<typeof import("@vueuse/core")>();
  return {
    ...original,
    useElementSize: () => ({ width: measuredWidth.current, height: ref(0) }),
  };
});

const width = ref(0);
measuredWidth.current = width as never;

const mounted: { unmount(): void }[] = [];
afterEach(() => {
  width.value = 0;
  mounted.splice(0).forEach((wrapper) => wrapper.unmount());
});

function make(props: Record<string, unknown> = {}, slots = {}) {
  const wrapper = mount(ButtonGroup, {
    props,
    slots: {
      default: () => [
        h("button", { type: "button" }, "One"),
        h("button", { type: "button" }, "Two"),
      ],
      ...slots,
    },
  });
  mounted.push(wrapper);
  return wrapper;
}

describe("ButtonGroup", () => {
  it("is a named group", () => {
    const root = make({ label: "Text formatting" }).get(".button-group");
    expect(root.attributes("role")).toBe("group");
    expect(root.attributes("aria-label")).toBe("Text formatting");
  });

  it("aligns to start by default and maps every align value", () => {
    expect(make().classes()).toContain("align-start");
    (["center", "end", "between"] as const).forEach((align) => {
      expect(make({ align }).classes()).toContain(`align-${align}`);
    });
  });

  it("maps block to equal or content-sized fill", () => {
    expect(make().classes()).not.toContain("block");
    [true, "equal"].forEach((block) => {
      const classes = make({ block }).classes();
      expect(classes).toContain("block");
      expect(classes).not.toContain("fill-content");
    });
    expect(make({ block: "content" }).classes()).toEqual(
      expect.arrayContaining(["block", "fill-content"]),
    );
  });

  it("casts a bare block attribute to true", () => {
    const wrapper = mount({
      components: { ButtonGroup },
      template: "<ButtonGroup block><button>One</button></ButtonGroup>",
    });
    mounted.push(wrapper);
    expect(wrapper.get(".button-group").classes()).toContain("block");
  });

  it("applies vertical and wrap classes", () => {
    expect(make({ vertical: true }).classes()).toContain("vertical");
    expect(make({ wrap: true }).classes()).toContain("wrap");
  });

  it("wraps by default and opts out with wrap=false", () => {
    expect(make().classes()).toContain("wrap");
    expect(make({ wrap: false }).classes()).not.toContain("wrap");
  });

  it("lays out non-button children as direct children", () => {
    const wrapper = make(
      {},
      {
        default: () => [
          h("button", { type: "button" }, "One"),
          h("span", { class: "plain" }, "Plain"),
        ],
      },
    );
    expect(wrapper.find(".button-group > .plain").exists()).toBe(true);
  });

  describe("stackBelow", () => {
    it("is not stacked before the first measure (width 0)", () => {
      const wrapper = make({ stackBelow: 400 });
      expect(wrapper.classes()).not.toContain("stacked");
      expect(wrapper.attributes("data-stacked")).toBeUndefined();
    });

    it("stacks strictly below the threshold, as vertical + block", async () => {
      const wrapper = make({ stackBelow: 400 });
      width.value = 399;
      await nextTick();
      expect(wrapper.classes()).toEqual(
        expect.arrayContaining(["stacked", "vertical", "block"]),
      );
      expect(wrapper.attributes("data-stacked")).toBe("true");
    });

    it("does not stack at exactly the threshold", async () => {
      const wrapper = make({ stackBelow: 400 });
      width.value = 400;
      await nextTick();
      expect(wrapper.classes()).not.toContain("stacked");
    });

    it("unstacks when the width grows back", async () => {
      const wrapper = make({ stackBelow: 400 });
      width.value = 200;
      await nextTick();
      expect(wrapper.classes()).toContain("stacked");
      width.value = 600;
      await nextTick();
      expect(wrapper.classes()).not.toContain("stacked");
      expect(wrapper.classes()).not.toContain("vertical");
    });

    it("never stacks without stackBelow", async () => {
      const wrapper = make();
      width.value = 10;
      await nextTick();
      expect(wrapper.classes()).not.toContain("stacked");
      expect(wrapper.classes()).not.toContain("measured");
    });

    it("keeps block='content' when stacked", async () => {
      const wrapper = make({ stackBelow: 400, block: "content" });
      width.value = 100;
      await nextTick();
      expect(wrapper.classes()).toEqual(
        expect.arrayContaining(["stacked", "block", "fill-content"]),
      );
    });

    it("marks a measured group so it fills its container", () => {
      expect(make({ stackBelow: 400 }).classes()).toContain("measured");
    });

    it("passes stacked to the default slot", async () => {
      const wrapper = make(
        { stackBelow: 400 },
        {
          default: ({ stacked }: { stacked: boolean }) =>
            h("span", { class: "state" }, stacked ? "stacked" : "row"),
        },
      );
      expect(wrapper.get(".state").text()).toBe("row");
      width.value = 100;
      await nextTick();
      expect(wrapper.get(".state").text()).toBe("stacked");
    });

    it("renders unstacked on the server", async () => {
      const app = createSSRApp({
        render: () =>
          h(ButtonGroup, { stackBelow: 400 }, () => h("button", "One")),
      });
      const html = await renderToString(app);
      expect(html).not.toContain("data-stacked");
      expect(html).not.toContain("stacked");
    });
  });
});
