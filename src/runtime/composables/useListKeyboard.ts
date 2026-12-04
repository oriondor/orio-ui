import { type Ref, ref, nextTick } from "vue";

export interface ListKeyboardOptions {
  /** Total number of items in the list */
  count: () => number;
  /** Called when an item is confirmed (Enter/Space) */
  onSelect: (index: number) => void;
  /** Called to open the list (ArrowDown/ArrowUp/Enter/Space when closed) */
  onOpen?: () => void;
  /** Called to close the list (Escape) */
  onClose?: () => void;
  /** Find the index of the initially highlighted item (e.g. currently selected) */
  initialIndex?: () => number;
}

export function useListKeyboard(options: ListKeyboardOptions) {
  const highlightedIndex = ref(-1);
  const listRef: Ref<HTMLElement | null> = ref(null);

  function getHighlightedItem(): HTMLElement | undefined {
    if (highlightedIndex.value < 0) return undefined;
    return listRef.value?.children[highlightedIndex.value] as
      | HTMLElement
      | undefined;
  }

  function scrollIntoView() {
    getHighlightedItem()?.scrollIntoView({ block: "nearest" });
  }

  // First ancestor (or the list itself) that clips its overflow: the list's
  // own scroll container. Page-level scrollers are never reached because the
  // walk stops at <body>.
  function getScrollContainer(element: HTMLElement): HTMLElement | null {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const { overflowY } = getComputedStyle(current);
      if (/auto|scroll|hidden/.test(overflowY)) return current;
      current = current.parentElement;
    }
    return null;
  }

  // scrollIntoView({ block: "center" }) also scrolls the window and every
  // scrollable ancestor; its `container: "nearest"` option is Chromium-only.
  // Set scrollTop on the list's own scroll container instead.
  function scrollToCenter() {
    const item = getHighlightedItem();
    const list = listRef.value;
    if (!item || !list) return;
    const container = getScrollContainer(list);
    if (!container) return;

    // Same box as native block: "center": the container's scroll-padding
    // shrinks the visible area, the item's scroll-margin grows the item.
    const containerStyle = getComputedStyle(container);
    const itemStyle = getComputedStyle(item);
    const paddingTop = parseFloat(containerStyle.scrollPaddingTop) || 0;
    const paddingBottom = parseFloat(containerStyle.scrollPaddingBottom) || 0;
    const marginTop = parseFloat(itemStyle.scrollMarginTop) || 0;
    const marginBottom = parseFloat(itemStyle.scrollMarginBottom) || 0;
    const visibleHeight = container.clientHeight - paddingTop - paddingBottom;

    const itemRect = item.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const itemBoxTop =
      itemRect.top -
      containerRect.top -
      container.clientTop +
      container.scrollTop -
      marginTop;
    const itemBoxHeight = itemRect.height + marginTop + marginBottom;

    // the browser clamps to [0, scrollHeight - clientHeight]
    container.scrollTop =
      itemBoxTop - paddingTop - (visibleHeight - itemBoxHeight) / 2;
  }

  function highlight(index: number) {
    const count = options.count();
    if (count === 0) return;
    highlightedIndex.value = Math.max(0, Math.min(index, count - 1));
    scrollIntoView();
  }

  function reset() {
    // Nothing to highlight in an empty list, and index 0 would make Enter
    // "select" an option that does not exist.
    if (options.count() === 0) {
      highlightedIndex.value = -1;
      return;
    }

    const initial = options.initialIndex?.() ?? 0;
    highlightedIndex.value = Math.max(initial, 0);
    nextTick(scrollToCenter);
  }

  const keyActions: Record<string, (isOpen: boolean) => void> = {
    ArrowDown(isOpen) {
      if (!isOpen) return options.onOpen?.();
      highlight(highlightedIndex.value + 1);
    },
    ArrowUp(isOpen) {
      if (!isOpen) return options.onOpen?.();
      highlight(highlightedIndex.value - 1);
    },
    Home(isOpen) {
      if (!isOpen) return;
      highlight(0);
    },
    End(isOpen) {
      if (!isOpen) return;
      highlight(options.count() - 1);
    },
    Enter(isOpen) {
      if (!isOpen) return options.onOpen?.();
      if (highlightedIndex.value >= 0) options.onSelect(highlightedIndex.value);
    },
    " "(isOpen) {
      if (!isOpen) return options.onOpen?.();
      if (highlightedIndex.value >= 0) options.onSelect(highlightedIndex.value);
    },
    Escape() {
      highlightedIndex.value = -1;
      options.onClose?.();
    },
  };

  function onKeydown(e: KeyboardEvent, isOpen: boolean) {
    const action = keyActions[e.key];
    if (!action) return;
    // closed list leaves Esc to the parent (e.g. a modal closing itself)
    if (e.key === "Escape" && !isOpen) return;
    e.preventDefault();
    action(isOpen);
  }

  return { highlightedIndex, listRef, onKeydown, reset };
}
