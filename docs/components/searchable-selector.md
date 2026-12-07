# Searchable Selector

A [Selector](/components/selector) with a fuzzy search field inside the dropdown. The trigger stays the regular Selector button showing the current selection; the search field sits above the list and stays pinned while the list scrolls. Single- and multi-select, string or object options.

## Live Demo

<script setup>
import { ref } from 'vue'

const country = ref(null)
const countries = [
  'Austria', 'Belgium', 'Croatia', 'Czechia', 'Denmark', 'Estonia',
  'Finland', 'France', 'Germany', 'Ireland', 'Italy', 'Latvia',
  'Lithuania', 'Netherlands', 'Poland', 'Portugal', 'Spain', 'Sweden',
  'Ukraine', 'United Kingdom'
]

const languages = ref([])
const languageOptions = [
  { id: 'ts', name: 'TypeScript' },
  { id: 'js', name: 'JavaScript' },
  { id: 'py', name: 'Python' },
  { id: 'go', name: 'Go' },
  { id: 'rs', name: 'Rust' },
  { id: 'kt', name: 'Kotlin' },
  { id: 'swift', name: 'Swift' },
  { id: 'rb', name: 'Ruby' }
]
const languageSearch = ref('')
</script>

### Single-select with strings

<div class="demo-container">
  <orio-searchable-selector
    v-model="country"
    :options="countries"
    label="Country"
    placeholder="Select a country"
  />

  <div class="demo-output">
    <strong>Selected:</strong> {{ country ?? 'None' }}
  </div>
</div>

### Multi-select with objects

Object options need `option-name` — it is both the visible label and the search key.

<div class="demo-container">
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

  <div class="demo-output">
    <strong>Selected:</strong> {{ languages.length ? languages.map(l => l.name).join(', ') : 'None' }}
    <br />
    <strong>Search:</strong> {{ languageSearch || '(empty)' }}
  </div>
</div>

## Usage

### Single-select with strings

```vue
<script setup>
import { ref } from "vue";

const country = ref(null);
const countries = [
  "Austria", "Belgium", "Croatia", "Czechia", "Denmark", "Estonia",
  "Finland", "France", "Germany", "Ireland", "Italy", "Latvia",
  "Lithuania", "Netherlands", "Poland", "Portugal", "Spain", "Sweden",
  "Ukraine", "United Kingdom",
];
</script>

<template>
  <orio-searchable-selector
    v-model="country"
    :options="countries"
    label="Country"
    placeholder="Select a country"
  />
</template>
```

### Multi-select with objects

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

## How It Works

SearchableSelector wraps [Selector](/components/selector) and renders a search `<input>` in its `#options-header` slot. Typing fuzzy-filters the options (Fuse.js, keyed on `optionName`, threshold `0.3`; string options are matched directly). An empty search shows every option in its original order. The search clears whenever the list closes.

Single-select closes on a pick. Multi-select stays open and keeps the search, so you can pick several matches in a row. Clicking an option with the mouse leaves focus in the search field.

While the list is open its height is locked to the height it opened with, so filtering does not shrink the popover (no jump when it is flipped above the trigger).

::: tip Mobile keyboards
A click or tap opens the list with focus left on the trigger, so phones do not pop the on-screen keyboard over the list; tapping the search field focuses it as usual. Pass `autofocus` to focus the search on every open (the old behaviour). Opening from the keyboard (or by typing on the trigger) always focuses the search. Below 640px the list opens as a full-width panel resting on the keyboard, so the search and the first rows stay visible while you type. For short lists that need no search, use a plain [Selector](/components/selector).
:::

## Keyboard

