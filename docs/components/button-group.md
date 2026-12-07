# Button Group

Lays out related `<orio-button>`s in a row or a column: spaced, full width, or stacked automatically when the group gets narrow. For a joined, segmented single-choice bar use `<orio-tabs variant="segmented">`.

## Live Demo

### Basic

A `role="group"` row with the control gap between items. Name it with `label`.

<div class="demo-container">
  <orio-button-group label="Document actions">
    <orio-button icon="edit">Edit</orio-button>
    <orio-button variant="secondary">Duplicate</orio-button>
    <orio-button variant="subdued">Archive</orio-button>
  </orio-button-group>
</div>

```vue
<template>
  <orio-button-group label="Document actions">
    <orio-button icon="edit">Edit</orio-button>
    <orio-button variant="secondary">Duplicate</orio-button>
    <orio-button variant="subdued">Archive</orio-button>
  </orio-button-group>
</template>
```

### Align

`align` places the items: `start` (default), `center`, `end` or `between`.

<div class="demo-container">
  <orio-button-group align="center" label="Centered">
    <orio-button variant="secondary">Back</orio-button>
    <orio-button>Next</orio-button>
  </orio-button-group>
  <orio-button-group align="end" label="Dialog actions">
    <orio-button variant="subdued">Cancel</orio-button>
    <orio-button>Save</orio-button>
  </orio-button-group>
  <orio-button-group align="between" label="Wizard navigation">
    <orio-button variant="secondary">Back</orio-button>
    <orio-button>Continue</orio-button>
  </orio-button-group>
</div>

```vue
<template>
  <orio-button-group align="center" label="Centered">
    <orio-button variant="secondary">Back</orio-button>
    <orio-button>Next</orio-button>
  </orio-button-group>
  <orio-button-group align="end" label="Dialog actions">
    <orio-button variant="subdued">Cancel</orio-button>
    <orio-button>Save</orio-button>
  </orio-button-group>
  <orio-button-group align="between" label="Wizard navigation">
    <orio-button variant="secondary">Back</orio-button>
    <orio-button>Continue</orio-button>
  </orio-button-group>
</template>
```

### Block

`block` (or `block="equal"`) makes the group full width with equal-width items. `block="content"` sizes items by their labels and shares the spare space.

<div class="demo-container">
  <orio-button-group block label="Equal width">
    <orio-button variant="secondary">No</orio-button>
    <orio-button>Yes, delete everything</orio-button>
  </orio-button-group>
  <orio-button-group block="content" label="Content width">
    <orio-button variant="secondary">No</orio-button>
    <orio-button>Yes, delete everything</orio-button>
  </orio-button-group>
</div>

```vue
<template>
  <orio-button-group block label="Equal width">
    <orio-button variant="secondary">No</orio-button>
    <orio-button>Yes, delete everything</orio-button>
  </orio-button-group>
  <orio-button-group block="content" label="Content width">
    <orio-button variant="secondary">No</orio-button>
    <orio-button>Yes, delete everything</orio-button>
  </orio-button-group>
</template>
```

### Icon buttons

An icon-only `<orio-button>` is as tall as a text button of the same size, so mixed rows line up. With `block` (or when stacked) it widens like any item and keeps its height.

<div class="demo-container">
  <orio-button-group label="Formatting">
    <orio-button icon="undo" variant="secondary" aria-label="Undo" />
    <orio-button icon="redo" variant="secondary" aria-label="Redo" />
    <orio-button icon="edit">Edit</orio-button>
    <orio-button icon="delete" variant="subdued" aria-label="Delete" />
  </orio-button-group>
  <orio-button-group block label="Message actions">
    <orio-button icon="copy" variant="secondary" aria-label="Copy" />
    <orio-button icon="share" variant="secondary" aria-label="Share" />
    <orio-button>Reply</orio-button>
  </orio-button-group>
  <orio-button-group vertical block label="Stacked message actions">
    <orio-button icon="copy" variant="secondary" aria-label="Copy" />
    <orio-button>Reply</orio-button>
  </orio-button-group>
</div>

```vue
<template>
  <orio-button-group label="Formatting">
    <orio-button icon="undo" variant="secondary" aria-label="Undo" />
    <orio-button icon="redo" variant="secondary" aria-label="Redo" />
    <orio-button icon="edit">Edit</orio-button>
    <orio-button icon="delete" variant="subdued" aria-label="Delete" />
  </orio-button-group>
  <orio-button-group block label="Message actions">
    <orio-button icon="copy" variant="secondary" aria-label="Copy" />
    <orio-button icon="share" variant="secondary" aria-label="Share" />
    <orio-button>Reply</orio-button>
  </orio-button-group>
  <orio-button-group vertical block label="Stacked message actions">
    <orio-button icon="copy" variant="secondary" aria-label="Copy" />
    <orio-button>Reply</orio-button>
  </orio-button-group>
</template>
```

