# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.42.1](https://github.com/oriondor/orio-ui/compare/v1.42.0...v1.42.1) (2026-12-13)

fix: keyboard focus

- Replace `nextTick` with `setTimeout` in `onTriggerKeydown` when clearing the unconsumed keyboard-open flag. The `$attrs` listener runs before Selector's listener, so a microtask checked the flag before the open was queued. Keyboard-open focus on the search input now works.
- Bind the search input's `aria-expanded` to whether filtered options exist. With no matches, the input reports `aria-expanded="false"` and omits `aria-controls`, because the listbox is not rendered. With matches, it reports `true` and points `aria-controls` at the listbox.
- Add a comment in the template that explains the collapsed combobox case.
- Update the SearchableSelector agent documentation to match the timing and ARIA behavior.
- Tests: add `nextTask` and settle before key presses in keyboard-open tests. Add checks that `aria-expanded` and `aria-controls` update when search results change.
## [1.42.0](https://github.com/oriondor/orio-ui/compare/v1.41.0...v1.42.0) (2026-12-07)

feat(button-group): add ButtonGroup layout component

- Adds `<orio-button-group>` to arrange `<orio-button>` items in rows or columns.
- Adds `align` (`start`, `center`, `end`, `between`), `block` (`true`/`"equal"` or `"content"`), `vertical`, and `wrap` props. Wrapping is on by default. Setting `:wrap="false"` keeps items on one line.
- Adds `stackBelow` (pixel value). The group measures its own width with `useElementSize`. Below the threshold, it switches to vertical, full-width layout. A zero-width measurement does not trigger stacking.
- Uses `contain: inline-size` on measured groups so stacking does not flip back and forth.
- Sets `data-stacked` on the group and passes a `stacked` slot prop to the default slot.
- Sets `role="group"` and uses `label` as `aria-label`.
- Exports `ButtonGroupProps`.
- Changes icon-only `Button` sizing from `aspect-ratio: 1` and `line-height: 0` to a centered inline grid with `1lh` minimum tracks. Icon-only buttons now match text-button height. Icon buttons larger than `1lh` grow.
- Adds control padding to NumberInput Horizontal and Vertical buttons. Horizontal buttons use `var(--control-px)` on all sides.
- Adds docs (EN and UK) for ButtonGroup and a Sizes section for Button. Adds accessible labels to icon-only examples.
- Adds a Vitest spec for ButtonGroup and agent guidance files.
## [1.41.0](https://github.com/oriondor/orio-ui/compare/v1.40.0...v1.41.0) (2026-12-07)

### feat: add orio-searchable-selector with in-dropdown fuzzy search ([#213](https://github.com/oriondor/orio-ui/pull/213))

feat: add orio-searchable-selector with in-dropdown fuzzy search

- Adds `<orio-searchable-selector>`, a wrapper around `orio-selector`. The search field appears in the dropdown, and the trigger keeps showing the selection.
- Supports single and multi-select, `v-model:search`, and forwarded Selector slots (except its own options-header and no-options slots).
- Focuses the search field on open. The search clears on close.
- Escape clears a nonempty search. If the search is empty, Selector handles Escape.
- Typing a printable character on the trigger opens the dropdown with that character as the search.
- The search field uses combobox semantics and `aria-activedescendant`.
- Adds a localized empty state in English and Ukrainian.
- Selector adds an `open()` method, an `#options-header` slot, stable option IDs, an exposed `listboxId` and `activeOptionId`, a height lock while open, and focus-out closing.
- Selector adds Home/End handling for text fields and focus handoffs for custom triggers and addons.
- Popover exposes `toggle` alongside `focusTrigger`.
- `useListKeyboard.reset()` centers the highlighted row in its scroll container.
- Fuzzy option search moves into `useOptionSearch`, shared by TaggableSelector and SearchableSelector.
- TaggableSelector Home/End and Tab behavior changes. Its object search no longer passes the Fuse threshold of `0.3`.
- Adds English and Ukrainian docs and agent reference updates.
- Known limitation: after filtering, the highlight goes to the first selected match, not the best match. In multi-select, Enter can unselect that option.
- Browser testing covers Chrome on macOS only. Safari, Firefox, Windows/Linux key mapping, screen readers, and mobile keyboards are untested.

### feat: mobile keyboard support — Selector panel above the keyboard, Modal and Popover follow the visual viewport ([#216](https://github.com/oriondor/orio-ui/pull/216))

feat: mobile keyboard support for selectors, modals, and popovers

- feat(searchable-selector): `SearchableSelector` adds `autofocus` (default `false`). Pointer opens no longer focus the search field. Keyboard opens and type-ahead still focus it.
- feat(modal): `Modal` fits sheets and dialogs to the visual viewport, capped at 90% of visible height. Sheets dock at the keyboard's top edge. Dialogs center above the keyboard. Without `visualViewport`, CSS keeps the `90vh`/`90dvh` fallback.
- fix(popover): `Popover` follows visual-viewport changes and flips within the visible area. It publishes `--orio-popover-max-height`. The panel stays mounted during remeasurement, so touch scrolling is not interrupted.
- feat(popover): `Popover` adds `presentation: anchored | panel | auto`. `auto` uses panel mode below 640px. `Selector` defaults to `auto`. `TaggableSelector` stays `anchored`.
- fix(scroll-lock): On iOS, with a page scroll lock held, focusing a field no longer pans the visual viewport. The field scrolls into view inside its own scrollers. Other platforms and unlocked pages are unchanged.
- docs(agents): Adds PR and commit rules for changelog-ready PRs.
- New `useVisualViewport` composable provides reactive viewport values. It stays idle while `active` is false.

## [1.40.0](https://github.com/oriondor/orio-ui/compare/v1.39.0...v1.40.0) (2026-11-26)

feat(tabs): add orio-tabs component

- Add `<orio-tabs>` with independent `variant` (`underline`, `segmented`) and `role` (`tablist`, `radiogroup`) props.
- Add keyboard navigation with Home, End, and wrapping arrow keys. Navigation follows text direction and skips disabled options.
- Add a sliding selection indicator. The selected fill glides between items and is contained within the strip.
- Lay out the tab strip with CSS grid so items fit in any parent. Add `block="content"` for content-width fill.
- Add a manual `dense` boolean prop, default false. Automatic density was removed because of ResizeObserver loop errors, cancelled indicator glides, and per-frame layout cost.
- Gate the documented responsive dense recipe on `useMounted` to avoid hydration mismatch.
- Add `--color-accent-text` token. NavButton uses it for hover and active text, with `--color-accent` as fallback.
- Wrap built-in color rules in `:where()`. Consumer theme rules now override them regardless of load order.
- Fix accent ink contrast for navy, teal, and forest themes to meet 4.5:1 on accent.
- Scope the primary Button hover shade to the primary button and document it in theming.
- Document that accent ink is set per theme, not derived. Update English and Ukrainian theme and NavButton docs.
- Add English and Ukrainian tabs docs, an agent doc, and component routing entries.
- Update component and test counts in README and docs index.
## [1.39.0](https://github.com/oriondor/orio-ui/compare/v1.38.0...v1.39.0) (2026-11-20)

feat: shrinkable inputs, modal presentations, and native number input money support