| Key | Where | Action |
| --- | ----- | ------ |
| <kbd>Enter</kbd> / <kbd>Space</kbd> / <kbd>↓</kbd> / <kbd>↑</kbd> | Trigger (closed) | Open the list and focus the search field (regardless of `autofocus`). |
| <kbd>↓</kbd> / <kbd>↑</kbd>, <kbd>Enter</kbd>, <kbd>Esc</kbd> | Trigger (opened by click without `autofocus`) | Move the highlight, select it, close — the same as plain [Selector](/components/selector). Closing clears the search. |
| Any printable character except <kbd>Space</kbd>, without <kbd>Ctrl</kbd> / <kbd>⌘</kbd> / <kbd>Alt</kbd> | Trigger | Open the list (if closed), focus the search and start it with that character. <kbd>Space</kbd> only opens the list; nothing is typed. |
| <kbd>↓</kbd> / <kbd>↑</kbd> | Search | Move the highlighted option. |
| <kbd>Enter</kbd> | Search | Select the highlighted option. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Search | Empty search: highlight the first / last option. With text: move the caret to the start / end (the list does not scroll). |
| <kbd>Esc</kbd> | Search | Clear the search if it has text; otherwise close and return focus to the trigger. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | Search | Leave the list (see [Selector](/components/selector) for the Tab order with `#options-addon`). |

<kbd>Space</kbd>, letters and <kbd>Shift</kbd>+<kbd>Home</kbd> / <kbd>End</kbd> stay with the search field. The field is a `role="combobox"` with `aria-activedescendant` pointing at the highlighted option.

## Props

Same props as [Selector](/components/selector).

| Prop          | Type                 | Default      | Description                                                                   |
| ------------- | -------------------- | ------------ | ----------------------------------------------------------------------------- |
| `options`     | `SelectableOption[]` | —            | Options to select from (strings or objects).                                  |
| `multiple`    | `boolean`            | `false`      | Multi-select; the list stays open after a pick.                               |
| `field`       | `string`             | `'id'`       | Key used as the unique identifier on object options.                          |
| `optionName`  | `string`             | —            | Key for the label **and** search on object options. Required for object search. Read once at setup. |
| `placeholder` | `string`             | i18n default | Trigger text when nothing is selected.                                        |
| `label`       | `string`             | —            | Label text (passed through to ControlElement).                                |
| `size`        | `'xs'…'xl'`          | inherited    | Control size (passed through to ControlElement).                              |
| `disabled`    | `boolean`            | `false`      | Disables the trigger: no open, no type-ahead.                                 |
| `autofocus`   | `boolean`            | `false`      | Focus the search when the list opens by click / tap. Keyboard opens and type-ahead always focus it. |
| `presentation` | `'anchored' \| 'panel' \| 'auto'` | `'auto'` | Below 640px the list is a full-width panel on top of the on-screen keyboard: search on top, list below. `'anchored'` keeps the dropdown at the trigger (see [Selector](/components/selector)). |

## Models

| Model            | Type                                                    | Default | Description                                         |
| ---------------- | ------------------------------------------------------- | ------- | --------------------------------------------------- |
| `v-model`        | `SelectableOption \| SelectableOption[] \| null`        | —       | Selected option (single) or array (multi).          |
| `v-model:search` | `string`                                                | `''`    | Search text. Cleared whenever the list closes.      |

## Slots

All [Selector](/components/selector) slots are forwarded except `#options-header`, which holds the search field.

| Slot              | Description                                                                 |
| ----------------- | --------------------------------------------------------------------------- |
| `trigger`         | Replace the trigger button (see Selector). Spread the `attrs` slot prop onto your trigger (`v-bind="attrs"`): it carries the type-ahead listener, without it typing on the trigger does nothing. |
| `trigger-content` | Replace the inside of the trigger button.                                   |
| `trigger-label`   | Replace only the trigger label.                                             |
| `option`          | Replace each option row's content.                                          |
| `options-addon`   | Extra content below the list.                                               |
| `no-options`      | Replace the empty state. Default: "No matches found" while searching, else "No options found". |

## i18n

| Key                                  | English            |
| ------------------------------------ | ------------------ |
| `searchableSelector.searchPlaceholder` | `Search…`          |
| `searchableSelector.noMatches`       | `No matches found` |