### Vertical

`vertical` stacks the items; `align` places them horizontally. Add `block` for full-width items.

<div class="demo-container">
  <orio-button-group vertical align="center" label="Vertical centered">
    <orio-button>Sign in</orio-button>
    <orio-button variant="subdued">Create an account</orio-button>
  </orio-button-group>
  <orio-button-group vertical block label="Settings sections">
    <orio-button variant="secondary">Profile</orio-button>
    <orio-button variant="secondary">Billing</orio-button>
    <orio-button variant="secondary">Notifications</orio-button>
  </orio-button-group>
</div>

```vue
<template>
  <orio-button-group vertical align="center" label="Vertical centered">
    <orio-button>Sign in</orio-button>
    <orio-button variant="subdued">Create an account</orio-button>
  </orio-button-group>
  <orio-button-group vertical block label="Settings sections">
    <orio-button variant="secondary">Profile</orio-button>
    <orio-button variant="secondary">Billing</orio-button>
    <orio-button variant="secondary">Notifications</orio-button>
  </orio-button-group>
</template>
```

### Wrap

A row wraps onto more lines by default, so it never overflows a narrow screen. Pass `:wrap="false"` to keep it on one line.

<div class="demo-container">
  <orio-button-group label="Filters" style="max-width: 16rem">
    <orio-button variant="secondary">Breakfast</orio-button>
    <orio-button variant="secondary">Lunch</orio-button>
    <orio-button variant="secondary">Dinner</orio-button>
    <orio-button variant="secondary">Dessert</orio-button>
  </orio-button-group>
</div>

```vue
<template>
  <orio-button-group label="Filters" style="max-width: 16rem">
    <orio-button variant="secondary">Breakfast</orio-button>
    <orio-button variant="secondary">Lunch</orio-button>
    <orio-button variant="secondary">Dinner</orio-button>
    <orio-button variant="secondary">Dessert</orio-button>
  </orio-button-group>
</template>
```

### Stack below a width

`stack-below` (px) renders the group as `vertical` + `block` while its own width is below the value. Drag the corner of the box to resize it. The group gets `data-stacked` and the default slot gets `{ stacked }`.

<div class="demo-container">
  <div style="resize: horizontal; overflow: hidden; min-width: 8rem; max-width: 100%; padding: 1rem; border: 1px dashed var(--color-border)">
    <orio-button-group :stack-below="420" label="Booking actions">
      <template #default="{ stacked }">
        <orio-button variant="secondary">Change dates</orio-button>
        <orio-button variant="secondary">Add guests</orio-button>
        <orio-button>{{ stacked ? 'Book' : 'Book this room' }}</orio-button>
      </template>
    </orio-button-group>
  </div>
</div>

```vue
<template>
  <orio-button-group :stack-below="420" label="Booking actions">
    <template #default="{ stacked }">
      <orio-button variant="secondary">Change dates</orio-button>
      <orio-button variant="secondary">Add guests</orio-button>
      <orio-button>{{ stacked ? 'Book' : 'Book this room' }}</orio-button>
    </template>
  </orio-button-group>
</template>
```

## Usage

```vue
<template>
  <orio-button-group align="end" label="Dialog actions">
    <orio-button variant="subdued">Cancel</orio-button>
    <orio-button>Save</orio-button>
  </orio-button-group>
</template>
```

## Props

Props are typed by the exported `ButtonGroupProps`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `string` | - | Accessible name (`aria-label`); use `aria-labelledby` for a visible label |
| `align` | `'start' \| 'center' \| 'end' \| 'between'` | `'start'` | Item placement. In a column it is horizontal placement and `between` acts as `start` |
| `block` | `boolean \| 'equal' \| 'content'` | `false` | Full width. `true` / `'equal'`: equal-width items; `'content'`: items sized by their labels, spare space shared |
| `vertical` | `boolean` | `false` | Stack items in a column |
| `wrap` | `boolean` | `true` | Wrap a row onto more lines; `false` keeps one line |
| `stackBelow` | `number` | - | Width in px below which the group renders as `vertical` + `block`. While set, the group fills its container |

## Slots

| Slot | Props | Description |
|------|-------|-------------|
| `default` | `{ stacked }` | The items, normally `<orio-button>`s. `stacked` is `true` while `stackBelow` has stacked the group |

## Notes

- The group is `role="group"`. Buttons stay normal tab stops; for a single-choice strip with arrow keys use `<orio-tabs>`.
- Any element can be an item. Only `<orio-button>` items get the stretch rule.
- `stackBelow` measures the group itself. While it is set, the group takes the full width of its container and does not size to its items (so stacking can never flip itself back). Inside a shrink-to-fit parent (inline-block, a float, an `auto` grid track), give the parent a width.
- Before the first measure (server render, first paint) and while hidden, the group is not stacked.
- Size and variant are set on each button, not on the group.
