import { afterEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import { mount } from "@vue/test-utils";
import { usePageScrollLock } from "../../src/runtime/composables/usePageScrollLock";

const platform = vi.hoisted(() => ({ ios: false }));
vi.mock("@vueuse/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@vueuse/core")>()),
  get isIOS() {
    return platform.ios;
  },
}));

const nativeFocus = HTMLElement.prototype.focus;

function mountLock(initial: boolean) {
  const locked = ref(initial);
  const wrapper = mount(
    defineComponent({
      setup() {
        usePageScrollLock(locked);
        return () => h("div");
      },
    }),
  );
  return { locked, wrapper };
}

afterEach(() => {
  platform.ios = false;
});

describe("usePageScrollLock iOS focus-pan guard", () => {
  it("leaves focus native off iOS, even while locked (E20)", () => {
    const { wrapper } = mountLock(true);
    expect(HTMLElement.prototype.focus).toBe(nativeFocus);
    wrapper.unmount();
  });

  it("leaves focus native on iOS while nothing holds the lock (E20)", () => {
    platform.ios = true;
    const { wrapper } = mountLock(false);
    expect(HTMLElement.prototype.focus).toBe(nativeFocus);
    wrapper.unmount();
  });

  it("guards focus on iOS while locked, ref-counted, restored on last release", async () => {
    platform.ios = true;
    const first = mountLock(true);
    expect(HTMLElement.prototype.focus).not.toBe(nativeFocus);
    const second = mountLock(true);

    first.locked.value = false;
    await nextTick();
    // second overlay still holds the page
    expect(HTMLElement.prototype.focus).not.toBe(nativeFocus);

    second.wrapper.unmount();
    expect(HTMLElement.prototype.focus).toBe(nativeFocus);
    first.wrapper.unmount();
    expect(HTMLElement.prototype.focus).toBe(nativeFocus);
  });
});
