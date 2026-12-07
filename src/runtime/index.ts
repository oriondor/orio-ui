// Export all components
export { default as AnimatedContainer } from "./components/AnimatedContainer.vue";
export { default as Button } from "./components/Button.vue";
export {
  default as ButtonGroup,
  type ButtonGroupProps,
} from "./components/ButtonGroup.vue";
export {
  default as Tabs,
  type TabsOption,
  type TabsProps,
} from "./components/Tabs.vue";
export { default as Form, type FormProps } from "./components/Form.vue";
export { default as NavButton } from "./components/NavButton.vue";
export { default as Input } from "./components/Input.vue";
export { default as SegmentedInput } from "./components/SegmentedInput.vue";
export { default as NumberInput } from "./components/NumberInput/index.vue";
export { default as NumberInputVertical } from "./components/NumberInput/Vertical.vue";
export { default as NumberInputHorizontal } from "./components/NumberInput/Horizontal.vue";
export {
  default as NumberInputMoney,
  type NumberInputMoneyProps,
} from "./components/NumberInput/Money.vue";
export { default as Textarea } from "./components/Textarea.vue";
export { default as CheckBox } from "./components/CheckBox.vue";
export {
  default as CheckboxGroup,
  type CheckboxOption,
  type CheckboxGroupProps,
} from "./components/CheckboxGroup.vue";
export {
  default as RadioButton,
  type RadioButtonProps,
} from "./components/RadioButton.vue";
export { default as SwitchButton } from "./components/SwitchButton.vue";
export { default as Slider } from "./components/Slider.vue";
export {
  default as Calendar,
  type CalendarProps,
} from "./components/Calendar.vue";
export { default as DatePicker } from "./components/date/Picker.vue";
export {
  default as DateMonthCalendar,
  type MonthCalendarProps,
} from "./components/date/MonthCalendar.vue";
export { default as DateRangePicker } from "./components/date/RangePicker.vue";
export { default as DatePickerTrigger } from "./components/date/PickerTrigger.vue";
export { type DateRange, parseISO, formatISO, formatDate } from "./utils/date";
export { default as Selector } from "./components/Selector.vue";
export { default as SearchableSelector } from "./components/SearchableSelector.vue";
export {
  default as TaggableSelector,
  type TaggableSelectorProps,
} from "./components/TaggableSelector.vue";
export { default as Tag } from "./components/Tag.vue";
export { default as Badge } from "./components/Badge.vue";
export {
  default as LongPress,
  type LongPressProps,
} from "./components/LongPress.vue";
export { default as Banner } from "./components/Banner.vue";
export { default as Icon } from "./components/Icon.vue";
export { default as LoadingSpinner } from "./components/LoadingSpinner.vue";
export { default as Modal } from "./components/Modal.vue";
export { default as Popover } from "./components/Popover.vue";
export { default as Tooltip } from "./components/Tooltip.vue";
export {
  default as Toast,
  type ToastProps,
} from "./components/Toast/index.vue";
export {
  default as Draggable,
  type DraggableProps,
} from "./components/Draggable.vue";
export {
  default as DropZone,
  type DropZoneProps,
} from "./components/DropZone.vue";
export {
  default as ZoomableContainer,
  type ZoomableContainerProps,
} from "./components/ZoomableContainer.vue";
export {
  default as Map,
  type MapCoordinates,
  type MapProps,
} from "./components/Map.vue";
export { default as Upload } from "./components/upload/index.vue";
// Canvas — available as a separate subpath import (orio-ui/canvas),
// re-exported here for backwards compatibility.
export * from "./canvas";
export { default as EmptyState } from "./components/EmptyState.vue";
export { default as DashedContainer } from "./components/DashedContainer.vue";
export {
  default as ControlElement,
  type ControlProps,
  type ControlSize,
} from "./components/ControlElement.vue";
export { default as GalleryCarousel } from "./components/gallery/Carousel.vue";
export { default as GalleryCarouselPreview } from "./components/gallery/CarouselPreview.vue";
export { default as ViewText } from "./components/view/Text.vue";
export {
  default as ViewKeyBinds,
  type KeyBindsProps,
} from "./components/view/KeyBinds.vue";
export {
  default as ViewDates,
  type ViewDatesRange,
} from "./components/view/Dates.vue";
export { default as ViewSeparator } from "./components/view/Separator.vue";
export { default as ListItem } from "./components/ListItem.vue";
export {
  default as LocaleSwitcher,
  type LocaleOption,
} from "./components/LocaleSwitcher.vue";
export { default as ThemeSwitcher } from "./components/ThemeSwitcher.vue";
export {
  default as ModeSwitcher,
  type ModeOption,
} from "./components/ModeSwitcher.vue";
export { THEMES, MODES } from "./constants/theme";

// Export all composables
export {
  useApi,
  type ApiOptions,
  type RequestBody,
  type RequestMethod,
} from "./composables/useApi";
export { useFuzzySearch } from "./composables/useFuzzySearch";
export {
  useModal,
  type ModalProps,
  type OriginRect,
} from "./composables/useModal";
export { useTheme } from "./composables/useTheme";
export { useDecimalFormatter } from "./composables/useDecimalFormatter";
export { usePressAndHold } from "./composables/usePressAndHold";
export {
  useLongPress,
  type LongPressOptions,
  type LongPressSource,
} from "./composables/useLongPress";
export { useSound, type SoundOptions } from "./composables/useSound";
export {
  useValidation,
  isFilled,
  isEmail,
  type ValidationRule,
} from "./composables/useValidation";
export {
  provideControlSize,
  useControlTokens,
} from "./composables/useControlSize";
export {
  useDragSource,
  useDropTarget,
  type DragSourceOptions,
  type DropTargetOptions,
} from "./composables/useDragAndDrop";
export {
  useFilter,
  disposeFilter,
  type FilterDefinition,
  type FilterConfig,
  type FilterOptions,
  type FilterBind,
  type FilterHelpers,
  type ActiveFilter,
  type FilterGroup,
} from "./composables/useFilter";
export { useInertia, type UseInertiaOptions } from "./composables/useInertia";
export {
  useListKeyboard,
  type ListKeyboardOptions,
} from "./composables/useListKeyboard";
export { useMapStyle, MAP_STYLE_URLS } from "./composables/useMapStyle";
export { usePageScrollLock } from "./composables/usePageScrollLock";
export { usePinchZoom, type PinchCallbacks } from "./composables/usePinchZoom";
export {
  useRovingGrid,
  type RovingGridOptions,
  type ArrowDirection,
  type PageDirection,
} from "./composables/useRovingGrid";
export {
  useToast,
  type ToastVariant,
  type ToastPosition,
  type ToastTarget,
  type ToastAction,
  type ToastActionContext,
  type ToastOptions,
  type ToastItem,
  type ToastDefaults,
} from "./composables/useToast";
export {
  useVisualViewport,
  type VisualViewportOptions,
} from "./composables/useVisualViewport";

// Export utils
export { iconRegistry, type IconName } from "./utils/icon-registry";
export { startSmoothResize } from "./utils/smooth-resize";
export {
  flattenParams,
  unflattenParams,
  parsePath,
  topLevelKeys,
} from "./utils/urlParams";

// Export URL sync composable
export { useUrlSync } from "./composables/useUrlSync";

// Export i18n
export {
  i18n,
  en,
  uk,
  addLocale,
  mergeLocale,
  setLocale,
  type LocaleMessages,
} from "./i18n";