- feat: Input and ControlElement can shrink. `.control` uses `var(--control-margin, 0)` and `min-width: 0`. Consumers that relied on the 0.5rem margin must set `--control-margin: 0.5rem` or use `gap`.
- feat: Modal adds `presentation` (`dialog`, `sheet`, `auto`) and `dragHandle`. `dialog` is the default. `auto` resolves to a sheet below 640px and stays fixed while open. Reduced motion closes immediately.
- feat: NumberInput uses a native `type="number"` input with a `number | null` model that defaults to `null`. This breaks consumers that expected `0` by default.
- feat: NumberInputMoney adds a locale-aware, currency-required input with nullable and minor-unit models, bounds, step, and a controls slot.
- fix: Horizontal NumberInput label and stepper button spacing are corrected.
- refactor: Money parsing and formatting move to pure functions in `utils/money.ts`, with direct tests. Review fixes cover locale separators, readonly blur, and form submission.
- fix: SegmentedInput moves focus to the first open segment after paste.
- feat: Tag adds a `removable` prop that emits `remove`. Selector adds addon keyboard handling and listbox accessibility changes.
## [1.38.0](https://github.com/oriondor/orio-ui/compare/v1.37.0...v1.38.0) (2026-11-08)

fix: improve mobile controls and drag activation

- On coarse-pointer devices, `ControlElement` sets slotted inputs and textareas to at least 16px to prevent iOS Safari zoom on focus.
- `Popover` keeps its panel at least 8px inside the viewport and ignores scroll events from inside the panel.
- Calendars shrink to fit their container. On screens up to `48rem`, `RangePicker` shows one calendar with Start and End buttons and preserves each side’s month anchor when switching views.
- `Draggable` adds `activation="longpress"` and configurable `delay`, `moveTolerance`, `scale`, and `progress` options. Long-press activation starts the drag after the hold and keeps Space available for focused-child clicks.
- `useDragSource` adds manual activation and a `start()` method. Active drags re-check the drop zone at the pointer’s release position.
- `LongPress` adds a `keyboard` option, enabled by default, to control Space-key activation.
- English and Ukrainian translations add Start and End labels for `RangePicker`.
- Documentation and tests cover the updated mobile, calendar, long-press, and drag-and-drop behavior.
## [1.37.0](https://github.com/oriondor/orio-ui/compare/v1.36.5...v1.37.0) (2026-11-04)

feat: Add drag-and-drop support

- Add `<orio-draggable>` and `<orio-drop-zone>` components for pointer-based drag-and-drop.
- Add `useDragSource` and `useDropTarget` composables with drag thresholds, group matching, drop handling, cancellation, and lifecycle cleanup.
- Add English and Ukrainian guides with component and composable examples.
- Add agent documentation and routing entries for the new components and composable.
- Add tests for drag thresholds, drops, group matching, cancellation, touch handling, and disabled sources. Test results were not provided.
## [1.36.5](https://github.com/oriondor/orio-ui/compare/v1.36.4...v1.36.5) (2026-11-03)

### fix: accessibility of long press component ([#204](https://github.com/oriondor/orio-ui/pull/204))

fix: accessibility of long press component

- Add optional `progress` prop to `LongPress`. When enabled, a progress indicator fills during the configured delay.
- Support Space-key long presses. A non-repeating Space keydown starts the delay, and a trigger reports `source: "keyboard"`.
- Cancel an untriggered keyboard press on Space keyup or focus loss. After a keyboard trigger, prevent the resulting Space click.
- Ignore Enter for long-press triggering. Short Space presses and Enter retain normal click behavior.
- Expand event types and callback documentation to include `KeyboardEvent` and the `"keyboard"` trigger source.
- Update accessibility guidance and examples in the component documentation.
- Change `openModal` to accept an optional `Event`.
- Add tests for the progress prop and keyboard long-press behavior.

### fix: smooth height animation for [data-smooth-resize] elements ([#202](https://github.com/oriondor/orio-ui/pull/202))

fix: smooth height animation for [data-smooth-resize] elements

- Add `startSmoothResize()` to animate an element’s height when its first child resizes. The animation lasts 250 ms and does not run when reduced motion is preferred.
- Start the resize watcher through a Nuxt client plugin. Export `startSmoothResize()` for use without Nuxt.
- Update the modal layout to support smooth content resizing. Move flex layout and the height cap to `.modal-inner`, and add a stable scrollbar gutter to `.modal-content`.
- Document setup and behavior in English and Ukrainian, and update the documented test suite count from 58 to 60.
- Add tests for initial measurements, height changes, replaced content, dynamic elements, and reduced motion.

## [1.36.4](https://github.com/oriondor/orio-ui/compare/v1.36.3...v1.36.4) (2026-10-29)

fix: improve keyboard and screen reader support

- Keep `CheckBox` inputs keyboard-reachable by default. Set decorative checkboxes in `ListItem` to `tabindex="-1"` and `aria-hidden="true"`.
- Preserve caller-provided ARIA attributes in `ControlElement`. Combine `aria-describedby` with the error ID, omit unset control-bag values, and announce errors with `role="alert"`.
- Let the topmost open `Modal` handle Escape and Tab when focus falls to `<body>`.
- Teleport `Popover` content into its parent modal when present. On Escape, close the popover and return focus to the first focusable element in its trigger.
- Improve `SegmentedInput` labels and autofill handling. Distribute pasted, autofilled, and overflow input across segments, emit `end` when all segments are filled, and expose `focus(index?)`.
- Update component guidance and segmented-input documentation in English and Ukrainian for the revised keyboard, ARIA, focus, and autofill behavior.
- Add English and Ukrainian translations for indexed digit and character labels.
## [1.36.3](https://github.com/oriondor/orio-ui/compare/v1.36.2...v1.36.3) (2026-10-29)

fix: Improved modal accessibility

- Add dialog semantics and title-based labeling to `Modal`.
- Move focus into the modal when it opens, trap `Tab` and `Shift+Tab`, and restore focus after it closes.
- Close the focused modal with `Esc` unless a child handles the event and calls `preventDefault`.
- Add a localized accessible label to the modal close button.
- Ignore `Esc` on a closed list without preventing the event or dispatching its close action.
- Document modal accessibility behavior in English and Ukrainian.
- Add modal accessibility tests and update the README composable count to 19.
## [1.36.2](https://github.com/oriondor/orio-ui/compare/v1.36.1...v1.36.2) (2026-10-28)

fix: Improve modal UX

- Add a ref-counted page scroll lock that keeps the page locked through the modal close animation and prevents stacked modals from unlocking each other.
- Compensate for the scrollbar width with body padding and expose the gap through `--orio-scrollbar-gap` for fixed-position elements.
- Add a `duration` prop for modal animations. It defaults to 500 ms when opening and 400 ms when closing; reduced-motion settings override it.
- Update modal documentation and component-agent routing guidance for the scroll-lock composable.
## [1.36.1](https://github.com/oriondor/orio-ui/compare/v1.36.0...v1.36.1) (2026-10-23)

### fix: allow size overwrites ([#193](https://github.com/oriondor/orio-ui/pull/193))

fix: allow size overwrites

- Add inherited `--orio-control-*` variables for control and slider size tokens.
- Keep control-local `--control-*` styles higher priority than inherited overrides.
- Document global and local control overrides.
- Update `useControlSize` documentation and token definitions.
- Add tests for defaults, ancestor overrides, and precedence.
- Update the documented test-suite count from 57 to 58.

