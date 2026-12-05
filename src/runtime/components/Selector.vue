<script setup lang="ts" generic="T extends object">
import {
  computed,
  nextTick,
  ref,
  toRef,
  toRefs,
  useAttrs,
  useId,
  useSlots,
  watch,
} from "vue";
import type { ControlProps } from "./ControlElement.vue";
import type { PopoverPresentation } from "./Popover.vue";
import { useControlTokens } from "../composables/useControlSize";
import { useListKeyboard } from "../composables/useListKeyboard";
import { useI18n } from "vue-i18n";
import { getFocusable } from "../utils/focusable";
import { isImeComposing } from "../utils/keyboard";

export type SelectableOption<T extends object = object> = string | T;

export interface SelectProps extends ControlProps {
  options: SelectableOption[];
  multiple?: boolean;
  field?: string;
  optionName?: string;
  placeholder?: string;
  /** `auto` = a full-width panel above the keyboard below 640px, else anchored */
  presentation?: PopoverPresentation;
}

const { t } = useI18n();
const listboxId = useId();

const props = withDefaults(defineProps<SelectProps>(), {
  field: "id",
  presentation: "auto",
});

const { field, optionName } = toRefs(props);
const resolvedPlaceholder = computed(
  () => props.placeholder ?? t("selector.placeholder"),
);

const modelValue = defineModel<
  SelectableOption | SelectableOption[] | null | undefined
>({
  required: true,
});

// Key to the object when option is not 'string'
const key = computed(() => field.value as Extract<keyof T, string>);
const label = computed(() => optionName.value as Extract<keyof T, string>);

const flatModalValue = computed(() => {
  if (!modelValue.value) return null;
  if (!props.multiple || !Array.isArray(modelValue.value))
    return typeof modelValue.value === "string"
      ? modelValue.value
      : (modelValue.value as T)[key.value];
  return modelValue.value.map((option) =>
    typeof option === "string" ? option : (option as T)[key.value],
  );
});

function toggleOption(option: SelectableOption, toggle: () => void) {
  if (props.multiple) {
    if (Array.isArray(modelValue.value)) {
      const index = modelValue.value.findIndex((opt) =>
        typeof option === "string"
          ? option === opt
          : opt[key.value] === (option as T)[key.value],
      );
      if (index > -1) {
        modelValue.value.splice(index, 1);
      } else {
        modelValue.value.push(option);
      }
    } else {
      modelValue.value = [option];
    }
  } else {
    modelValue.value = option;
    // should later be turned off with some additional interaction modes
    toggle();
  }
}

function isOptionSelected(option: SelectableOption): boolean {
  if (props.multiple) {
    const flatOption =
      typeof option === "string" ? option : (option as T)[key.value];
    return (
      Array.isArray(flatModalValue.value) &&
      (flatModalValue.value as string[]).includes(flatOption as string)
    );
  } else {
    if (typeof option === "string") return modelValue.value === option;
    return !!(
      flatModalValue.value && flatModalValue.value === (option as T)[key.value]
    );
  }
}

function getOptionLabel(option: SelectableOption | undefined): string {
  if (!option) return resolvedPlaceholder.value;
  if (typeof option === "string") return option;
  if (optionName.value) return String((option as T)[label.value]);
  return JSON.stringify(option);
}

function getOptionKey(option: SelectableOption): string | number {
  if (typeof option === "string") return option;
  return String((option as T)[key.value]);
}

const { tokens: controlTokens } = useControlTokens(toRef(props, "size"));

const controlProps = computed(() => {
  const {
    options: _options,
    multiple: _multiple,
    field: _field,
    optionName: _optionName,
    placeholder: _placeholder,
    presentation: _presentation,
    ...rest
  } = props;
  return rest;
});

const attrs = useAttrs();
const listboxLabel = computed(
  () =>
    props.label ||
    props.ariaLabel ||
    (attrs["aria-label"] as string | undefined) ||
    props.placeholder ||
    t("selector.placeholder"),
);

const selectorAttrs = computed(() => ({ getOptionKey, getOptionLabel }));

