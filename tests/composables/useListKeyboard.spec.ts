import { describe, it, expect, vi, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick } from "vue";
import { useListKeyboard } from "../../src/runtime/composables/useListKeyboard";

const ITEM_HEIGHT = 30;
const CONTAINER_TOP = 100;
const CONTAINER_HEIGHT = 200;

// jsdom has no layout: give the container and rows fixed geometry and record
// scrollTop writes.
function mountList({
  count = 40,
  initialIndex = 0,
  scrollPaddingTop = "0px",
  scrollMarginTop = "0px",
} = {}) {
  let api!: ReturnType<typeof useListKeyboard>;
  const Harness = defineComponent({
    setup() {
      api = useListKeyboard({
        count: () => count,
        onSelect: () => {},
        initialIndex: () => initialIndex,
      });
      return () =>
        h(
          "div",
          {
            class: "container",
            style: { overflowY: "auto", scrollPaddingTop },
          },
          [
            h(
              "ul",
              { ref: api.listRef },
              Array.from({ length: count }, (_, index) =>
                h(
                  "li",
                  { key: index, style: { scrollMarginTop } },
                  `Item ${index}`,
                ),
              ),
            ),
          ],
        );
    },
  });
  const wrapper = mount(Harness, { attachTo: document.body });
  const container = wrapper.find(".container").element as HTMLElement;
  const scrollTopWrites: number[] = [];
  let scrollTop = 0;
  Object.defineProperty(container, "clientHeight", {
    value: CONTAINER_HEIGHT,
  });
  Object.defineProperty(container, "scrollTop", {
    get: () => scrollTop,
    set: (value: number) => {
      scrollTopWrites.push(value);
      scrollTop = value;
    },
  });
  container.getBoundingClientRect = () =>
    ({ top: CONTAINER_TOP, height: CONTAINER_HEIGHT }) as DOMRect;
  [...container.querySelectorAll("li")].forEach((item, index) => {
    item.getBoundingClientRect = () =>
      ({
        top: CONTAINER_TOP + index * ITEM_HEIGHT - scrollTop,
        height: ITEM_HEIGHT,
      }) as DOMRect;
    item.scrollIntoView = vi.fn();
  });
  const items = [...container.querySelectorAll("li")] as HTMLElement[];
  return { wrapper, api, scrollTopWrites, items };
}

describe("useListKeyboard scrolling", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("reset() centers the highlighted item in its scroll container", async () => {
    const { api, scrollTopWrites, items } = mountList({ initialIndex: 20 });
    api.reset();
    await nextTick();
    // item top 600, centered: 600 - (200 - 30) / 2
    expect(scrollTopWrites).toEqual([515]);
    expect(items[20]!.scrollIntoView).not.toHaveBeenCalled();
  });

  it("reset() subtracts scroll-padding-top (sticky header) from the visible area", async () => {
    const { api, scrollTopWrites } = mountList({
      initialIndex: 20,
      scrollPaddingTop: "40px",
    });
    api.reset();
    await nextTick();
    // visible area 160 below a 40px header: 600 - 40 - (160 - 30) / 2
    expect(scrollTopWrites).toEqual([495]);
  });

  it("reset() centers in the area below a header given as row scroll-margin-top", async () => {
    const { api, scrollTopWrites } = mountList({
      initialIndex: 20,
      scrollMarginTop: "40px",
    });
    api.reset();
    await nextTick();
    // same as the scroll-padding case: item centered in the 160px below 40px
    expect(scrollTopWrites).toEqual([495]);
  });

  it("reset() accounts for the current scroll offset", async () => {
    const { api, scrollTopWrites } = mountList({ initialIndex: 20 });
    api.reset();
    await nextTick();
    api.reset();
    await nextTick();
    expect(scrollTopWrites).toEqual([515, 515]);
  });

  it("reset() on item 0 asks for a negative offset the browser clamps to 0", async () => {
    const { api, scrollTopWrites } = mountList({ initialIndex: 0 });
    api.reset();
    await nextTick();
    expect(scrollTopWrites).toEqual([-85]);
  });

  it("reset() never scrolls the window", async () => {
    const windowScroll = vi
      .spyOn(window, "scrollTo")
      .mockImplementation(() => {});
    const { api } = mountList({ initialIndex: 20 });
    api.reset();
    await nextTick();
    expect(windowScroll).not.toHaveBeenCalled();
  });

  it("reset() does not change which item is highlighted", async () => {
    const { api } = mountList({ initialIndex: 20 });
    api.reset();
    await nextTick();
    expect(api.highlightedIndex.value).toBe(20);
  });

  it("reset() on an empty list does not scroll", async () => {
    const { api, scrollTopWrites } = mountList({ count: 0 });
    api.reset();
    await nextTick();
    expect(api.highlightedIndex.value).toBe(-1);
    expect(scrollTopWrites).toEqual([]);
  });

  it("arrow moves keep block: nearest and leave scrollTop alone", async () => {
    const { api, scrollTopWrites, items } = mountList({ initialIndex: 20 });
    api.reset();
    await nextTick();
    api.onKeydown(new KeyboardEvent("keydown", { key: "ArrowDown" }), true);
    expect(items[21]!.scrollIntoView).toHaveBeenCalledWith({
      block: "nearest",
    });
    api.onKeydown(new KeyboardEvent("keydown", { key: "End" }), true);
    expect(items[39]!.scrollIntoView).toHaveBeenCalledWith({
      block: "nearest",
    });
    expect(scrollTopWrites).toEqual([515]);
  });
});
