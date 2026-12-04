import { afterEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import { mount } from "@vue/test-utils";
import { useVisualViewport } from "../../src/runtime/composables/useVisualViewport";

// window.visualViewport stand-in: an EventTarget with writable metrics
class FakeVisualViewport extends EventTarget {
  height = 800;
  width = 400;
  offsetTop = 0;
  offsetLeft = 0;
}

function stubViewport() {
  const viewport = new FakeVisualViewport();
  vi.stubGlobal("visualViewport", viewport);
  return viewport;
}

function mountWith(options?: Parameters<typeof useVisualViewport>[0]) {
  let state!: ReturnType<typeof useVisualViewport>;
  const wrapper = mount(
    defineComponent({
      setup() {
        state = useVisualViewport(options);
        return () => h("div");
      },
    }),
  );
  return { wrapper, state };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useVisualViewport", () => {
  it("is undefined when the browser has no visualViewport", () => {
    vi.stubGlobal("visualViewport", undefined);
    const { state } = mountWith();
    expect(state.height.value).toBeUndefined();
    expect(state.width.value).toBeUndefined();
    expect(state.offsetTop.value).toBeUndefined();
    expect(state.offsetLeft.value).toBeUndefined();
  });

  it("reads the current metrics on mount", () => {
    stubViewport();
    const { state } = mountWith();
    expect(state.height.value).toBe(800);
    expect(state.width.value).toBe(400);
    expect(state.offsetTop.value).toBe(0);
    expect(state.offsetLeft.value).toBe(0);
  });

  it("follows resize (keyboard opens)", () => {
    const viewport = stubViewport();
    const { state } = mountWith();
    viewport.height = 450;
    viewport.dispatchEvent(new Event("resize"));
    expect(state.height.value).toBe(450);
  });

  it("follows scroll (iOS pans the visual viewport)", () => {
    const viewport = stubViewport();
    const { state } = mountWith();
    viewport.offsetTop = 120;
    viewport.offsetLeft = 8;
    viewport.dispatchEvent(new Event("scroll"));
    expect(state.offsetTop.value).toBe(120);
    expect(state.offsetLeft.value).toBe(8);
  });

  it("stays idle while inactive and reads again on activation", async () => {
    const viewport = stubViewport();
    const active = ref(false);
    const { state } = mountWith({ active });
    expect(state.height.value).toBeUndefined();

    viewport.height = 300;
    viewport.dispatchEvent(new Event("resize"));
    expect(state.height.value).toBeUndefined();

    active.value = true;
    await nextTick();
    expect(state.height.value).toBe(300);

    active.value = false;
    await nextTick();
    expect(state.height.value).toBeUndefined();
  });

  it("removes its listeners on unmount", () => {
    const viewport = stubViewport();
    const remove = vi.spyOn(viewport, "removeEventListener");
    const { wrapper, state } = mountWith();
    wrapper.unmount();
    expect(remove).toHaveBeenCalledWith(
      "resize",
      expect.any(Function),
      expect.anything(),
    );
    expect(remove).toHaveBeenCalledWith(
      "scroll",
      expect.any(Function),
      expect.anything(),
    );

    viewport.height = 100;
    viewport.dispatchEvent(new Event("resize"));
    expect(state.height.value).toBe(800);
  });

  it("keeps separate state per caller", () => {
    stubViewport();
    const first = mountWith({ active: true });
    const second = mountWith({ active: false });
    expect(first.state.height.value).toBe(800);
    expect(second.state.height.value).toBeUndefined();
  });
});