const popoverRef = ref<{
  $el?: Element;
  focusTrigger?: (position?: "first" | "last") => void;
  toggle?: (force?: boolean | null) => void;
} | null>(null);
const addonRef = ref<HTMLElement | null>(null);
const headerRef = ref<HTMLElement | null>(null);
// mounted only while the popover is open
const contentRef = ref<HTMLElement | null>(null);
const popoverToggleRef = ref<(force?: boolean | null) => void>(() => {});

const {
  highlightedIndex,
  listRef,
  onKeydown,
  reset: resetHighlight,
} = useListKeyboard({
  count: () => props.options.length,
  onSelect: (index) =>
    toggleOption(props.options[index]!, () => popoverToggleRef.value(false)),
  onOpen: () => {
    popoverToggleRef.value(true);
    resetHighlight();
  },
  onClose: () => popoverToggleRef.value(false),
  initialIndex: () => props.options.findIndex(isOptionSelected),
});

function getOptionId(index: number): string {
  return `${listboxId}-option-${index}`;
}

// the content only renders while open, so a highlight there is active
const activeOptionId = computed(() =>
  highlightedIndex.value >= 0 && highlightedIndex.value < props.options.length
    ? getOptionId(highlightedIndex.value)
    : undefined,
);

// A filtered list can drop the highlighted row; re-seed it while open.
// Compare keys, not the array: a parent that rebuilds the same options on
// every render must not reset the highlight after each multi-select pick.
watch(
  () => props.options.map(getOptionKey),
  (keys, previousKeys) => {
    if (!contentRef.value) return;
    const unchanged =
      keys.length === previousKeys.length &&
      keys.every((optionKey, index) => optionKey === previousKeys[index]);
    if (!unchanged) resetHighlight();
  },
);

// header and addon controls form one Tab sequence, header first
function getContentFocusables(): HTMLElement[] {
  return [...getFocusable(headerRef.value), ...getFocusable(addonRef.value)];
}

// With a header (e.g. a search field) filtering shrinks the list; keep the
// height it opened with so a popover flipped above the trigger does not jump.
// The list itself is the scroller, so header and addon stay outside it.
// A variable, so the stylesheet can cap the lock by the popover's room.
const slots = useSlots();
const contentLockStyle = ref<Record<string, string>>({});
watch(
  contentRef,
  (content) => {
    contentLockStyle.value = {};
    if (!content || !slots["options-header"]) return;
    contentLockStyle.value = {
      "--selector-height-lock": `${content.offsetHeight}px`,
    };
  },
  { flush: "post" },
);

function open() {
  const toggle = popoverRef.value?.toggle;
  if (!toggle) return;
  popoverToggleRef.value = toggle;
  toggle(true);
  resetHighlight();
}

defineExpose({ open });

const EDITABLE_KEY_ALLOWLIST = ["ArrowDown", "ArrowUp", "Escape"];

function isEventFromEditableElement(event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement | null;
  if (!target || target === event.currentTarget) return false;
  if (target.matches("input, textarea, select")) return true;
  return !!target.closest(
    "[contenteditable=''], [contenteditable='true'], [contenteditable='plaintext-only']",
  );
}

// Tab leaves the trigger from the trigger itself or from the last focusable
// inside a custom one (e.g. TaggableSelector's input); between several inner
// controls Tab stays native.
function isTriggerTabExit(event: KeyboardEvent): boolean {
  const trigger = event.currentTarget as HTMLElement | null;
  if (!trigger || event.target === trigger) return true;
  return event.target === getFocusable(trigger).at(-1);
}

// A pick by click keeps focus where it was (option mousedown is prevented).
// When that is a header/addon control, a closing single select unmounts it,
// so hand focus back to the trigger.
function onOptionClick(
  option: SelectableOption,
  toggle: (force?: boolean | null) => void,
) {
  const focusInContent = !!contentRef.value?.contains(document.activeElement);
  toggleOption(option, toggle);
  if (!props.multiple && focusInContent) popoverRef.value?.focusTrigger?.();
}

// A header/addon control that unmounts while focused (TaggableSelector's
// Create button once its option exists) drops focus to <body>, where Tab and
// Escape no longer reach the widget. Same handoff as onOptionClick: back to
// the trigger, the list stays open. Focus is read in the capture phase:
// browsers run microtasks (Vue's re-render) between listeners of a real
// click, so by the bubble phase the control can already be gone.
let clickStartedWithFocusInContent = false;

