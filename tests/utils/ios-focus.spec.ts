import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  preventFocusPan,
  scrollIntoScrollers,
  willOpenKeyboard,
} from "../../src/runtime/utils/ios-focus";

class FakeVisualViewport extends EventTarget {
  height = 800;
  width = 400;
  offsetTop = 0;
  offsetLeft = 0;
}

function rect(top: number, height: number) {
  return { top, bottom: top + height, height } as DOMRect;
}

// a 400px-tall scroller at top 100 holding a 40px field at `fieldTop`
function buildScroller(fieldTop: number) {
  const scroller = document.createElement("div");
  scroller.style.overflowY = "auto";
  const field = document.createElement("input");
  scroller.append(field);
  document.body.append(scroller);
  scroller.getBoundingClientRect = () => rect(100, 400);
  field.getBoundingClientRect = () => rect(fieldTop, 40);
  Object.defineProperties(scroller, {
    scrollHeight: { value: 2000 },
    clientHeight: { value: 400 },
    scrollTop: { value: 0, writable: true },
  });
  const scrollTo = vi.fn();
  scroller.scrollTo = scrollTo as typeof scroller.scrollTo;
  return { scroller, field, scrollTo };
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("willOpenKeyboard", () => {
  it("is true for text fields, false for buttons, checkboxes, disabled", () => {
    const text = document.createElement("input");
    const checkbox = Object.assign(document.createElement("input"), {
      type: "checkbox",
    });
    const disabled = Object.assign(document.createElement("textarea"), {
      disabled: true,
    });
    expect(willOpenKeyboard(text)).toBe(true);
    expect(willOpenKeyboard(document.createElement("textarea"))).toBe(true);
    expect(willOpenKeyboard(checkbox)).toBe(false);
    expect(willOpenKeyboard(disabled)).toBe(false);
    expect(willOpenKeyboard(document.createElement("button"))).toBe(false);
    expect(willOpenKeyboard(null)).toBe(false);
  });
});

describe("scrollIntoScrollers (E19)", () => {
  it("centres a field below the fold inside its own scroller", () => {
    vi.stubGlobal("visualViewport", undefined);
    const { field, scrollTo } = buildScroller(700);
    scrollIntoScrollers(field);
    // 700 - 100 - (400 / 2 - 40 / 2) = 420
    expect(scrollTo).toHaveBeenCalledWith({ top: 420, behavior: "smooth" });
  });

  it("treats the part behind the keyboard as out of view", () => {
    // keyboard leaves 300px visible: the scroller's visible bottom is 300
    vi.stubGlobal(
      "visualViewport",
      Object.assign(new FakeVisualViewport(), { height: 300 }),
    );
    const { field, scrollTo } = buildScroller(380);
    scrollIntoScrollers(field);
    // 380 - 100 - ((300 - 100) / 2 - 20) = 200
    expect(scrollTo).toHaveBeenCalledWith({ top: 200, behavior: "smooth" });
  });

  it("leaves a field that is already visible alone", () => {
    vi.stubGlobal("visualViewport", undefined);
    const { field, scrollTo } = buildScroller(200);
    scrollIntoScrollers(field);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("treats the part above a visual viewport offset as out of view", () => {
    // pinch-zoomed: visible area starts at 250, inside the scroller (100..500)
    vi.stubGlobal(
      "visualViewport",
      Object.assign(new FakeVisualViewport(), { offsetTop: 250, height: 400 }),
    );
    const { field, scrollTo } = buildScroller(150);
    scrollIntoScrollers(field);
    // visible 250..500: 150 - 250 - ((500 - 250) / 2 - 20) = -205 → clamped 0
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });

  it("outer scrollers judge the field where inner scrolling leaves it", () => {
    vi.stubGlobal("visualViewport", undefined);
    // outer 0..350 holds inner (100..500, partly below the outer's fold);
    // field at 700 inside inner
    const outer = document.createElement("div");
    outer.style.overflowY = "auto";
    document.body.append(outer);
    const {
      scroller: inner,
      field,
      scrollTo: innerScroll,
    } = buildScroller(700);
    outer.append(inner);
    outer.getBoundingClientRect = () => rect(0, 350);
    Object.defineProperties(outer, {
      scrollHeight: { value: 2000 },
      clientHeight: { value: 350 },
      scrollTop: { value: 0, writable: true },
    });
    const outerScroll = vi.fn();
    outer.scrollTo = outerScroll as typeof outer.scrollTo;
    scrollIntoScrollers(field);
    // inner centres it (shift 420 → field at 280..320, inside outer 0..350);
    // judging the inner scroller itself (100..500) would scroll outer too
    expect(innerScroll).toHaveBeenCalledWith({ top: 420, behavior: "smooth" });
    expect(outerScroll).not.toHaveBeenCalled();
  });

  it("never scrolls the window", () => {
    const windowScroll = vi
      .spyOn(window, "scrollTo")
      .mockImplementation(() => {});
    const field = document.createElement("input");
    document.body.append(field);
    field.getBoundingClientRect = () => rect(5000, 40);
    scrollIntoScrollers(field);
    expect(windowScroll).not.toHaveBeenCalled();
  });
});

describe("preventFocusPan", () => {
  let nativeFocus: ReturnType<typeof vi.spyOn>;
  let restore: () => void;

  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ["requestAnimationFrame", "setTimeout", "performance"],
    });
    // spy first so preventFocusPan wraps the spy as "native" focus
    nativeFocus = vi.spyOn(HTMLElement.prototype, "focus");
    restore = preventFocusPan();
  });

  afterEach(() => restore());

  it("programmatic focus never scrolls the page (E17)", () => {
    const field = document.createElement("input");
    document.body.append(field);
    field.focus();
    expect(nativeFocus).toHaveBeenCalledWith({ preventScroll: true });
    expect(document.activeElement).toBe(field);
  });

  it("a tap moving focus into a field is re-run as programmatic focus (E17)", () => {
    const dialog = document.createElement("div");
    dialog.tabIndex = -1;
    const field = document.createElement("input");
    dialog.append(field);
    document.body.append(dialog);
    nativeFocus.mockClear();
    dialog.dispatchEvent(new FocusEvent("blur", { relatedTarget: field }));
    expect(nativeFocus.mock.contexts).toContain(field);
    expect(nativeFocus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("scrolls the field into its scroller once the keyboard has resized (E19)", () => {
    const viewport = new FakeVisualViewport();
    vi.stubGlobal("visualViewport", viewport);
    vi.stubGlobal("innerHeight", 800);
    const { field, scrollTo } = buildScroller(700);
    field.focus();
    vi.advanceTimersByTime(100);
    expect(scrollTo).not.toHaveBeenCalled();
    viewport.height = 450;
    viewport.dispatchEvent(new Event("resize"));
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it("still scrolls when the keyboard never resizes (timeout)", () => {
    vi.stubGlobal("visualViewport", new FakeVisualViewport());
    vi.stubGlobal("innerHeight", 800);
    const { field, scrollTo } = buildScroller(700);
    field.focus();
    vi.advanceTimersByTime(600);
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it("focus({ preventScroll: true }) scrolls nothing", () => {
    vi.stubGlobal("visualViewport", undefined);
    const { field, scrollTo } = buildScroller(700);
    field.focus({ preventScroll: true });
    vi.advanceTimersByTime(1000);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("a blur caused by focus() itself is not re-run (caller options win)", () => {
    vi.stubGlobal("visualViewport", undefined);
    const { field, scrollTo } = buildScroller(700);
    const previous = document.createElement("input");
    document.body.append(previous);
    previous.focus();
    nativeFocus.mockClear();
    // the real blur fires inside the native focus call
    nativeFocus.mockImplementationOnce(function (this: HTMLElement) {
      previous.dispatchEvent(new FocusEvent("blur", { relatedTarget: this }));
    });
    field.focus({ preventScroll: true });
    vi.advanceTimersByTime(1000);
    expect(nativeFocus).toHaveBeenCalledTimes(1);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("keyboard Done (focus to nothing) parks focus on the nearest [tabindex]", () => {
    const dialog = document.createElement("div");
    dialog.tabIndex = -1;
    const field = document.createElement("input");
    dialog.append(field);
    document.body.append(dialog);
    nativeFocus.mockClear();
    field.dispatchEvent(new FocusEvent("blur", { relatedTarget: null }));
    expect(nativeFocus.mock.contexts).toContain(dialog);
    expect(nativeFocus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("restore puts native focus back and stops listening", () => {
    restore();
    expect(HTMLElement.prototype.focus).toBe(nativeFocus);
    const field = document.createElement("input");
    const other = document.createElement("div");
    document.body.append(field, other);
    nativeFocus.mockClear();
    other.dispatchEvent(new FocusEvent("blur", { relatedTarget: field }));
    expect(nativeFocus).not.toHaveBeenCalled();
    restore = () => {};
  });
});
