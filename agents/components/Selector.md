---
kind: component
category: Form inputs
purpose: select, dropdown, combobox, listbox picker, single or multi-select
short: button-triggered listbox in a popover; supports single and multi-select with string or object options
invariants: true
---

# Selector — agent-only invariants

`<orio-selector>` is a button-triggered listbox rendered inside an
`<orio-popover>`. It is **not** a `<select>` element and **not** a
combobox — there is no text input or filter. For free-text + filter,
combine with `useFuzzySearch` and slot `#options-addon`. Generic over
`T extends object`.

## Invariants

- **`options` accepts `string` or object items** (typed
  `SelectableOption<T> = string | T`). Mixing is allowed but uncommon —
  treat the array as homogenous.
- **For object options, set `field`** (defaults to `"id"`) to the
  uniqueness key, and **`optionName`** to the display label key. Without
  `optionName`, objects render as `JSON.stringify(option)` — visible bug.
- **v-model is required.** Type: `SelectableOption | SelectableOption[] |
null | undefined`. Single-select binds the option (or its primitive);
  multi-select binds an array.
- **`multiple: true` mutates the bound array in place** via
  `modelValue.value.splice(...)` / `modelValue.value.push(...)`. The bound
  ref must be a writable array — a deep `readonly` v-model blocks those
  mutations: Vue warns in dev (`Set operation on key … failed: target is
readonly`) and fails silently in prod, so the selection won't update.
- **Single-select closes the popover on choice**; multi-select keeps it
  open. Wire your own close on multi-select via the `option` slot
  `toggle` prop if needed.
- **Built on `<orio-popover>` with `position="bottom-right"` offset 5**.
  Same teleport/scroll/auto-flip caveats apply.
- **`presentation` (default `"auto"`) is forwarded to the Popover.** Below
  640px (resolved on open) the list is a full-width panel resting on the
  visible bottom (the keyboard top), max 60% of the visible height; the
  panel look (top corners, no bottom border, safe-area padding) is a
  `:global(.popover[data-presentation="panel"] > .selector-content)` rule.
  `"anchored"` opts out. TaggableSelector pins `"anchored"` (prop omitted
  from its type).
- **`.selector-content` caps itself by `--orio-popover-max-height`**
  (`--selector-max-height` = it minus the 0.25rem margin): `max-height:
min(20rem, …)` and the header height lock is `min(--selector-height-lock,
…)`. The lock is an inline CSS variable, not `min-height`, because
  `min-height` beats `max-height`: a literal lock would push the panel
  behind the iOS keyboard (T4).
- **Built on `<orio-list-item>` rows** with `role="option"` and
  `aria-selected`. Listbox itself has `role="listbox"` and
  `aria-multiselectable` when `multiple` is set.
- **Keyboard via `useListKeyboard`**: arrow-down opens (or moves
  highlight), Enter selects, Esc closes. `popoverToggleRef` is captured
  lazily from the trigger slot — the first keydown after mount may
  no-op if the popover hasn't initialized; subsequent keys work.
- **Focus leaving the widget closes the list.** A `focusout` on the
  Popover root (trigger) and on `.selector-content` closes when
  `relatedTarget` is outside both (native Tab/Shift+Tab off the trigger,
  focusing another control). A null `relatedTarget` (window switch, a
  focused control unmounting, click on nothing focusable) is ignored —
  click outside stays the Popover's `onClickOutside`.
- **Mouse picks never move focus.** The listbox prevents default on
  `mousedown`, so clicking an option leaves focus where it was — the
  trigger, a `#trigger` input, or an `#options-header` search field — and
  arrows/Escape keep working after a click (multi-select stays open).
  Interactive controls inside an `#option` slot therefore cannot take focus
  by mouse; put them in `#options-header`/`#options-addon` instead.
  Option rows get `tabindex="-1"` (ListItem's `selectable` would make them
  tab stops): the highlight is `aria-activedescendant`-driven, so Tab from a
  header field goes straight to the addon.