function onContentClickCapture() {
  clickStartedWithFocusInContent = !!contentRef.value?.contains(
    document.activeElement,
  );
}

function keepFocusInWidget() {
  if (!clickStartedWithFocusInContent) return;
  clickStartedWithFocusInContent = false;
  nextTick(() => {
    const active = document.activeElement;
    if (contentRef.value && (!active || active === document.body)) {
      popoverRef.value?.focusTrigger?.();
    }
  });
}

// Focus moving to an element outside the trigger and the dropdown (Tab or
// Shift+Tab off the widget, focusing another control) closes the list. No
// relatedTarget (window switch, a focused control unmounting, a click on
// nothing focusable) is left alone; clicks outside are the Popover's job.
function closeOnFocusLeave(event: FocusEvent) {
  const next = event.relatedTarget as Node | null;
  if (!next || !contentRef.value || contentRef.value.contains(next)) return;
  if (popoverRef.value?.$el?.contains(next)) return;
  popoverRef.value?.toggle?.(false);
}

function onTriggerKeydown(
  event: KeyboardEvent,
  toggle: (force?: boolean | null) => void,
  isOpen: boolean,
) {
  if (isImeComposing(event)) return;
  popoverToggleRef.value = toggle;
  // Tab from the open trigger enters the addon, which the popover teleports
  // away from the trigger's tab order
  if (
    event.key === "Tab" &&
    !event.shiftKey &&
    isOpen &&
    isTriggerTabExit(event)
  ) {
    const first = getContentFocusables()[0];
    if (first) {
      event.preventDefault();
      first.focus();
    }
    return;
  }
  if (isEventFromEditableElement(event)) {
    // a text field in a custom trigger (TaggableSelector's search) gets the
    // same Home/End rule as one in the dropdown
    if (event.key === "Home" || event.key === "End") {
      onTextFieldHomeEnd(event, event.target as HTMLElement, toggle, isOpen);
      return;
    }
    if (!EDITABLE_KEY_ALLOWLIST.includes(event.key)) return;
  }
  onKeydown(event, isOpen);
}

function isTextEntry(target: EventTarget | null): target is HTMLInputElement {
  return (
    target instanceof HTMLInputElement &&
    !["checkbox", "radio", "button", "submit", "reset"].includes(target.type)
  );
}

// Plain Home/End in a text field: with the list open, an empty field moves the
// highlight to the first/last option; otherwise they move the caret only.
// macOS never moves the caret on Home/End, it scrolls the nearest scroller
// (the list, or the page for a field in the trigger), so the default is
// stopped and the caret set here on every platform. Shift (extend the
// selection) and other modifiers keep the native behaviour.
function onTextFieldHomeEnd(
  event: KeyboardEvent,
  target: HTMLElement,
  toggle: (force?: boolean | null) => void,
  isOpen = true,
) {
  if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
  // selectionStart is null for inputs without a caret (number, date, …)
  if (!isTextEntry(target) || target.selectionStart === null) return;
  if (!target.value && isOpen) {
    popoverToggleRef.value = toggle;
    onKeydown(event, true);
    return;
  }
  event.preventDefault();
  const caret = event.key === "Home" ? 0 : target.value.length;
  target.setSelectionRange(caret, caret);
}

