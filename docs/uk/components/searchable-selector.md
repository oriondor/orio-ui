# Searchable Selector

[Selector](/uk/components/selector) з полем нечіткого пошуку всередині випадного списку. Тригер лишається звичайною кнопкою Selector, що показує поточний вибір; поле пошуку стоїть над списком і залишається закріпленим під час прокручування. Одиночний і множинний вибір, опції-рядки або об'єкти.

## Живе демо

<script setup>
import { ref } from 'vue'

const country = ref(null)
const countries = [
  'Австрія', 'Бельгія', 'Велика Британія', 'Данія', 'Естонія', 'Ірландія',
  'Іспанія', 'Італія', 'Латвія', 'Литва', 'Нідерланди', 'Німеччина',
  'Польща', 'Португалія', 'Україна', 'Фінляндія', 'Франція', 'Хорватія',
  'Чехія', 'Швеція'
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

### Одиночний вибір із рядками

<div class="demo-container">
  <orio-searchable-selector
    v-model="country"
    :options="countries"
    label="Країна"
    placeholder="Оберіть країну"
  />

  <div class="demo-output">
    <strong>Вибрано:</strong> {{ country ?? 'Нічого' }}
  </div>
</div>

### Множинний вибір з об'єктами

Опціям-об'єктам потрібен `option-name` — це і видимий підпис, і ключ пошуку.

<div class="demo-container">
  <orio-searchable-selector
    v-model="languages"
    v-model:search="languageSearch"
    :options="languageOptions"
    multiple
    field="id"
    option-name="name"
    label="Мови"
    placeholder="Оберіть мови"
  />

  <div class="demo-output">
    <strong>Вибрано:</strong> {{ languages.length ? languages.map(l => l.name).join(', ') : 'Нічого' }}
    <br />
    <strong>Пошук:</strong> {{ languageSearch || '(порожньо)' }}
  </div>
</div>

## Використання

### Одиночний вибір із рядками

```vue
<script setup>
import { ref } from "vue";

const country = ref(null);
const countries = [
  "Австрія", "Бельгія", "Велика Британія", "Данія", "Естонія", "Ірландія",
  "Іспанія", "Італія", "Латвія", "Литва", "Нідерланди", "Німеччина",
  "Польща", "Португалія", "Україна", "Фінляндія", "Франція", "Хорватія",
  "Чехія", "Швеція",
];
</script>

<template>
  <orio-searchable-selector
    v-model="country"
    :options="countries"
    label="Країна"
    placeholder="Оберіть країну"
  />
</template>
```

### Множинний вибір з об'єктами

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
    label="Мови"
    placeholder="Оберіть мови"
  />
</template>
```

## Як це працює

SearchableSelector обгортає [Selector](/uk/components/selector) і рендерить пошукове `<input>` у його слоті `#options-header`. Введення нечітко фільтрує опції (Fuse.js за ключем `optionName`, поріг `0.3`; рядки порівнюються напряму). Порожній пошук показує всі опції в початковому порядку. Пошук очищається щоразу, коли список закривається.

Одиночний вибір закривається після вибору. Множинний лишається відкритим і зберігає пошук, тож можна вибрати кілька збігів поспіль. Клік мишею по опції залишає фокус у полі пошуку.

Поки список відкритий, його висота зафіксована на значенні з моменту відкриття, тож фільтрація не зменшує панель (без стрибка, коли її перевернуто над тригером).

::: tip Мобільна клавіатура
Клік або дотик відкриває список, лишаючи фокус на тригері, тож на телефонах екранна клавіатура не перекриває список; дотик до поля пошуку фокусує його як зазвичай. Передайте `autofocus`, щоб фокусувати пошук при кожному відкритті (попередня поведінка). Відкриття з клавіатури (або набір тексту на тригері) завжди фокусує пошук. Для коротких списків, яким пошук не потрібен, використовуйте звичайний [Selector](/uk/components/selector).
:::

## Клавіатура

| Клавіша | Де | Дія |
| ------- | -- | --- |
| <kbd>Enter</kbd> / <kbd>Space</kbd> / <kbd>↓</kbd> / <kbd>↑</kbd> | Тригер (закритий) | Відкрити список і сфокусувати поле пошуку (незалежно від `autofocus`). |
| <kbd>↓</kbd> / <kbd>↑</kbd>, <kbd>Enter</kbd>, <kbd>Esc</kbd> | Тригер (відкрито кліком без `autofocus`) | Перемістити підсвічування, вибрати, закрити — як у звичайному [Selector](/uk/components/selector). Закриття очищає пошук. |
| Будь-який друкований символ, крім <kbd>Space</kbd>, без <kbd>Ctrl</kbd> / <kbd>⌘</kbd> / <kbd>Alt</kbd> | Тригер | Відкрити список (якщо закритий), сфокусувати пошук і почати його з цього символу. <kbd>Space</kbd> лише відкриває список, нічого не вводячи. |
| <kbd>↓</kbd> / <kbd>↑</kbd> | Пошук | Перемістити підсвічування. |
| <kbd>Enter</kbd> | Пошук | Вибрати підсвічену опцію. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Пошук | Порожній пошук: підсвітити першу / останню опцію. З текстом: перемістити курсор на початок / кінець (список не прокручується). |
| <kbd>Esc</kbd> | Пошук | Очистити пошук, якщо в ньому є текст; інакше закрити й повернути фокус на тригер. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | Пошук | Вийти зі списку (порядок Tab з `#options-addon` див. у [Selector](/uk/components/selector)). |

<kbd>Space</kbd>, літери та <kbd>Shift</kbd>+<kbd>Home</kbd> / <kbd>End</kbd> залишаються за полем пошуку. Поле має `role="combobox"` з `aria-activedescendant`, що вказує на підсвічену опцію.

## Пропси

Ті самі пропси, що й у [Selector](/uk/components/selector).

| Проп          | Тип                  | За замовчуванням | Опис                                                                 |
| ------------- | -------------------- | ---------------- | -------------------------------------------------------------------- |
| `options`     | `SelectableOption[]` | —                | Опції для вибору (рядки або об'єкти).                                |
| `multiple`    | `boolean`            | `false`          | Множинний вибір; список лишається відкритим після вибору.            |
| `field`       | `string`             | `'id'`           | Ключ, що слугує унікальним ідентифікатором в опціях-об'єктах.        |
| `optionName`  | `string`             | —                | Ключ підпису **і** пошуку в опціях-об'єктах. Потрібен для пошуку по об'єктах. Читається один раз під час створення. |
| `placeholder` | `string`             | значення i18n    | Текст тригера, коли нічого не вибрано.                               |
| `label`       | `string`             | —                | Текст підпису (передається в ControlElement).                        |
| `size`        | `'xs'…'xl'`          | успадкований     | Розмір елемента (передається в ControlElement).                      |
| `disabled`    | `boolean`            | `false`          | Вимикає тригер: без відкриття й без пошуку з клавіатури.             |
| `autofocus`   | `boolean`            | `false`          | Фокусувати пошук, коли список відкривається кліком / дотиком. Відкриття з клавіатури та набір тексту на тригері фокусують його завжди. |

## Моделі

| Модель           | Тип                                                | За замовчуванням | Опис                                                  |
| ---------------- | -------------------------------------------------- | ---------------- | ----------------------------------------------------- |
| `v-model`        | `SelectableOption \| SelectableOption[] \| null`   | —                | Вибрана опція (одиночний) або масив (множинний).      |
| `v-model:search` | `string`                                           | `''`             | Текст пошуку. Очищається щоразу, коли список закривається. |

## Слоти

Усі слоти [Selector](/uk/components/selector) передаються далі, крім `#options-header`, у якому живе поле пошуку.

| Слот              | Опис                                                                       |
| ----------------- | -------------------------------------------------------------------------- |
| `trigger`         | Замінити кнопку-тригер (див. Selector). Передайте слот-проп `attrs` на свій тригер (`v-bind="attrs"`): він несе обробник введення з клавіатури, без нього набір тексту на тригері нічого не робить. |
| `trigger-content` | Замінити вміст кнопки-тригера.                                             |
| `trigger-label`   | Замінити лише підпис тригера.                                              |
| `option`          | Замінити вміст кожного рядка опції.                                        |
| `options-addon`   | Додатковий вміст під списком.                                              |
| `no-options`      | Замінити порожній стан. За замовчуванням: «Збігів не знайдено» під час пошуку, інакше «Опцій не знайдено». |

## i18n

| Ключ                                   | Англійською        |
| -------------------------------------- | ------------------ |
| `searchableSelector.searchPlaceholder` | `Search…`          |
| `searchableSelector.noMatches`         | `No matches found` |