- **IME:** keydowns during composition (`isComposing`, or keyCode 229 for
  Safari's committing Enter) are ignored by trigger/content handlers and by
  Popover's Escape (`utils/keyboard.ts` `isImeComposing`), so Enter commits
  the composition instead of selecting and Escape cancels it instead of
  closing.
- **i18n keys are required.** The component calls `useI18n()` and
  references `selector.placeholder`, `selector.selected` ({count}), and
  `selector.noOptions`. Consumers must have these keys in their locale
  files.
- **Fallthrough attrs reach the default trigger button.** The button
  binds `{ ...$attrs, ...control }` (same order as Input and Button), so
  `data-*`, `title`, `aria-describedby` etc. land on the `<button>` and
  `control` always wins on conflicts. `class`/`style` additionally reach
  the `.control` wrapper — ControlElement has `inheritAttrs: false` and
  renders `$attrs.class` / `$attrs.style` itself — so a class passed to
  `<orio-selector>` appears in both places.
- **A custom `#trigger` replaces the button, so it must bind attrs
  itself.** The slot exposes `attrs` (the raw `$attrs` bag) alongside
  `control`; spread `{ ...attrs, ...control }` on your root element, the
  way TaggableSelector does. Without that, `data-*`/`title` are dropped.
- **`useControlTokens(size)`** injects CSS vars (`--control-py`,
  `--control-px`, etc.) onto the popover content — size prop on the
  Selector flows through to dropdown padding.

## Slots

- `#trigger` — replaces the entire button. Receives `{ toggle, control,
isOpen, listboxId, triggerKeydown, selectHighlighted, getOptionKey,
getOptionLabel, attrs }`. `listboxId` is the unique (`useId`) id set on the
  `ul[role=listbox]`; put it on a custom combobox's `aria-controls`.
  Wire `triggerKeydown` onto your element's `@keydown` to reuse the roving
  list navigation (arrows/Home/End/Enter/Escape); it skips typing keys when
  the event comes from an inner `<input>`/editable (only
  ArrowUp/ArrowDown/Escape pass through, plus Tab from the trigger's last
  focusable into the open addon; plain Home/End in an inner text `<input>`
  follow the addon text-field rule below — open + empty → highlight
  first/last, otherwise caret only via `setSelectionRange`, so macOS never
  scrolls the page). **`toggle` seeds the highlight
  itself** — opening the list (`toggle(true)`, or `toggle()` from a closed
  state) resets the roving highlight to the selected/first item, so a custom
  trigger just opens and never manages the highlight. `selectHighlighted()`
  toggles the currently highlighted option (returns `false` if none).
- `#trigger-content` — replaces the _inside_ of the default button.
  Receives `{ toggle, getOptionKey, getOptionLabel, attrs }`. Use to
  customize the label/chevron without rebuilding the button shell.
- `#trigger-label` — replaces only the label text. Receives same props.
  Use to render tags for multi-select instead of "N selected".
- `#option` — replaces each row's content. Receives `{ option, toggle,
selected, getOptionKey, getOptionLabel }`.
- `#no-options` — replaces the default `<orio-empty-state>` when
  `options.length === 0`.
- `#options-header` — content rendered **before** the list inside
  `.selector-content`, pinned outside the list's scroll area (e.g. a search input). The `ul` is the scroller; header and addon never scroll.
  Receives `{ toggle, listboxId, activeOptionId, highlightedIndex }`.
  `activeOptionId` is the highlighted option's id or `undefined` — put it on
  a search `role="combobox"` input's `aria-activedescendant`. Its wrapper
  (`.selector-options-header`) only renders when the slot is passed. Keys:
  same as `#options-addon`; header + addon focusables are **one** Tab
  sequence (header first): Tab from the trigger lands on the first header
  control, Shift+Tab from it returns to the trigger, Tab past the last addon
  control closes. With the slot present, `.selector-content` locks its
  `min-height` to the height measured at open; it resets on close. Without the slot, nothing is locked.
