import { afterEach, describe, it, expect, vi } from "vitest";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { nextTick, ref } from "vue";
import Popover from "../../src/runtime/components/Popover.vue";

// real useEventListener: the visual viewport and window listeners are under test
vi.mock("@vueuse/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@vueuse/core")>()),
  useElementBounding: () => ({
    width: ref(0),
    height: ref(0),
  }),
  onClickOutside: vi.fn(),
}));

// window.visualViewport stand-in: an EventTarget with writable metrics
class FakeVisualViewport extends EventTarget {
  height = 768;
  width = 1024;
  offsetTop = 0;
  offsetLeft = 0;
}

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

const toRect = ({ top, left, width, height }: Box) =>
  ({
    top,
    left,
    width,
    height,
    bottom: top + height,
    right: left + width,
    x: left,
    y: top,
  }) as DOMRect;

/**
 * Mounts an open-able popover with fake geometry: `trigger` and `panel` are
 * layout-viewport rects; `container` is where `position: fixed` top/left 0
 * lands (non-zero inside a containing block such as Modal's overlay).
 */
function mountPositioned(options: {
  trigger: Box;
  panel: { width: number; height: number };
  container?: { top: number; left: number; bottom?: number };
  position?: string;
  presentation?: string;
  /** content that doesn't apply --orio-popover-max-height */
  ignoreCap?: boolean;
}) {
  // jsdom lays nothing out: give the root the window's 1024 x 768
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(
    1024,
  );
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(
    768,
  );
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: Element) {
      if (this === wrapper.element.firstElementChild)
        return toRect(options.trigger);
      if (this.classList.contains("popover")) {
        // content that honours the cap (Selector does) stops growing at it
        const cap = parseFloat(
          (this as HTMLElement).style.getPropertyValue(
            "--orio-popover-max-height",
          ),
        );
        const height =
          Number.isNaN(cap) || options.ignoreCap
            ? options.panel.height
            : Math.min(options.panel.height, cap);
        return toRect({ top: 0, left: 0, ...options.panel, height });
      }
      if ((this as HTMLElement).style.position === "fixed") {
        // the probe stretches top to bottom over its containing block
        const { top = 0, left = 0, bottom = 768 } = options.container ?? {};
        return toRect({ top, left, width: 0, height: bottom - top });
      }
      return toRect({ top: 0, left: 0, width: 0, height: 0 });
    },
  );
  const wrapper: VueWrapper = mount(Popover, {
    props: {
      position: (options.position ?? "bottom-right") as never,
      ...(options.presentation && {
        presentation: options.presentation as never,
      }),
    },
    slots: {
      default: `<template #default="{ toggle }"><button class="trigger-btn" @click="toggle()">Open</button></template>`,
      content: '<div class="popover-content">Hello</div>',
    },
    global: { stubs: { Teleport: true, Transition: false } },
    attachTo: document.body,
  });
  return wrapper;
}

async function open(wrapper: VueWrapper) {
  await wrapper.find(".trigger-btn").trigger("click");
  await flushPromises();
}

const panelStyle = (wrapper: VueWrapper) =>
  wrapper.find<HTMLElement>(".popover").element.style;

const panelCap = (wrapper: VueWrapper) =>
  panelStyle(wrapper).getPropertyValue("--orio-popover-max-height");