// Keys inside #options-header / #options-addon: Tab leaves back to the trigger without
// trapping, arrows and Enter in a text field drive the list highlight.
// Escape is left to the Popover, which closes and refocuses the trigger.
function onContentKeydown(
  event: KeyboardEvent,
  toggle: (force?: boolean | null) => void,
) {
  if (event.defaultPrevented || isImeComposing(event)) return;
  const target = event.target as HTMLElement;
  if (event.key === "Tab") {
    const focusables = getContentFocusables();
    if (event.shiftKey && target === focusables[0]) {
      event.preventDefault();
      popoverRef.value?.focusTrigger?.();
    } else if (!event.shiftKey && target === focusables.at(-1)) {
      // focus the trigger's last control (a custom trigger can hold several),
      // then let the browser's Tab move on past it
      toggle(false);
      popoverRef.value?.focusTrigger?.("last");
    }
    return;
  }
  if (target.matches("select, textarea")) return;
  if (event.key === "Home" || event.key === "End") {
    onTextFieldHomeEnd(event, target, toggle);
  } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    popoverToggleRef.value = toggle;
    onKeydown(event, true);
  } else if (event.key === "Enter" && isTextEntry(target)) {
    event.preventDefault();
    // a single select closes on pick; the focused addon control unmounts
    if (selectHighlightedOption(toggle) && !props.multiple) {
      popoverRef.value?.focusTrigger?.();
    }
  }
}

function createTriggerKeydownHandler(
  toggle: (force?: boolean | null) => void,
  isOpen: boolean,
) {
  return (event: KeyboardEvent) => onTriggerKeydown(event, toggle, isOpen);
}

function selectHighlightedOption(
  toggle: (force?: boolean | null) => void,
): boolean {
  popoverToggleRef.value = toggle;
  const highlightedOption = props.options[highlightedIndex.value];
  if (highlightedIndex.value < 0 || highlightedOption === undefined) {
    return false;
  }
  toggleOption(highlightedOption, () => toggle(false));
  return true;
}

function createSelectHighlightedHandler(
  toggle: (force?: boolean | null) => void,
) {
  return () => selectHighlightedOption(toggle);
}

// Opening the list seeds the roving highlight so it is keyboard-navigable
// from the first arrow press. This lives here — the one place that sees both
// the popover's open event and owns the highlight — so triggers just "open"
// and never touch the highlight themselves.
function triggerToggle(
  popoverToggle: (force?: boolean | null) => void,
  isOpen: boolean,
  force: boolean | null = null,
) {
  const willOpen = force === true || (force === null && !isOpen);
  popoverToggle(force);
  if (willOpen) resetHighlight();
}

function createTriggerToggle(
  popoverToggle: (force?: boolean | null) => void,
  isOpen: boolean,
) {
  return (force: boolean | null = null) =>
    triggerToggle(popoverToggle, isOpen, force);
}
</script>

<template>
  <orio-control-element v-slot="{ control }" v-bind="controlProps">
    <orio-popover
      ref="popoverRef"
      position="bottom-right"
      :offset="5"
      :presentation
      @focusout="closeOnFocusLeave"
    >
      <template #default="{ toggle, isOpen }">
        <slot
          name="trigger"
          :toggle="createTriggerToggle(toggle, isOpen)"
          :control
          :isOpen
          :listboxId
          :triggerKeydown="createTriggerKeydownHandler(toggle, isOpen)"
          :selectHighlighted="createSelectHighlightedHandler(toggle)"
          :attrs="$attrs"
          v-bind="selectorAttrs"
        >
          <button
            v-bind="{ ...$attrs, ...control }"
            type="button"
            class="selector-trigger"
            aria-haspopup="listbox"
            :aria-expanded="isOpen"
            @click="triggerToggle(toggle, isOpen)"
            @keydown="onTriggerKeydown($event, toggle, isOpen)"
          >
            <slot
              name="trigger-content"
              :toggle
              v-bind="selectorAttrs"
              :attrs="$attrs"
            >
              <div class="trigger-content">
                <slot
                  name="trigger-label"
                  :toggle
                  v-bind="selectorAttrs"
                  :attrs="$attrs"
                >
                  <template v-if="!props.multiple">
                    {{ getOptionLabel(modelValue as T) }}
                  </template>
                  <template v-else-if="Array.isArray(modelValue)">
                    <span>
                      {{
                        t("selector.selected", { count: modelValue!.length })
                      }}
                    </span>
                  </template>
                </slot>
              </div>
              <orio-icon name="chevron-down" />
            </slot>
          </button>
        </slot>
      </template>

      <template #content="{ toggle }">
        <div
          ref="contentRef"
          class="selector-content"
          :style="[controlTokens, contentLockStyle]"
          @keydown="onContentKeydown($event, toggle)"
          @click.capture="onContentClickCapture"
          @click="keepFocusInWidget"
          @focusout="closeOnFocusLeave"
        >
          <div
            v-if="$slots['options-header']"
            ref="headerRef"
            class="selector-options-header"
          >
            <slot
              name="options-header"
              :toggle
              :listboxId
              :activeOptionId
              :highlightedIndex
            />
          </div>
          <!-- mousedown.prevent: a pick keeps focus on the trigger or header
               field, so arrows and Escape keep working after a mouse click -->
          <ul
            v-if="options.length"
            :id="listboxId"
            ref="listRef"
            role="listbox"
            :aria-label="listboxLabel"
            :aria-multiselectable="multiple || undefined"
            @mousedown.prevent
          >
            <orio-list-item
              v-for="(option, index) in options"
              :id="getOptionId(index)"
              :key="getOptionKey(option)"
              :tabindex="-1"
              :selectable="multiple"
              :selected="isOptionSelected(option)"
              role="option"
              :aria-selected="isOptionSelected(option)"
              :class="{ highlighted: index === highlightedIndex }"
              @click="onOptionClick(option, toggle)"
              @mouseenter="highlightedIndex = index"
            >
              <slot
                name="option"
                :option
                :toggle
                :selected="isOptionSelected(option)"
                v-bind="selectorAttrs"
              >
                {{ getOptionLabel(option) }}
              </slot>
            </orio-list-item>
          </ul>
          <slot v-else name="no-options">
            <orio-empty-state :title="t('selector.noOptions')" size="small" />
          </slot>
          <div ref="addonRef"><slot name="options-addon" /></div>
        </div>
      </template>
    </orio-popover>
  </orio-control-element>
