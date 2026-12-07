// iOS Safari pans the visual viewport to reveal a focused text field, even
// under a scroll lock, which pushes position: fixed overlays (Modal sheet,
// Popover panel) behind the keyboard. Ported, trimmed, from React Aria's
// usePreventScroll (overrideFocus, handleBlur, scrollIntoView) and keyboard
// helpers, Apache-2.0, adobe/react-spectrum main @ 3280ed4b:
// packages/react-aria/src/overlays/usePreventScroll.ts
// packages/react-aria/src/utils/{keyboard.tsx,getScrollParent.ts,isScrollable.ts}

// input types that don't raise the on-screen keyboard
const NON_TEXT_INPUT_TYPES = new Set([
  "checkbox",
  "radio",
  "range",
  "color",
  "file",
  "image",
  "button",
  "submit",
  "reset",
]);

// ponytail: fixed wait for the keyboard's first resize; React Aria tracks the
// keyboard with a full state machine (runAfterKeyboard), add it if this misses
const KEYBOARD_WAIT_MS = 600;

/** Whether focusing `target` opens the on-screen keyboard. */
export function willOpenKeyboard(target: EventTarget | null): boolean {
  if (target instanceof HTMLTextAreaElement) return !target.disabled;
  if (target instanceof HTMLInputElement) {
    return !target.disabled && !NON_TEXT_INPUT_TYPES.has(target.type);
  }
  return target instanceof HTMLElement && target.isContentEditable === true;
}

function isScrollable(element: Element) {
  const style = getComputedStyle(element);
  return /(auto|scroll)/.test(
    style.overflow + style.overflowX + style.overflowY,
  );
}

function getScrollParent(element: Element): Element | null {
  let parent = element.parentElement;
  while (parent && !isScrollable(parent)) parent = parent.parentElement;
  return parent;
}

/**
 * Scrolls `target` into view inside each of its scroll containers (never the
 * window), centred in the part above the keyboard.
 */
export function scrollIntoScrollers(target: Element) {
  const root = document.scrollingElement ?? document.documentElement;
  const viewport = window.visualViewport;
  const field = target.getBoundingClientRect();
  // inner scrolls are smooth (not painted yet): track how far they will move
  // the field, so outer scrollers judge where it ends up
  let shift = 0;
  let scroller = getScrollParent(target);
  while (scroller && scroller !== root && scroller !== document.body) {
    const scrollerRect = scroller.getBoundingClientRect();
    // the scroller's visible part: clipped by the keyboard below and by a
    // visual viewport offset (pinch-zoom, an earlier pan) above. React Aria
    // compares against `top + target.clientHeight`; this is what we mean
    const top = viewport
      ? Math.max(scrollerRect.top, viewport.offsetTop)
      : scrollerRect.top;
    const bottom = viewport
      ? Math.min(scrollerRect.bottom, viewport.offsetTop + viewport.height)
      : scrollerRect.bottom;
    const fieldTop = field.top - shift;
    if (fieldTop < top || fieldTop + field.height > bottom) {
      const adjustment =
        fieldTop - top - ((bottom - top) / 2 - field.height / 2);
      const next = Math.max(
        0,
        Math.min(
          scroller.scrollHeight - scroller.clientHeight,
          scroller.scrollTop + adjustment,
        ),
      );
      shift += next - scroller.scrollTop;
      scroller.scrollTo({ top: next, behavior: "smooth" });
    }
    scroller = getScrollParent(scroller);
  }
}

// runs once the keyboard has resized the visual viewport (or right away when
// it is already open / the element raises none)
function afterKeyboard(target: Element, callback: () => void) {
  const viewport = window.visualViewport;
  const keyboardOpen = viewport && viewport.height < window.innerHeight;
  if (!viewport || keyboardOpen || !willOpenKeyboard(target)) {
    requestAnimationFrame(callback);
    return;
  }
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    viewport.removeEventListener("resize", run);
    callback();
  };
  viewport.addEventListener("resize", run);
  setTimeout(run, KEYBOARD_WAIT_MS);
}

/**
 * While held, stops iOS from panning the page when a field gets focus:
 * programmatic focus never scrolls the page (scrolls the field's own
 * scrollers instead), and a tap that moves focus into a text field is
 * re-run as programmatic focus. Returns the restore function.
 */
export function preventFocusPan(): () => void {
  const nativeFocus = HTMLElement.prototype.focus;
  // set while a focus() call runs: the blur it causes is not a tap, and the
  // caller's own options (e.g. preventScroll) must win
  let focusing = false;

  Reflect.defineProperty(HTMLElement.prototype, "focus", {
    configurable: true,
    writable: true,
    value(this: HTMLElement, options?: FocusOptions) {
      focusing = true;
      try {
        nativeFocus.call(this, { ...options, preventScroll: true });
      } finally {
        focusing = false;
      }
      if (options?.preventScroll) return;
      afterKeyboard(this, () => {
        if (document.activeElement === this) scrollIntoScrollers(this);
      });
    },
  });

  function onBlur(event: FocusEvent) {
    if (focusing) return;
    const next = event.relatedTarget;
    if (next instanceof HTMLElement && willOpenKeyboard(next)) {
      // re-focus programmatically so the override above does the scrolling
      next.focus();
    } else if (!next && event.target instanceof Element) {
      // keyboard "Done" drops focus to body; a later tap on the same field
      // would then focus from nothing (no blur to catch) and pan natively.
      // Park focus on the nearest focusable ancestor (e.g. the dialog).
      event.target.parentElement
        ?.closest<HTMLElement>("[tabindex]")
        ?.focus({ preventScroll: true });
    }
  }
  document.addEventListener("blur", onBlur, true);

  return () => {
    document.removeEventListener("blur", onBlur, true);
    Reflect.defineProperty(HTMLElement.prototype, "focus", {
      configurable: true,
      writable: true,
      value: nativeFocus,
    });
  };
}