- `#options-addon` — extra content rendered **after** the list (e.g. a
  "create new" button, a search input). Keyboard: Tab from the open trigger
  (built-in or `triggerKeydown`) focuses its first focusable — from a custom
  trigger only when Tab comes from the trigger element itself or its **last**
  inner focusable (e.g. TaggableSelector's input); Tab between several inner
  controls stays native; ArrowUp/Down
  in it move the list highlight and Enter in a text `<input>` selects it;
  plain Home/End in a text `<input>` move the highlight to first/last while
  the field is empty, otherwise they are `preventDefault`ed and move the
  caret via `setSelectionRange` (macOS Chrome maps Home/End to "scroll the
  nearest scroller", i.e. the list, and never moves the caret); Shift or
  other modified Home/End, Space and letters stay native; Shift+Tab from its first
  control returns to the trigger; Tab past its last control closes, focuses
  the trigger's **last** focusable (`focusTrigger("last")`) and continues
  after the whole trigger (no trap); Escape closes and refocuses the
  trigger (Popover). No focusable content means Tab behaves as before.
  A header/addon control that unmounts while focused after a click (e.g.
  TaggableSelector's Create button once the option exists) hands focus back
  to the trigger (`focusTrigger`) with the list still open. Focus is read in
  a `click` **capture** listener: a real click runs microtasks (Vue's
  re-render) between listeners, so the control is already gone by bubble.

## Option ids, highlight and `open()`

- **Every option `<li>` has `id="${listboxId}-option-${index}"`** — unique
  per Selector (`useId`), index-based, so ids follow the current `options`
  array, not the option identity.
- **Changing `options` while open re-seeds the highlight** (only when the option keys change — a rebuilt array with the same keys is ignored) to the selected option in the new list, else 0, else -1 when empty
  (Enter is then a no-op). Changes while closed are ignored; the next open
  seeds it anyway. Every seed (open, `open()`, re-seed) scrolls the
  highlighted row to the vertical center of `.selector-content` (below the
  header) without scrolling the page; arrow keys scroll it `nearest`.
- **`defineExpose({ open })`** — `selectorRef.open()` opens the popover (via
  Popover's exposed `toggle`) and seeds the highlight. No-op before mount.

## Gotchas

- **No built-in search.** For filterable selectors, render a search input
  in `#options-header` (pinned, height-locked) or `#options-addon` and pass
  a filtered array to `:options`.
- **Multi-select trigger shows "N selected" by default.** Override via
  `#trigger-label` for display-only chips; removable chips need a custom
  `#trigger` (see Quick reference). No slot
  exposes a selection-toggle function: to remove a chip you mutate the
  `v-model` array yourself (e.g. splice the option out). The `toggle` prop
  on the `#option`/`#content` slots only opens/closes the popover — it does
  not add or remove a selection.
- **String options bypass `field`/`optionName`.** Selection equality is
  `===`. Object options compare via `field`.
- **`placeholder` falls back to `t("selector.placeholder")`**. Pass an
  explicit `placeholder` to override per-instance; do not assume English.
- **`controlProps` strip is exhaustive** — `options`, `multiple`,
  `field`, `optionName`, `placeholder`, `presentation` never reach the ControlElement
  wrapper. Adding new selector-specific props requires adding them to the
  strip list.
- **Trigger is a `<button>`**, not a real `<select>`. Form serialization
  and native submission do not include the value — handle submit
  manually.

## Quick reference — single-select with object options

```vue
<script setup lang="ts">
interface Country {
  id: string;
  name: string;
}
const countries: Country[] = [
  { id: "uk", name: "United Kingdom" },
  { id: "fi", name: "Finland" },
];
const country = defineModel<Country | null>({ default: null });
</script>

<template>
  <orio-selector
    v-model="country"
    :options="countries"
    field="id"
    option-name="name"
    :label="$t('settings.country')"
  />
</template>
```

## Quick reference — multi-select with tag chips

Use a custom `#trigger` holding `<orio-tag removable @remove>` chips. The
tag's remove button stops its own click and Enter/Space, so it never toggles
the list or reaches `triggerKeydown` (Escape still bubbles and closes it). Put `listboxId` on `aria-controls`, honour
`control.disabled`, and keep the consumer's `tabindex` (`control.tabindex`).
Removal reassigns the bound array; the demo's `removeTag` then moves focus to
the next chip's remove button, else the previous, else the trigger (via a
template ref on the trigger).

```vue
<template>
  <orio-selector
    v-model="selectedTags"
    :options="tagItems"
    multiple
    field="id"
    option-name="label"
    placeholder="Select tags"
    aria-label="Select tags"
  >
    <template
      #trigger="{
        toggle,
        control,
        attrs,
        isOpen,
        listboxId,
        triggerKeydown,
        getOptionKey,
        getOptionLabel,
      }"
    >
      <div
        ref="tagsTrigger"
        v-bind="{ ...attrs, ...control }"
        class="demo-tags-trigger"
        role="combobox"
        :tabindex="control.disabled ? undefined : (control.tabindex ?? 0)"
        :aria-disabled="control.disabled || undefined"
        aria-haspopup="listbox"
        :aria-expanded="isOpen"
        :aria-controls="listboxId"
        @click="!control.disabled && toggle()"
        @keydown="!control.disabled && triggerKeydown($event)"
      >
        <span v-if="!selectedTags.length" class="demo-tags-placeholder">{{
          getOptionLabel(undefined)
        }}</span>
        <orio-tag
          v-for="tag in selectedTags"
          :key="getOptionKey(tag)"
          :text="getOptionLabel(tag)"
          :removable="!control.disabled"
          @remove="removeTag(tag)"
        />
        <orio-icon name="chevron-down" class="demo-tags-chevron" />
      </div>
    </template>
  </orio-selector>
</template>

<script setup>
import { nextTick, ref } from "vue";
const tagItems = [
  { id: 1, label: "Urgent" },
  { id: 2, label: "Billing" },
  { id: 3, label: "Bug" },
  { id: 4, label: "Feature" },
  { id: 5, label: "Docs" },
];
const selectedTags = ref([]);
const tagsTrigger = ref(null);
async function removeTag(tag) {
  const index = selectedTags.value.findIndex((item) => item.id === tag.id);
  selectedTags.value = selectedTags.value.filter((item) => item.id !== tag.id);
  await nextTick();
  const buttons = tagsTrigger.value.querySelectorAll("button");
  const next = buttons[index] ?? buttons[index - 1] ?? tagsTrigger.value;
  next.focus();
}
</script>
```

Source: `docs/components/selector.md` ("Multi-select with tag chips"); the
demo also holds the scoped `.demo-tags-*` styles.

## Related

- `<orio-taggable-selector>` — pre-built multi-select with tag chips.
- `<orio-searchable-selector>` — pre-built Selector with a fuzzy search field in `#options-header`.
- `<orio-list-item>` — the row primitive used inside the listbox.
- `useListKeyboard` — keyboard nav composable.
- `useFuzzySearch` — pair with `#options-header`/`#options-addon` for a search filter.
- Public API reference: `docs/components/selector.md`.
