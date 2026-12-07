---
kind: component
category: Form inputs
purpose: searchable select, filterable dropdown, select with search, combobox search in list, single or multi-select
short: Selector with a pinned fuzzy-search field inside the dropdown; trigger keeps showing the selection, type-ahead opens the search
invariants: true
---

# SearchableSelector — agent-only invariants

`<orio-searchable-selector>` wraps `<orio-selector>` and renders a search
`<input role="combobox">` in its `#options-header` slot. The trigger is the
plain Selector button (shows the selection, not the search text). Read
`Selector.md` for the underlying contract — props, `v-model`, slots and
keyboard are Selector's.

## Invariants

- **Same props and `v-model` as Selector** (single and `multiple`), plus
  `v-model:search` (string, default `""`) and `autofocus` (boolean, default
  `false`; kept off the trigger). The list shows the filtered
  options, not the raw `options`.
- **`optionName` is read once at setup.** Fuse keys (`[optionName]`,
  threshold `0.3`, via `utils/option-search`) are fixed — changing
  `optionName` at runtime does nothing to search.
- **Object options without `optionName` match nothing on a non-empty
  search** (the search key is `""`). An empty search still lists them all
  (rendered as JSON, the usual Selector bug). Always pass `option-name` for
  objects. String options are matched directly.
- **The search clears whenever the list closes** (pick in single-select,
  Escape, click outside, Tab out). Multi-select keeps the search after a
  pick and stays open.
- **Focus on open depends on how it opened.** Enter/Space/arrows on the
  closed trigger and type-ahead always focus the search. A click/tap focuses
  it only with `autofocus`; otherwise focus stays on the trigger (no phone
  keyboard over the list) and Selector's trigger keys apply: arrows move the
  highlight, Enter picks, Escape closes (search cleared). Detection: the
  `$attrs` keydown on the trigger arms a flag for those keys while closed
  (arrows only from a text field in a custom trigger, matching Selector);
  the search-ref watch reads and resets it on every open/close. A key that
  doesn't open the list clears the flag one task later (`setTimeout`, not
  `nextTick`: the `$attrs` listener runs before Selector's, so a microtask
  would check before the open is even queued — that shipped in 1.41.0 and
  broke keyboard-open focus). A custom
  `#trigger` that drops `attrs` loses keyboard-open focus too.
- **Type-ahead:** a printable key (no Ctrl/Meta/Alt, not Space) on the
  focused trigger opens the list, focuses the search and sets it to that
  character. Disabled → no open, no type-ahead. The listener rides on
  `$attrs`: a custom `#trigger` must spread the `attrs` slot prop onto its
  focusable element (`v-bind="attrs"`), or type-ahead does nothing.
- **Escape in the search:** non-empty → clears it, list stays open; empty →
  closes and refocuses the trigger.
- **Home/End in the search:** empty → highlight first/last option; with
  text → caret to start/end only, the list does not scroll (Selector
  handles it; Shift+Home/End select natively).
- **`#options-header` is owned by the component** (it holds the search
  field) and is never forwarded. Every other Selector slot is forwarded
  (`#trigger`, `#trigger-content`, `#trigger-label`, `#option`,
  `#options-addon`, `#no-options`). The default `#no-options` shows
  `searchableSelector.noMatches` while searching, else `selector.noOptions`.
- **a11y:** the search input has `aria-autocomplete="list"`,
  `aria-activedescendant` (absent when nothing is highlighted) and an i18n
  accessible name. **When nothing matches** the `ul[role=listbox]` is not
  rendered, so the input drops `aria-controls` and reports
  `aria-expanded="false"` (an expanded combobox must name its popup; axe
  `aria-required-attr`); with matches it is `aria-expanded="true"` +
  `aria-controls` = the listbox id.
- **Mouse picks keep focus in the search** (Selector prevents default on
  listbox `mousedown`), so arrows/Escape keep working after a click.

## Gotchas

- **Height is locked while open.** Selector locks `.selector-content`
  `min-height` to its size at open (because `#options-header` is present),
  so filtering does not shrink the popover. Reset on close. The lock is
  capped by the popover's room, so the keyboard shrinking the visible area
  shrinks the panel (list scrolls).
- **Phones get a panel, not a dropdown.** `presentation` (Selector's,
  default `"auto"`) is forwarded: below 640px a full-width panel resting
  on the keyboard, search on top. Pass `presentation="anchored"` to opt out.
- **No server/async search, no debounce, no match highlighting.** For
  remote filtering, use `<orio-selector>` with your own `#options-header`
  input and pass the fetched list to `:options`.
- **The search is not inside the trigger.** For a chip trigger with an
  inline search and create flow, use `<orio-taggable-selector>`.

## i18n keys

`searchableSelector.searchPlaceholder` (placeholder + aria-label),
`searchableSelector.noMatches` — present in `en.json` and `uk.json`. Also
uses Selector's `selector.*` keys.

## Quick reference

```vue
<script setup>
import { ref } from "vue";

const languages = ref([]);
const languageOptions = [
  { id: "ts", name: "TypeScript" },
  { id: "js", name: "JavaScript" },
  { id: "py", name: "Python" },
  { id: "go", name: "Go" },
  { id: "rs", name: "Rust" },
  { id: "kt", name: "Kotlin" },
  { id: "swift", name: "Swift" },
  { id: "rb", name: "Ruby" },
];
const languageSearch = ref("");
</script>

<template>
  <orio-searchable-selector
    v-model="languages"
    v-model:search="languageSearch"
    :options="languageOptions"
    multiple
    field="id"
    option-name="name"
    label="Languages"
    placeholder="Select languages"
  />
</template>
```

Source: `docs/components/searchable-selector.md` ("Multi-select with
objects" demo). The single-select string demo is on the same page.

## Related

- `<orio-selector>` — base; plain list without search, and the
  `#options-header` slot this component fills.
- `<orio-taggable-selector>` — multi-select with chips and search in the
  trigger, plus create.
- Public API reference: `docs/components/searchable-selector.md`.