describe("Popover", () => {
  it("opens popover on trigger click", async () => {
    const wrapper = mount(Popover, {
      slots: {
        default: `<template #default="{ toggle }"><button class="trigger-btn" @click="toggle()">Open</button></template>`,
        content: '<div class="popover-content">Hello</div>',
      },
      global: {
        stubs: { Teleport: true, Transition: false },
      },
      attachTo: document.body,
    });

    await wrapper.find(".trigger-btn").trigger("click");
    await nextTick();

    expect(wrapper.find(".popover").exists()).toBe(true);

    wrapper.unmount();
  });

  it("does not open when disabled", async () => {
    const wrapper = mount(Popover, {
      props: { disabled: true },
      slots: {
        default: `<template #default="{ toggle }"><button class="trigger-btn" @click="toggle()">Open</button></template>`,
        content: '<div class="popover-content">Hello</div>',
      },
      global: {
        stubs: { Teleport: true, Transition: false },
      },
      attachTo: document.body,
    });

    await wrapper.find(".trigger-btn").trigger("click");
    await nextTick();

    expect(wrapper.find(".popover").exists()).toBe(false);

    wrapper.unmount();
  });

  describe("visual viewport", () => {
    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
      document.body.innerHTML = "";
    });

    function stubViewport(metrics: Partial<FakeVisualViewport> = {}) {
      const viewport = Object.assign(new FakeVisualViewport(), metrics);
      vi.stubGlobal("visualViewport", viewport);
      return viewport;
    }

    // jsdom window: 1024 x 768
    const trigger = { top: 300, left: 100, width: 100, height: 40 };
    const panel = { width: 150, height: 200 };

    it("E9: without visualViewport, flips by window height", async () => {
      vi.stubGlobal("visualViewport", undefined);
      const wrapper = mountPositioned({ trigger, panel });
      await open(wrapper);

      // 768 - 340 = 428 px below: fits, opens below (340 + 10)
      expect(panelStyle(wrapper).top).toBe("350px");
      expect(panelStyle(wrapper).left).toBe("100px");
      wrapper.unmount();
    });

    it("flips above when the keyboard leaves too little room below", async () => {
      // keyboard covers everything under y = 400: 60 px below the trigger
      stubViewport({ height: 400 });
      const wrapper = mountPositioned({ trigger, panel });
      await open(wrapper);

      // 300 - 10 - 200
      expect(panelStyle(wrapper).top).toBe("90px");
      wrapper.unmount();
    });

    it("re-measures when the visual viewport resizes while open", async () => {
      const viewport = stubViewport();
      const wrapper = mountPositioned({ trigger, panel });
      await open(wrapper);
      expect(panelStyle(wrapper).top).toBe("350px");

      // keyboard opens: no window resize/scroll on iOS, only visualViewport
      viewport.height = 400;
      viewport.dispatchEvent(new Event("resize"));
      await flushPromises();

      expect(panelStyle(wrapper).top).toBe("90px");
      wrapper.unmount();
    });

    it("E8: an iOS pan moves the flip and clamp bounds by offsetTop/offsetLeft", async () => {
      // visible area: y 300..700, x 50..350 (layout-viewport coordinates)
      const viewport = stubViewport({
        height: 400,
        width: 300,
        offsetTop: 0,
      });
      const panned = { top: 320, left: 60, width: 40, height: 40 };
      const wrapper = mountPositioned({
        trigger: panned,
        panel,
        position: "top-left",
      });
      await open(wrapper);

      viewport.offsetTop = 300;
      viewport.offsetLeft = 50;
      viewport.dispatchEvent(new Event("scroll"));
      await flushPromises();

      // 20 px above the trigger is visible: no room for "top", flips below
      // (window math would see 320 px and open it off-screen at y 110)
      expect(panelStyle(wrapper).top).toBe("370px");
      // top-left aligns right edges: 100 - 150 = -50, clamped to 50 + 8
      expect(panelStyle(wrapper).left).toBe("58px");
      wrapper.unmount();
    });

    it("E8: subtracts the containing block origin (Modal overlay at offsetTop)", async () => {
      stubViewport({ height: 400, offsetTop: 300 });
      const wrapper = mountPositioned({
        trigger: { top: 320, left: 100, width: 100, height: 40 },
        panel,
        container: { top: 300, left: 0 },
      });
      await open(wrapper);

      // layout y 370 lands at 370 only if top is relative to the overlay
      expect(panelStyle(wrapper).top).toBe("70px");
      wrapper.unmount();
    });

    it("E11: keyboard leaves no room on either side → larger side, height capped to it", async () => {
      const viewport = stubViewport();
      // Selector-like: full-width trigger (no room beside it), 20rem list + margin
      const wrapper = mountPositioned({
        trigger: { top: 300, left: 8, width: 1008, height: 40 },
        panel: { width: 1008, height: 324 },
      });
      await open(wrapper);
      expect(panelStyle(wrapper).top).toBe("350px");

      // keyboard animates in after the list opened: y 0..420 visible,
      // 300 px above the trigger, 80 below; 324 fits neither
      viewport.height = 420;
      viewport.dispatchEvent(new Event("resize"));
      await flushPromises();

      // above: 300 - offset 10 - margin 8
      expect(panelCap(wrapper)).toBe("282px");
      // 300 - 10 - 282: bottom edge 10 px above the trigger, top inside the margin
      expect(panelStyle(wrapper).top).toBe("8px");
      wrapper.unmount();
    });

    it("E11: content that ignores the cap is placed by its real height", async () => {
      // visible 0..420, trigger 40..80: below wins (40 px above), cap 322
      stubViewport({ height: 420 });
      const wrapper = mountPositioned({
        trigger: { top: 40, left: 8, width: 1008, height: 40 },
        panel: { width: 1008, height: 330 },
        ignoreCap: true,
      });
      await open(wrapper);
      // 420 - 80 - 10 - 8
      expect(panelCap(wrapper)).toBe("322px");
      // still 330 tall: clamped to 420 - 330 - 8 = 82, not placed at 90 as
      // if it had shrunk to 322 (its bottom would run 8 px past the margin)
      expect(panelStyle(wrapper).top).toBe("82px");
      wrapper.unmount();
    });

    it("E11: the cap never exceeds the visible height (trigger panned off-screen)", async () => {
      // visible y 0..300, trigger far below it at 600
      stubViewport({ height: 300 });
      const wrapper = mountPositioned({
        trigger: { top: 600, left: 100, width: 100, height: 40 },
        panel: { width: 150, height: 324 },
      });
      await open(wrapper);

      // 300 - 2 * 8
      expect(panelCap(wrapper)).toBe("284px");
      // clamped into the visible area: 300 - 284 - 8
      expect(panelStyle(wrapper).top).toBe("8px");
      wrapper.unmount();
    });

    it("E11: once the keyboard closes, flips by the height it needs, not the capped one", async () => {
      const viewport = stubViewport();
      const wrapper = mountPositioned({
        trigger: { top: 400, left: 8, width: 1008, height: 40 },
        panel: { width: 1008, height: 324 },
      });
      await open(wrapper);

      // panned keyboard: visible y 150..480, 250 above, 40 below
      viewport.offsetTop = 150;
      viewport.height = 330;
      viewport.dispatchEvent(new Event("resize"));
      await flushPromises();
      expect(panelCap(wrapper)).toBe("232px");

      // keyboard gone: y 0..760; 320 below holds the capped 232 but not
      // the 324 the list needs, 400 above holds it
      viewport.offsetTop = 0;
      viewport.height = 760;
      viewport.dispatchEvent(new Event("resize"));
      await flushPromises();

      // 400 - 10 - 324
      expect(panelStyle(wrapper).top).toBe("66px");
      expect(parseFloat(panelCap(wrapper))).toBeGreaterThanOrEqual(324);
      wrapper.unmount();
    });

    it("E12: without visualViewport the cap is the window room (fitting panel unchanged)", async () => {
      vi.stubGlobal("visualViewport", undefined);
      const wrapper = mountPositioned({ trigger, panel });
      await open(wrapper);

      expect(panelStyle(wrapper).top).toBe("350px");
      // 768 - 340 - 10 - 8
      expect(panelCap(wrapper)).toBe("410px");
      wrapper.unmount();
    });

    it("E10: a redraw never hides the panel (iOS drops the touch scroll)", async () => {
      const viewport = stubViewport();
      const wrapper = mountPositioned({ trigger, panel });
      await open(wrapper);
      const element = wrapper.find<HTMLElement>(".popover").element;

      // every style write, including ones undone in the same task
      const styleWrites: string[] = [];
      const observer = new MutationObserver((records) =>
        records.forEach((record) => styleWrites.push(record.oldValue ?? "")),
      );
      observer.observe(element, {
        attributeFilter: ["style"],
        attributeOldValue: true,
      });

      viewport.dispatchEvent(new Event("scroll"));
      window.dispatchEvent(new Event("resize"));
      document.body.dispatchEvent(
        new Event("transitionend", { bubbles: true }),
      );
      await flushPromises();

      observer.disconnect();

      expect(styleWrites.some((style) => style.includes("hidden"))).toBe(false);
      expect(element.style.visibility).toBe("");
      wrapper.unmount();
    });

    it("E10: transitions inside the panel don't re-measure", async () => {
      const wrapper = mountPositioned({ trigger, panel });
      await open(wrapper);
      const spy = vi.mocked(Element.prototype.getBoundingClientRect);
      spy.mockClear();

      wrapper
        .find(".popover-content")
        .element.dispatchEvent(new Event("transitionend", { bubbles: true }));
      await flushPromises();
      expect(spy).not.toHaveBeenCalled();

      document.body.dispatchEvent(
        new Event("transitionend", { bubbles: true }),
      );
      await flushPromises();
      expect(spy).toHaveBeenCalled();
      wrapper.unmount();
    });
  });

  describe("presentation", () => {
    let setNarrow: (value: boolean) => void = () => {};

    function stubNarrow(narrow: boolean) {
      const listeners = new Set<(event: { matches: boolean }) => void>();
      const list = {
        matches: narrow,
        addEventListener: (_: string, listener: never) =>
          listeners.add(listener),
        removeEventListener: (_: string, listener: never) =>
          listeners.delete(listener),
      };
      setNarrow = (value) => {
        list.matches = value;
        listeners.forEach((listener) => listener({ matches: value }));
      };
      vi.stubGlobal("matchMedia", () => list);
    }

    function stubViewport(metrics: Partial<FakeVisualViewport> = {}) {
      const viewport = Object.assign(new FakeVisualViewport(), metrics);
      vi.stubGlobal("visualViewport", viewport);
      return viewport;
    }

    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
      document.body.innerHTML = "";
    });

    const trigger = { top: 300, left: 100, width: 100, height: 40 };
    const panel = { width: 150, height: 200 };
    const element = (wrapper: VueWrapper) =>
      wrapper.find<HTMLElement>(".popover").element;

    it("E16: defaults to anchored, even on a narrow screen", async () => {
      stubNarrow(true);
      stubViewport();
      const wrapper = mountPositioned({ trigger, panel });
      await open(wrapper);

      expect(element(wrapper).dataset.presentation).toBe("anchored");
      expect(panelStyle(wrapper).top).toBe("350px");
      expect(panelStyle(wrapper).bottom).toBe("");
      wrapper.unmount();
    });

    it("panel: full visible width, bottom on the visible bottom, 60% max height", async () => {
      // keyboard up: visible y 0..400 of a 768 px layout viewport
      stubViewport({ height: 400, width: 390 });
      const wrapper = mountPositioned({
        trigger,
        panel,
        presentation: "panel",
      });
      await open(wrapper);

      expect(element(wrapper).dataset.presentation).toBe("panel");
      expect(panelStyle(wrapper).top).toBe("");
      // 768 - 400
      expect(panelStyle(wrapper).bottom).toBe("368px");
      expect(panelStyle(wrapper).left).toBe("0px");
      expect(panelStyle(wrapper).width).toBe("390px");
      // 400 * 0.6
      expect(panelCap(wrapper)).toBe("240px");
      // the keyboard covers the home indicator: no safe-area padding
      expect(
        panelStyle(wrapper).getPropertyValue("--orio-popover-safe-area-bottom"),
      ).toBe("0px");
      wrapper.unmount();
    });

    it("panel: dims the page behind with a backdrop; anchored has none", async () => {
      stubViewport({ height: 400, width: 390 });
      const panelWrapper = mountPositioned({
        trigger,
        panel,
        presentation: "panel",
      });
      await open(panelWrapper);
      const backdrops = document.querySelectorAll(".popover-backdrop");
      expect(backdrops).toHaveLength(1);
      expect(backdrops[0]!.getAttribute("aria-hidden")).toBe("true");
      panelWrapper.unmount();

      const anchoredWrapper = mountPositioned({ trigger, panel });
      await open(anchoredWrapper);
      expect(document.querySelector(".popover-backdrop")).toBeNull();
      anchoredWrapper.unmount();
    });

    it("E13: rides the keyboard top as it opens and closes", async () => {
      const viewport = stubViewport({ width: 390 });
      const wrapper = mountPositioned({
        trigger,
        panel,
        presentation: "panel",
      });
      await open(wrapper);
      expect(panelStyle(wrapper).bottom).toBe("0px");
      // no keyboard: clear the home indicator
      expect(
        panelStyle(wrapper).getPropertyValue("--orio-popover-safe-area-bottom"),
      ).toBe("env(safe-area-inset-bottom, 0px)");

      viewport.height = 450;
      viewport.dispatchEvent(new Event("resize"));
      await flushPromises();
      expect(panelStyle(wrapper).bottom).toBe("318px");
      expect(panelCap(wrapper)).toBe("270px");

      viewport.height = 768;
      viewport.dispatchEvent(new Event("resize"));
      await flushPromises();
      expect(panelStyle(wrapper).bottom).toBe("0px");
      wrapper.unmount();
    });

    it("E14: inside a containing block (Modal overlay) the bottom is relative to it", async () => {
      // iOS pan: visible y 300..700; overlay fitted to it
      stubViewport({ height: 400, offsetTop: 300, width: 390 });
      const wrapper = mountPositioned({
        trigger,
        panel,
        presentation: "panel",
        container: { top: 300, left: 0, bottom: 700 },
      });
      await open(wrapper);

      expect(panelStyle(wrapper).bottom).toBe("0px");
      expect(panelStyle(wrapper).left).toBe("0px");
      wrapper.unmount();
    });

    it("panel without visualViewport fills the layout viewport", async () => {
      vi.stubGlobal("visualViewport", undefined);
      const wrapper = mountPositioned({
        trigger,
        panel,
        presentation: "panel",
      });
      await open(wrapper);

      expect(panelStyle(wrapper).bottom).toBe("0px");
      expect(panelStyle(wrapper).width).toBe("1024px");
      // floor(768 * 0.6)
      expect(panelCap(wrapper)).toBe("460px");
      wrapper.unmount();
    });

    it.each([
      [true, "panel"],
      [false, "anchored"],
    ])("auto on narrow=%s opens as %s", async (narrow, expected) => {
      stubNarrow(narrow);
      stubViewport();
      const wrapper = mountPositioned({ trigger, panel, presentation: "auto" });
      await open(wrapper);
      expect(element(wrapper).dataset.presentation).toBe(expected);
      wrapper.unmount();
    });

    it("E15: auto keeps the mode it opened in until closed", async () => {
      stubNarrow(true);
      stubViewport();
      const wrapper = mountPositioned({ trigger, panel, presentation: "auto" });
      await open(wrapper);
      expect(element(wrapper).dataset.presentation).toBe("panel");

      // rotate / resize past 640 px while open
      setNarrow(false);
      window.dispatchEvent(new Event("resize"));
      await flushPromises();
      expect(element(wrapper).dataset.presentation).toBe("panel");

      // close, reopen: resolved again
      await wrapper.find(".trigger-btn").trigger("click");
      await open(wrapper);
      expect(element(wrapper).dataset.presentation).toBe("anchored");
      wrapper.unmount();
    });
  });
});