</template>

<style lang="scss" scoped>
.selector-trigger {
  width: 100%;
  z-index: 1;
  min-height: 1.5rem;
  user-select: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;

  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--control-radius);
  padding: var(--control-py) var(--control-px);
  color: var(--color-text);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background-color 0.2s ease;

  &:not(:disabled):hover {
    border-color: var(--color-accent);
    background-color: var(--color-surface); /* subtle lift */
  }

  &:not(:disabled):focus-within {
    border-color: var(--color-accent);
    box-shadow: 0 0 0 2px var(--color-surface);
  }

  .icon {
    color: var(--color-muted);
    transition: color 0.2s ease;
  }

  &:not(:disabled):hover .icon {
    color: var(--color-accent);
  }

  // same look as a disabled Input: surface fill, muted text, no hover/focus change
  &:disabled {
    background-color: var(--color-surface);
    color: var(--color-muted);
    cursor: not-allowed;
  }
}

.selector-content {
  // Popover's room for the panel minus the margin above: with the keyboard up
  // the list scrolls instead of running behind it, the height lock included
  --selector-max-height: calc(var(--orio-popover-max-height, 100vh) - 0.25rem);
  min-width: 15rem;
  max-height: min(20rem, var(--selector-max-height));
  min-height: min(var(--selector-height-lock, 0px), var(--selector-max-height));
  overflow: auto;
  // the list scrolls on its own; header and addon stay pinned around it
  display: flex;
  flex-direction: column;

  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--control-radius);
  margin-top: 0.25rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);

  > * {
    flex: none;
  }

  > ul {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    list-style: none;
    padding: 0;
    margin: 0;

    :deep(.list-item) {
      padding: var(--control-py) var(--control-px);
      cursor: pointer;

      &.highlighted:not(.selected) {
        background-color: var(--color-surface);
      }
    }
  }
}

// phone panel (Popover `presentation="panel"`): a sheet resting on the
// keyboard, search on top, list below; the popover sets width and bottom
:global(.popover[data-presentation="panel"] > .selector-content) {
  --selector-max-height: var(--orio-popover-max-height, 60vh);
  min-width: 0;
  max-height: var(--selector-max-height);
  margin-top: 0;
  border-bottom: 0;
  border-radius: var(--border-radius-lg) var(--border-radius-lg) 0 0;
  padding-bottom: var(--orio-popover-safe-area-bottom, 0px);
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.08);
}

.trigger-content {
  width: 100%;
}

:deep(.popover) {
  width: 100%;
}
</style>