### fix: removed unneccessary orio classes from the components ([#195](https://github.com/oriondor/orio-ui/pull/195))

fix: remove unnecessary Orio classes from components

- Replace the Button class `orio-button-el` with `button-element`.
- Replace the NavButton class `orio-nav-button-el` with `nav-button-element`.
- Replace the Map class `orio-map` with `map`.
- Replace Tooltip’s prefixed classes with `tooltip`, `tooltip-content`, and `tooltip-arrow`. Move tooltip styles into the scoped style block.
- Update Tooltip documentation to describe scoped styles and the new arrow classes.
- Change the icon-registry examples to use the kebab-case `<orio-icon>` tag.
- Update Tooltip tests to query the new class names.

## [1.36.0](https://github.com/oriondor/orio-ui/compare/v1.35.0...v1.36.0) (2026-10-20)

feat: Implemented slider component

- Add the `Slider` Vue component with range input support, value clamping, step normalization, model updates, slots, attribute forwarding, and filled-track styling.
- Add slider thumb and track size tokens for all control sizes.
- Add English and Ukrainian Slider documentation with usage examples, props, events, slots, keyboard support, and styling variables.
- Add Slider component routing entries and agent documentation.
- Add tests for attributes, value normalization, fractional steps, fill percentage, disabled state, labels, and form binding.
- Update component and test-suite counts to 68 components and 57 test suites.
## [1.35.0](https://github.com/oriondor/orio-ui/compare/v1.34.0...v1.35.0) (2026-10-17)

feat: modal opens and closes from the trigger like an iOS app launch

- Measure the modal’s laid-out rectangle and animate it from the trigger’s `origin` with translation and scaling.
- Reverse the morph on close and fade the modal near the end. Keep `origin` set until closing completes.
- Fade the backdrop independently from the modal.
- Use `event.currentTarget` for the origin when available, with `event.target` as a fallback. Call `openModal(event)` synchronously so `currentTarget` is available.
- Update the modal and `openModal` documentation to describe the animation and event behavior.
## [1.34.0](https://github.com/oriondor/orio-ui/compare/v1.33.0...v1.34.0) (2026-10-02)

### feat: `to` prop on Button and NavButton renders a real link with router navigation ([#186](https://github.com/oriondor/orio-ui/pull/186))

feat: `to` prop on Button and NavButton renders a real link with router navigation

- Add a `to` prop to `Button` and `NavButton`. Enabled `Button` components render anchors with `href` values and retain their styling.
- Route eligible internal clicks through Vue Router when available. Keep modifier-clicks, external URLs, protocol URLs, and fragment links under native browser behavior. Skip router navigation for links with a non-`_self` target or a `download` attribute.
- Keep disabled or loading `Button` components as buttons. Keep disabled `NavButton` components as disabled anchors without link behavior.
- Preserve `NavButton`’s caller-provided `active` state for styling and `aria-current`.
- Add tests for link rendering, click handling, navigation, and disabled or loading behavior.
- Update component documentation and agent guidance with link usage and examples.

### feat: map component + violet theme ([#185](https://github.com/oriondor/orio-ui/pull/185))

feat: map component + violet theme

- Add `<orio-map>` with pannable, zoomable MapLibre maps that display one coordinate and update the view when coordinates change.
- Load MapLibre and its CSS on mount. Use OpenFreeMap light or dark styles by default, with no API key.
- Add `markerIcon`, `markerColor`, and `#marker` slot options for marker customization.
- Add `useMapStyle` to select styles by mode and tint eligible water and road layers with the accent color.
- When `mapStyle` provides a custom style URL, use that style instead of automatic mode styles and tinting.
- Add the `violet` theme to runtime theme options, theme switching, and theme documentation.
- Add map translations, component and composable guidance, and a map documentation page with examples.
- Add Map component tests and update ThemeSwitcher tests for the `violet` theme.

## [1.33.0](https://github.com/oriondor/orio-ui/compare/v1.32.3...v1.33.0) (2026-09-29)

feat: Add a long-press wrapper for components

- Add the `LongPress` component and `useLongPress` composable. The composable triggers after a configurable hold delay or Safari force input, and cancels when the pointer is released, leaves, is cancelled, or moves beyond the configured tolerance.
- Add `trigger`, `pressStart`, and `pressCancel` component events, plus press-state and disabled styling. Respect reduced-motion preferences.
- Suppress the next non-keyboard click after a trigger. Handle nested targets so only the innermost long-press handler starts.
- Export the component, composable, and their public types from the runtime entry point.
- Add component and composable documentation, agent references, and tests.
- Update `usePressAndHold` descriptions to focus on auto-repeat and ramp behavior.
## [1.32.3](https://github.com/oriondor/orio-ui/compare/v1.32.2...v1.32.3) (2026-09-28)


### Bug Fixes

* emit DOM-shaped ARIA attrs from the ControlElement control bag ([#181](https://github.com/oriondor/orio-ui/issues/181)) ([2d18c9f](https://github.com/oriondor/orio-ui/commit/2d18c9f6fdba6583539eaf49b2953bfce97e2bbc))

## [1.32.2](https://github.com/oriondor/orio-ui/compare/v1.32.1...v1.32.2) (2026-09-22)


### Bug Fixes

* More instructions ([#179](https://github.com/oriondor/orio-ui/issues/179)) ([a784a57](https://github.com/oriondor/orio-ui/commit/a784a57da509218bc00ddd9e72505748ff2a62a1))

## [1.32.1](https://github.com/oriondor/orio-ui/compare/v1.32.0...v1.32.1) (2026-09-15)


### Bug Fixes

* fixed changelog ([#176](https://github.com/oriondor/orio-ui/issues/176)) ([51ca90c](https://github.com/oriondor/orio-ui/commit/51ca90ccbadf0bd73af726f0916ded23fd2efbe6))

## [1.32.0](https://github.com/oriondor/orio-ui/compare/v1.31.1...v1.32.0) (2026-09-15)

feat: Implemented toast component

- Add the `Toast` component with variants, actions, slots, accessibility roles, timeout progress, and close controls.
- Add `useToast` with shared queues, targets, positions, limits, auto-dismiss, pause/resume, sticky toasts, and action handling.
- Add automatic client-side host mounting through the Nuxt plugin.
- Add English and Ukrainian close-label translations.
- Add component and composable documentation.
- Add agent routing and implementation guidance for `Toast` and `useToast`.
- Update feature and test-suite counts.
- Add comprehensive component, host, mounting, and composable tests.
- Update the pre-commit hook to initialize NVM before routing generation.
## [1.31.1](https://github.com/oriondor/orio-ui/compare/v1.31.0...v1.31.1) (2026-08-31)

fix: fixed the file upload that stripped the only one file; and attributes bind on the selectors

- Preserve all dropped files when `maxFiles` is undefined.
- Truncate files only when `maxFiles` is configured.
- Forward fallthrough attributes to `Selector` and `TaggableSelector` trigger elements.
- Update upload documentation to use `File[]` with an empty-array default.
- Add tests for upload behavior and selector attribute forwarding.
## [1.31.0](https://github.com/oriondor/orio-ui/compare/v1.30.0...v1.31.0) (2026-08-20)


### Features

* Experimental features ([#170](https://github.com/oriondor/orio-ui/issues/170)) ([7398ca5](https://github.com/oriondor/orio-ui/commit/7398ca56a06ea6007613390b186fb74f0eae0406))

## [1.30.0](https://github.com/oriondor/orio-ui/compare/v1.29.0...v1.30.0) (2026-07-30)

### Added

- **`<orio-date-month-calendar>`** — 12-month (3×4) grid picker with year
  navigation, roving-focus keyboard a11y, markers and disabled-month support.
  Exported as `DateMonthCalendar` with `MonthCalendarProps`.
- **`month` prop on `<orio-date-picker>` and `<orio-date-range-picker>`** —
  swaps the day calendar for the month calendar and switches the trigger
  display to `MMM yyyy`. The range picker seeds its two panels to
  consecutive years instead of consecutive months in month mode.
- **`<orio-theme-switcher>` / `<orio-mode-switcher>`** — preconfigured
  `Selector` wrappers over `useTheme`; select to persist accent theme or
  light/dark mode to cookies. `ModeSwitcher` labels come from i18n.
- **`THEMES` / `MODES` constants** exported from the package root, for
  building custom pickers.
- **`TaggableSelector` is now searchable and creatable** — fuzzy search over
  string or object options (`v-model:search`), tag chips in the trigger, a
  `create` event fired from the "Create …" affordance or Enter when nothing
  matches, plus `allowCreate` and `tagVariant` props. Exported
  `TaggableSelectorProps`.
- **New `Selector` `#trigger` slot props** — `isOpen`, `triggerKeydown`,
  `selectHighlighted`, `getOptionKey`, `getOptionLabel`. `triggerKeydown`
  reuses the built-in roving list navigation and passes only
  ArrowUp/ArrowDown/Escape through when the event originates in an inner
  `<input>` or contenteditable, so a custom trigger can host a text field
  without hijacking typing.
- **`icon` and default slots on `<orio-dashed-container>`**, falling back to
  the existing `icon`/`text` props.
- **`presentText` / ongoing ranges in `<orio-view-dates>`** — `end: null` now
  renders a "Present" label (i18n `dates.present`); `end: undefined` still
  means a single date. Exported `ViewDatesRange`.
- **Icons**: `add`, `close-rounded`, `upload-file`, `upload-file-filled`,
  `wrench`.
- **Docs** for MonthCalendar, ThemeSwitcher, ModeSwitcher; theming guide
  section on the ready-made switchers.
- **Tests**: new suites for CalendarGrid, MonthCalendar, DatePicker,
  DateRangePicker, DashedContainer, Icon, ThemeSwitcher, ModeSwitcher and
  TaggableSelector; expanded Selector, Calendar and ViewDates coverage.

### Changed

- **Calendar internals extracted** — the day grid markup, cell states and
  marker classes moved into a shared `date/components/CalendarGrid.vue`
  (`CalendarCell`), now used by both `Calendar` and `MonthCalendar`. Marker
  resolution moved to `utils/calendar-markers.ts` (`createMarkerResolver`),
  with a `normalize` hook so month cells match day-precision marker bounds.
- `CalendarMarker` / `MarkerVariant` now live in
  `utils/calendar-markers.ts`; still re-exported from `Calendar.vue` and the
  package root.
- Calendar cells report `outOfMonth: true` instead of `inMonth: false`.
- Calendar arrow-key overflow now skips disabled days in the travel
  direction (capped at ~2 years) and PageUp/PageDown jumps a month, or a
  year with Shift.
- Opening a `Selector` list always seeds the roving highlight, so the first
  arrow press moves from the selected item rather than nowhere. Custom
  triggers no longer need to touch the highlight.

### Fixed

- `Selector` no longer throws in multi-select when the model value is not
  yet an array — `isOptionSelected` guards with `Array.isArray`.
- `Popover` and `Tooltip` scroll/resize listeners drop the explicit `window`
  target, making them SSR-safe.
- `<orio-view-dates>` no longer formats a `null` end date as an empty string
  when the range is ongoing.

### Accessibility

- `MonthCalendar` and `CalendarGrid` ship `role="grid"`, per-cell
  `aria-label` from a locale-aware long format, `aria-selected`, and a
  single tab stop with roving focus.
- The `TaggableSelector` trigger is a proper `role="combobox"` with
  `aria-haspopup="listbox"` / `aria-expanded`, keyboard-navigable via the
  shared `triggerKeydown` handler.
- Empty search results render `<orio-empty-state>` instead of a bare string.
## [1.29.0](https://github.com/oriondor/orio-ui/compare/v1.28.1...v1.29.0) (2026-07-09)


### Features

* Segmented input ([#166](https://github.com/oriondor/orio-ui/issues/166)) ([030c2d7](https://github.com/oriondor/orio-ui/commit/030c2d7f414b474d882e16326bad7d5de32d72cd))

## [1.28.1](https://github.com/oriondor/orio-ui/compare/v1.28.0...v1.28.1) (2026-06-17)

Adds `"xs"` to the `ControlSize` union with a full CSS-variable token set in `useControlSize.ts`, introduces a `pill` boolean prop on `Button.vue` that applies `--border-radius-pill`, applies both to vertical `NumberInput` chevrons, pins horizontal `NumberInput` buttons to `size="sm"` with a `z-index` fix, and separately adds a `sidebarSection` helper to normalize VitePress sidebar links.
## [1.28.0](https://github.com/oriondor/orio-ui/compare/v1.27.0...v1.28.0) (2026-06-13)

This PR introduces a comprehensive infrastructure for generating, organizing, and distributing AI agent documentation from USAGE.md frontmatter metadata. It includes entry discovery and routing generation scripts, build-time automation via git hooks, a consumer-facing CLI, updated agent instructions with a new usage-auditor subagent, and 85+ component and composable usage documentation files.
## [1.27.0](https://github.com/oriondor/orio-ui/compare/v1.26.0...v1.27.0) (2026-06-06)

This PR establishes a Claude agent framework for the orio-ui Nuxt component library, defining three specialized subagents and comprehensive USAGE.md documentation. Agent roles include component discovery, integration workflow guidance, and useFilter API onboarding, complemented by per-component invariant documentation.
## [1.26.0](https://github.com/oriondor/orio-ui/compare/v1.25.1...v1.26.0) (2026-06-06)

This PR introduces the `useFilter` composable for managing named filter groups with shared registry-backed state, optional URL query synchronization, and computed active-filter lists, alongside comprehensive documentation and usage examples. It also enhances `Button.vue` to support customizable left and right icon slots with prop-based fallback rendering.
## [1.25.1](https://github.com/oriondor/orio-ui/compare/v1.25.0...v1.25.1) (2026-05-27)

Multiple runtime form and button components now source control attributes from `orio-control-element`'s scoped `control` slot and merge those bindings with `$attrs` in templates; local redundant props (e.g., `disabled`, `name`) and explicit attribute bindings were removed.
## [1.25.0](https://github.com/oriondor/orio-ui/compare/v1.24.0...v1.25.0) (2026-05-26)

This PR adds a generic 2D roving-grid composable, integrates roving focus into Calendar navigation and day grid, updates ControlElement/Input/Button to pass merged control attrs, updates calendar i18n keys, and refreshes Calendar docs examples to new demo dates.
## [1.24.0](https://github.com/oriondor/orio-ui/compare/v1.23.3...v1.24.0) (2026-05-09)

This PR refactors the date picker system by introducing a reusable Calendar primitive component, restructuring DatePicker and DateRangePicker as higher-level wrappers, adding date utility functions, and updating documentation and tests to match the new architecture.
## [1.23.3](https://github.com/oriondor/orio-ui/compare/v1.23.2...v1.23.3) (2026-05-04)

The Canvas export functionality is refactored and exposed. Export logic is extracted into reusable `renderCanvasSnapshot` and `performExport` functions with new types (`ExportOptions`, `ExportResult`). An `exportCanvas` method is added to `CanvasContext` and implemented in the Canvas component, re-exported via the canvas runtime module.
## [1.23.2](https://github.com/oriondor/orio-ui/compare/v1.23.1...v1.23.2) (2026-04-30)

This PR introduces a named registry system for the Canvas component, enabling toolbars to be mounted anywhere in the component tree and bind to specific canvas instances by name. A `canvasRegistry` module tracks canvas contexts by identifier, while the Canvas component registers itself on mount and the Toolbar resolves its target canvas via an explicit `canvas` prop.
## [1.23.1](https://github.com/oriondor/orio-ui/compare/v1.23.0...v1.23.1) (2026-04-23)

The changes add two-finger touch gesture support to ZoomableContainer.vue, enabling pinch zoom and pan operations. When two touch pointers are detected, the component enters pinch mode, calculates zoom and pan transformations from the pinch midpoint, and gracefully handles state transitions when touches begin or end.
## [1.23.0](https://github.com/oriondor/orio-ui/compare/v1.22.2...v1.23.0) (2026-04-21)

Added a new CarouselPreview component, its documentation, and a runtime export. The component renders a horizontal thumbnail strip, syncs selection via a shared `v-model:activeImage` with the main carousel, and auto-hides when fewer than two images exist.
## [1.22.2](https://github.com/oriondor/orio-ui/compare/v1.22.1...v1.22.2) (2026-04-21)

This PR introduces interactive transformation tools for the Canvas component (rotate, resize, transform modes), adds image insertion and canvas export capabilities, implements a new ZoomableContainer component, extends canvas rendering to support node rotation, updates package exports to include canvas subpath, and provides comprehensive documentation for these features.
## [1.22.1](https://github.com/oriondor/orio-ui/compare/v1.22.0...v1.22.1) (2026-04-17)

Adds handle-based transform features (rotate, resize, combined transform), image import and canvas export tools, cursor-override API, rotated-node rendering and hit-testing, new tooltips/icons/docs, exports for new tools, and tests covering interactions and export behavior.
## [1.22.0](https://github.com/oriondor/orio-ui/compare/v1.21.0...v1.22.0) (2026-04-16)

Adds a new Canvas feature: a pluggable, tool-driven HTML `<canvas>` system with tool APIs, stage/toolbar UI, node CRUD/history composables, nine built-in tools, hit-testing utilities, docs, i18n, icon additions, and small auto-registration/theme fixes.
## [1.21.0](https://github.com/oriondor/orio-ui/compare/v1.20.0...v1.21.0) (2026-04-10)

Adds vue-i18n: new runtime i18n module and en/uk resources, a Nuxt runtime i18n plugin and module registration, package dependency update, localized component text and locale-aware formatting, docs/theme locale switcher, updated tests, and a new LocaleSwitcher component. (50 words)
## [1.20.0](https://github.com/oriondor/orio-ui/compare/v1.19.0...v1.20.0) (2026-04-06)

### feat: Implemented list item and taggable select; Integrated list item into a select ([#134](https://github.com/oriondor/orio-ui/pull/134))

Adds two new components (ListItem, TaggableSelector), updates Selector to render options via ListItem and delegate selectable/selected state, adjusts CheckBox and Tag typings/styling, updates public exports, and adds/updates documentation and site styling; docs component count changed from 32 → 34.

### fix(button): Added possibility for the control element to fill the block ([#132](https://github.com/oriondor/orio-ui/pull/132))

This PR updates the component count in documentation from 31 to 32, and adds a new optional `fill` prop to the ControlElement component that enables child elements to expand and fill available space through flexbox styling.

## [1.19.0](https://github.com/oriondor/orio-ui/compare/v1.18.1...v1.19.0) (2026-03-26)

Fixes:
Adds a runtime control-size composable (provide/inject) and applies computed size token styles to components; refactors carousel measurement to use explicit measured dimensions and broader child selectors; replaces HTMLAudioElement playback with a cached Web Audio API pipeline and async play/prefetch.

Features:
Adds a new Vue Form component with model-bound field wiring, submit emission, and loading/disabled handling, plus documentation and an export from the runtime index.

CI/CD:
The PR updates the changelog injection workflow to use HTML comment markers instead of override blocks, renaming the job accordingly. Additionally, a new workflow is introduced that automatically enriches the changelog by extracting and inserting CodeRabbit summaries from referenced PRs into the latest version section.
## [1.18.1](https://github.com/oriondor/orio-ui/compare/v1.18.0...v1.18.1) (2026-03-22)


### Bug Fixes

* **release:** match tag format by disabling component prefix ([#125](https://github.com/oriondor/orio-ui/issues/125)) ([53d608d](https://github.com/oriondor/orio-ui/commit/53d608db89267c770785d23eaf49b7bd388b02e3))

## [1.18.0](https://github.com/oriondor/orio-ui/compare/v1.17.0...v1.18.0) (2026-03-12)


### Keyboard & Accessibility

* Full keyboard navigation for Selector — Arrow keys, Home/End, Enter/Space/Escape now navigate and select options with automatic scroll-into-view
* ARIA attributes — Selector exposes `aria-haspopup`, `aria-expanded`, `aria-multiselectable`, `aria-selected`, `role="listbox"`, and `role="option"` for screen reader support

### Component Improvements

* Popover — Migrated to TypeScript with typed props (`position`, `offset`, `disabled`), automatic fallback repositioning when the popover overflows the viewport
* Badge — New option to hide the badge; updated documentation with additional examples
* Icon — Sizing now driven by `--control-icon-size` CSS custom property instead of a static prop, allowing icons to auto-scale with ControlElement size variants

### Architecture & Bug Fixes

* Standardized attribute forwarding — ControlElement uses `inheritAttrs: false` with explicit `$attrs` binding; all consumers (Button, Input, Textarea, Selector, CheckBox, etc.) cleanly separate control-level props from native HTML attributes forwarded to inner elements
* RadioButton — `label` prop renamed to `text` to avoid collision with `ControlProps.label`
* Fixed input click handling — Removed `pointer-events: none` on inner layout so floating-label inputs correctly receive click events

### Internal

* New `useListKeyboard` composable — reusable keyboard navigation logic for list-based components
* 20 files changed across the codebase with a net addition of ~200 lines

## [1.17.0](https://github.com/oriondor/orio-ui/compare/v1.16.2...v1.17.0) (2026-02-27)


### Features

* add control-label-font-size variable and adjust inner layout spacing ([54d3b55](https://github.com/oriondor/orio-ui/commit/54d3b55d4b4767107793269a31d5fa438e2c6c3c))

## [1.16.2](https://github.com/oriondor/orio-ui/compare/v1.16.1...v1.16.2) (2026-02-25)


### Bug Fixes

* Added minimal appearance for carousel component ([9e8e525](https://github.com/oriondor/orio-ui/commit/9e8e5255a9a3f7aa10ebcd71841b2232bcd8c183))
* **badge:** reduce horizontal padding from 0.5rem to 0.35rem ([4c843b3](https://github.com/oriondor/orio-ui/commit/4c843b3088198a77fcd5b375cf4feb8c0d398d22))
* effort to make ai-generated changelog ([#105](https://github.com/oriondor/orio-ui/issues/105)) ([ec279f5](https://github.com/oriondor/orio-ui/commit/ec279f559c38774a5f8b4a2c5bf44b4bd970d0f7))

## [1.16.1](https://github.com/oriondor/orio-ui/compare/v1.16.0...v1.16.1) (2026-02-24)


### Bug Fixes

* missing import in urlSync composable ([bc61531](https://github.com/oriondor/orio-ui/commit/bc61531588cc166294bf2f58e0be8288dacd60bc))

## [1.16.0](https://github.com/oriondor/orio-ui/compare/v1.15.0...v1.16.0) (2026-02-24)


### Features

* added url syncer, reactively add given props to url ([0f21903](https://github.com/oriondor/orio-ui/commit/0f2190328435981bad6c8ec38dd0c4b9bb96b4a8))

## [1.15.0](https://github.com/oriondor/orio-ui/compare/v1.14.0...v1.15.0) (2026-02-23)


### Features

* created checkbox group component ([666681c](https://github.com/oriondor/orio-ui/commit/666681cf98a7eb5a8ef7652da9effb4e483dab95))
* Implemented radio button component ([0394708](https://github.com/oriondor/orio-ui/commit/0394708b82ff719b0329802bf632936c85db1bee))

## [1.14.0](https://github.com/oriondor/orio-ui/compare/v1.13.1...v1.14.0) (2026-02-19)


### Features

* Added sizing options for everything reasonable that is wrapped into control element ([e3ddf68](https://github.com/oriondor/orio-ui/commit/e3ddf68aa09841fb50e8f8611bebe3136ca87525))

## [1.13.1](https://github.com/oriondor/orio-ui/compare/v1.13.0...v1.13.1) (2026-02-16)


### Bug Fixes

* simplified dynamic size calculation for carousel with resize observer ([cbc55f1](https://github.com/oriondor/orio-ui/commit/cbc55f1569d0603f384bc18a3f213141ed66ac7e))

## [1.13.0](https://github.com/oriondor/orio-ui/compare/v1.12.2...v1.13.0) (2026-02-11)


### Features

* added inner label to number input element ([f0076a6](https://github.com/oriondor/orio-ui/commit/f0076a64ead63a13d1542b23f0c84799ea5228d7))
* added inner layout to input and textarea ([3d825ca](https://github.com/oriondor/orio-ui/commit/3d825ca28062aebdd168b6732931b3278e091021))


### Bug Fixes

* improved accessibility on switch and datepicker ([2113705](https://github.com/oriondor/orio-ui/commit/21137058882ebaa78f762a1fff92cbc161397492))
* revised font-sizes and line-heights ([2128a6e](https://github.com/oriondor/orio-ui/commit/2128a6e7872e6e2d88376544cf4f1c972482253c))
* small change for carousel, so that it only shows controls when there're more that 1 image ([d26f36b](https://github.com/oriondor/orio-ui/commit/d26f36b3107145974cf558703800c57bad3eb666))

## [1.12.2](https://github.com/oriondor/orio-ui/compare/v1.12.1...v1.12.2) (2026-02-06)


### Bug Fixes

* Dynamic carousel sizing based on content inside ([151a06f](https://github.com/oriondor/orio-ui/commit/151a06f16b644d93aef6f9be1f393091d5cea6a3))

## [1.12.1](https://github.com/oriondor/orio-ui/compare/v1.12.0...v1.12.1) (2026-02-05)


### Bug Fixes

* expose slot image from carousel, updated docs ([006ecb0](https://github.com/oriondor/orio-ui/commit/006ecb0f36621e51c1d8d3efbfefcd671b422b5b))

## [1.12.0](https://github.com/oriondor/orio-ui/compare/v1.11.10...v1.12.0) (2026-02-01)


### Features

* Banner component ([9eb9be1](https://github.com/oriondor/orio-ui/commit/9eb9be149ba0132c3f485786986b5ccd2d7cd94a))

## [1.11.10](https://github.com/oriondor/orio-ui/compare/v1.11.9...v1.11.10) (2026-01-29)


### Bug Fixes

* center the text inside the button (comes in handy for full-width buttons) ([8a758f6](https://github.com/oriondor/orio-ui/commit/8a758f6795bdbd0c6bc1a57a69805cbcb9d995c4))
* SSR friendly modal and updated exports ([8f8f487](https://github.com/oriondor/orio-ui/commit/8f8f4874d70f2c4fd5262da9ed7259b4dc89c51a))

## [1.11.9](https://github.com/oriondor/orio-ui/compare/v1.11.8...v1.11.9) (2026-01-28)


### Bug Fixes

* added possibility to change validation rules ([31435e5](https://github.com/oriondor/orio-ui/commit/31435e5edfd4cbf7e88ac8e557aa97f22791b9e0))

## [1.11.8](https://github.com/oriondor/orio-ui/compare/v1.11.7...v1.11.8) (2026-01-28)


### Bug Fixes

* Improved modal (teleport to body + added header, footer and scrollable content) ([c6bafdf](https://github.com/oriondor/orio-ui/commit/c6bafdfe7ee2f5a0801d870ca2cc162291f0edbf))

## [1.11.7](https://github.com/oriondor/orio-ui/compare/v1.11.6...v1.11.7) (2026-01-28)


### Bug Fixes

* better demonstration of component library and guide on overriding the themes ([d75622c](https://github.com/oriondor/orio-ui/commit/d75622cd9f4e5845c4f27bd6cd51b3379168c67f))
* blocking script in the nuxt module ([e5419cf](https://github.com/oriondor/orio-ui/commit/e5419cf0817497159025cdd44f98267fb62454a1))
* deprecation warnings ([967bfcb](https://github.com/oriondor/orio-ui/commit/967bfcb577c26720b33998899f2b3357ab78f246))

## [1.11.6](https://github.com/oriondor/orio-ui/compare/v1.11.5...v1.11.6) (2026-01-26)


### Bug Fixes

* manifest change ([b56e49f](https://github.com/oriondor/orio-ui/commit/b56e49fb3c928570d86e542cd5ba87200bbd3ff0))

## [1.11.5](https://github.com/oriondor/orio-ui/compare/v1.11.4...v1.11.5) (2026-01-26)


### Bug Fixes

* effort to fix npm publish ([04dc290](https://github.com/oriondor/orio-ui/commit/04dc290a08afb81900e5f8eca0b8818165319c82))

## [1.11.4](https://github.com/oriondor/orio-ui/compare/v1.11.3...v1.11.4) (2026-01-26)


### Bug Fixes

* corrected docs and implemented interactive presentation for useTheme ([2868a67](https://github.com/oriondor/orio-ui/commit/2868a67ec8b127f5ef3ac48220ced248aed83de3))

## [1.11.3](https://github.com/oriondor/orio-ui/compare/v1.11.2...v1.11.3) (2026-01-26)


### Bug Fixes

* remove duplicated import ([7f9cd6d](https://github.com/oriondor/orio-ui/commit/7f9cd6d28cc14d637c3a535c19c21e517d713fda))
* useTheme, both SSR and client -friendly ([9d74b29](https://github.com/oriondor/orio-ui/commit/9d74b2900a8e1352346d83663ba1ddf61d02750b))

## [1.11.2](https://github.com/oriondor/orio-ui/compare/v1.11.1...v1.11.2) (2026-01-23)


### Bug Fixes

* added infor family colors ([dda9b10](https://github.com/oriondor/orio-ui/commit/dda9b10f939359244bc976b2cce45633ab51766a))
* added success color ([a1ae6b8](https://github.com/oriondor/orio-ui/commit/a1ae6b826ee89c468fc12ce404299410c5dc8a80))

## [1.11.1](https://github.com/oriondor/orio-ui/compare/v1.11.0...v1.11.1) (2026-01-22)


### Bug Fixes

* override attrs on input field ([2862d8a](https://github.com/oriondor/orio-ui/commit/2862d8afbe0a5b98537e13fa5186ec12dc1f1fa6))

## [1.11.0](https://github.com/oriondor/orio-ui/compare/v1.10.4...v1.11.0) (2026-01-22)


### Features

* added validator composable to validate non-form (and form) control elements ([e43b5a6](https://github.com/oriondor/orio-ui/commit/e43b5a62f07f7649ad23cdbabcc01c986cd3cd02))

## [1.10.4](https://github.com/oriondor/orio-ui/compare/v1.10.3...v1.10.4) (2026-01-20)


### Bug Fixes

* updated counts and link to a sound ([1667151](https://github.com/oriondor/orio-ui/commit/16671512165be417c0cf8586bf492b551f764f7e))

## [1.10.3](https://github.com/oriondor/orio-ui/compare/v1.10.2...v1.10.3) (2026-01-20)


### Bug Fixes

* fixed docs for animated container, added fancy mechanical sound effect (used as composable) ([14499ed](https://github.com/oriondor/orio-ui/commit/14499edf77a3732be2292ce1a470dc77b9041a79))

## [1.10.2](https://github.com/oriondor/orio-ui/compare/v1.10.1...v1.10.2) (2026-01-20)


### Bug Fixes

* added animated container ([5299808](https://github.com/oriondor/orio-ui/commit/52998089eb2a007b64b61356de888964a01bad50))
* better UI (gap) for control element ([544e896](https://github.com/oriondor/orio-ui/commit/544e896f628b328551a5a8579fcbf164ca20a8f9))

## [1.10.1](https://github.com/oriondor/orio-ui/compare/v1.10.0...v1.10.1) (2026-01-20)


### Bug Fixes

* inherit correct line height, but remove it from number input controls ([916b5d1](https://github.com/oriondor/orio-ui/commit/916b5d1e3ee3ca15908d45299eae25806ef0f14d))

## [1.10.0](https://github.com/oriondor/orio-ui/compare/v1.9.2...v1.10.0) (2026-01-19)


### Features

* create badge component that can wrap any component and draw badge on top right of it ([705e2af](https://github.com/oriondor/orio-ui/commit/705e2af9262c54defabdc511439b568b372fd81b))

## [1.9.2](https://github.com/oriondor/orio-ui/compare/v1.9.1...v1.9.2) (2026-01-19)


### Bug Fixes

* control element should take as much space in width as outer block allows ([f177641](https://github.com/oriondor/orio-ui/commit/f177641f2af6d4b7614f22d321853805b93236ab))

## [1.9.1](https://github.com/oriondor/orio-ui/compare/v1.9.0...v1.9.1) (2026-01-19)


### Bug Fixes

* hide standard controls ([218c6fe](https://github.com/oriondor/orio-ui/commit/218c6fe6b5304dd10505a1791b7c68e231aa2e24))

## [1.9.0](https://github.com/oriondor/orio-ui/compare/v1.8.0...v1.9.0) (2026-01-19)


### Features

* Implemented horizontal and vertical number inputs based on generic number input ([5dbcb06](https://github.com/oriondor/orio-ui/commit/5dbcb06bf5bd4f9490a0e5f71db9081d2c576fd0))

## [1.8.0](https://github.com/oriondor/orio-ui/compare/v1.7.5...v1.8.0) (2026-01-17)


### Features

* Implemented number input component ([47da272](https://github.com/oriondor/orio-ui/commit/47da272e8ec8a68bc863a6c6b1fb9a20a1ec6cd1))

## [1.7.5](https://github.com/oriondor/orio-ui/compare/v1.7.4...v1.7.5) (2026-01-16)


### Bug Fixes

* inconsistencies between components and docs ([83037e7](https://github.com/oriondor/orio-ui/commit/83037e70ae824329a6c210afa737403e5a12845b))
* popover – removed default toggle in the popover itself ([f01bea3](https://github.com/oriondor/orio-ui/commit/f01bea355296a13b9d1b6b7b33810162d0a13cd5))

## [1.7.4](https://github.com/oriondor/orio-ui/compare/v1.7.3...v1.7.4) (2026-01-16)


### Bug Fixes

* Major fixes for Selector component ([c6dfa91](https://github.com/oriondor/orio-ui/commit/c6dfa9103dd48979248ad74fa96e3b59f2959fb1))

## [1.7.3](https://github.com/oriondor/orio-ui/compare/v1.7.2...v1.7.3) (2026-01-16)


### Bug Fixes

* silly issue when you cancel the upload dialog - all files removed ([49b0a43](https://github.com/oriondor/orio-ui/commit/49b0a43c97d8d261d498d3494bd737d5eebefc03))

## [1.7.2](https://github.com/oriondor/orio-ui/compare/v1.7.1...v1.7.2) (2026-01-16)


### Bug Fixes

* improved upload component, added maxFiles validation and disabled state ([5082e97](https://github.com/oriondor/orio-ui/commit/5082e973302687977532cbef191e5b981f0f5b4a))

## [1.7.1](https://github.com/oriondor/orio-ui/compare/v1.7.0...v1.7.1) (2026-01-15)


### Bug Fixes

* carousel margin ([e1b27cd](https://github.com/oriondor/orio-ui/commit/e1b27cdd548219abeb4d33611315b6ee346a8acf))

## [1.7.0](https://github.com/oriondor/orio-ui/compare/v1.6.0...v1.7.0) (2026-01-15)


### Features

* implemented headless upload component ([80cfdc6](https://github.com/oriondor/orio-ui/commit/80cfdc6ad35d7bd3e48ee74c5b5d27c3cca6395a))

## [1.6.0](https://github.com/oriondor/orio-ui/compare/v1.5.0...v1.6.0) (2026-01-14)


### Features

* implemented carousel for images ([0934cb8](https://github.com/oriondor/orio-ui/commit/0934cb83f9b3e58dee8703468fad354a5ee4ac44))


### Bug Fixes

* changed all single quotes to double quotes ([b10de3d](https://github.com/oriondor/orio-ui/commit/b10de3dce859cec95f36dbe8ad357b373f811bc8))
* fixed tests and removed SASS warnings ([e86b4bf](https://github.com/oriondor/orio-ui/commit/e86b4bf991d0a5c080eba8a72323fc0afa14a22c))

## [1.5.0](https://github.com/oriondor/orio-ui/compare/v1.4.1...v1.5.0) (2026-01-10)


### Features

* added inverse theme (black&white) ([f74502a](https://github.com/oriondor/orio-ui/commit/f74502aa926d4cc1504c9ac2dcba34f1e7eb72ab))

## [1.4.1](https://github.com/oriondor/orio-ui/compare/v1.4.0...v1.4.1) (2026-01-10)


### Bug Fixes

* another revision for the colors ([d202495](https://github.com/oriondor/orio-ui/commit/d20249554a37ee985c15bc572380019f291be36d))
* updated meta ([4e3df9c](https://github.com/oriondor/orio-ui/commit/4e3df9c11e326f7c1b6cfff76de8ffcafc701bd7))

## [1.4.0](https://github.com/oriondor/orio-ui/compare/v1.3.0...v1.4.0) (2026-01-09)


### Features

* Created NavButton ([ee45beb](https://github.com/oriondor/orio-ui/commit/ee45bebb56114d3f9fdaa11bcee11b20073daef7))

## [1.3.0](https://github.com/oriondor/orio-ui/compare/v1.2.0...v1.3.0) (2026-01-09)


### Features

* added tooltip ([f755617](https://github.com/oriondor/orio-ui/commit/f755617f26bc64a169c5b38295f1366042a3236d))

## [1.2.0](https://github.com/oriondor/orio-ui/compare/v1.1.0...v1.2.0) (2026-01-09)


### Features

* Added normal theme and fixed some incostincest styles on multiple components ([b4a8530](https://github.com/oriondor/orio-ui/commit/b4a8530f5e26496d228d6d2e6762d7a17121a538))

## [1.1.0](https://github.com/oriondor/orio-ui/compare/v1.0.6...v1.1.0) (2026-01-08)


### Features

* Added switch button ([b0b0820](https://github.com/oriondor/orio-ui/commit/b0b08203382f65224f39c9746ff1a16edc3c1f09))

## [1.0.6](https://github.com/oriondor/orio-ui/compare/v1.0.5...v1.0.6) (2026-01-08)


### Bug Fixes

* changed line height ([1cde783](https://github.com/oriondor/orio-ui/commit/1cde783e2bc9e8df542744caed2ae87471a1ad5f))
* critical fix for button type -&gt; variant ([41e540c](https://github.com/oriondor/orio-ui/commit/41e540cbd73bb60cabc959c857c1bad625c91262))

## [1.0.5](https://github.com/oriondor/orio-ui/compare/v1.0.4...v1.0.5) (2026-01-08)


### Bug Fixes

* changed scss for gradient style to css ([90e5297](https://github.com/oriondor/orio-ui/commit/90e529721d8847666df46cac051d6db325ad8fe5))

## [1.0.4](https://github.com/oriondor/orio-ui/compare/v1.0.3...v1.0.4) (2026-01-08)


### Bug Fixes

* fixed css was not imported, global styling issues, able to switch themes natively now and small issues with components ([433a796](https://github.com/oriondor/orio-ui/commit/433a796f51e8b0ea591af88c180af6dc2c49fccc))

## [1.0.3](https://github.com/oriondor/orio-ui/compare/v1.0.2...v1.0.3) (2026-01-07)


### Bug Fixes

* naturally prefix components ([4c2c669](https://github.com/oriondor/orio-ui/commit/4c2c669516db01fcab498adb6f7bbfaa8deabe06))

## [1.0.2](https://github.com/oriondor/orio-ui/compare/v1.0.1...v1.0.2) (2026-01-07)


### Bug Fixes

* fixed old layer syntax (extend) to modules ([ac617f7](https://github.com/oriondor/orio-ui/commit/ac617f7e5e5edce0f1cd25b961d6084463cc186c))

## [1.0.1](https://github.com/oriondor/orio-ui/compare/v1.0.0...v1.0.1) (2026-01-07)


### Bug Fixes

* one more missing thing for release to npm ([707cbc8](https://github.com/oriondor/orio-ui/commit/707cbc83e2283c4c5a4324a4baf340874ce215a8))
* release to npm ([1cdd23d](https://github.com/oriondor/orio-ui/commit/1cdd23d0cb4dcf6b92d4ac9755a96ca5067856e5))

## 1.0.0 (2026-01-07)


### Bug Fixes

* fixed the build step for nuxt ([46109bc](https://github.com/oriondor/orio-ui/commit/46109bc64f06161debadb38782cabcbad163f4a0))
* linter issues ([caace5a](https://github.com/oriondor/orio-ui/commit/caace5ab6190655b1fcf8c747300e22ed29fb472))
* missing .nuxt ([31ae930](https://github.com/oriondor/orio-ui/commit/31ae930812fd5e721758021a349264034b47a7a7))

## [0.1.0] - 2025-01-06

### Added

#### Components (18 total)

- **Button** - Primary, secondary, subdued variants with loading states
- **Input** - Text input with label support
- **Textarea** - Multi-line text input
- **CheckBox** - Custom checkbox with icon states
- **DatePicker** - Date selection with month/year picker
- **DateRangePicker** - Start/end date selection with "Present" option
- **Selector** - Generic dropdown selector supporting single and multi-select
- **Tag** - Styled tag/badge component
- **Icon** - Custom SVG icon system with 12 bundled icons
- **LoadingSpinner** - Animated loading indicator
- **Modal** - Animated modal with origin morphing effect
- **Popover** - Smart-positioned popover with fallback placement
- **EmptyState** - Empty state placeholder with icon and description
- **DashedContainer** - Dashed border container with icon
- **ControlElement** - Form control wrapper for consistent styling
- **Text** (View) - Typography component with multiple variants
- **Dates** (View) - Date range display formatter
- **Separator** (View) - Visual divider component

#### Composables (4 total)

- **useTheme** - Theme and color mode management with localStorage persistence
- **useModal** - Modal state management with animation origin tracking
- **useFuzzySearch** - Fuzzy search powered by Fuse.js
- **useApi** - Type-safe API request wrapper using ofetch

#### Theming System

- 5 built-in accent themes: Navy, Ocean, Sunset, Forest, Purple
- Light and dark mode support
- 3-layer CSS variable system for easy customization
- Automatic theme persistence to localStorage

#### Icon System

- Custom icon registry with 12 bundled SVG icons
- Tree-shakeable icon loading
- Support for custom icon sizes and colors
- Icons included: loading-loop, chevron-down, chevron-up, edit, check, plus, calendar, close, search, upload, download, delete

#### Testing

- 71 unit tests with Vitest
- Component tests for all 18 components
- Composable tests for all 4 composables
- Full test coverage for core functionality

#### Documentation

- VitePress documentation site
- Getting Started guide
- Theming guide
- Component API documentation
- Composable usage examples
- Interactive playground app

#### Developer Experience

- Full TypeScript support with exported types
- Nuxt Layer architecture for seamless integration
- Auto-import for all components and composables
- ESLint + Prettier configuration
- Development playground for testing

### Technical Details

- Built with Vue 3 Composition API
- Nuxt 3/4 compatible
- SSR-ready with proper client-side checks
- Tree-shakeable architecture
- Zero external icon dependencies
- Accessibility-focused components

### Dependencies

- @vueuse/core ^11.0.0
- @vueuse/integrations ^11.0.0
- fuse.js ^7.0.0
- nanoid ^5.0.0
- ofetch ^1.5.1

[0.1.0]: https://github.com/oriondor/orio-ui/releases/tag/v0.1.0
