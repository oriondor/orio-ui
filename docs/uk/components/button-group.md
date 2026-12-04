# Button Group

Розкладає пов'язані `<orio-button>` у рядок або стовпчик: з відступами, на всю ширину або автоматично складені в стовпчик, коли групі бракує ширини. Для злитої сегментованої панелі з одиничним вибором використовуйте `<orio-tabs variant="segmented">`.

## Живе демо

### Базово

Рядок з `role="group"` і стандартним відступом між елементами. Назвіть групу через `label`.

<div class="demo-container">
  <orio-button-group label="Дії з документом">
    <orio-button icon="edit">Редагувати</orio-button>
    <orio-button variant="secondary">Дублювати</orio-button>
    <orio-button variant="subdued">Архівувати</orio-button>
  </orio-button-group>
</div>

```vue
<template>
  <orio-button-group label="Дії з документом">
    <orio-button icon="edit">Редагувати</orio-button>
    <orio-button variant="secondary">Дублювати</orio-button>
    <orio-button variant="subdued">Архівувати</orio-button>
  </orio-button-group>
</template>
```

### Вирівнювання

`align` розміщує елементи: `start` (за замовчуванням), `center`, `end` або `between`.

<div class="demo-container">
  <orio-button-group align="center" label="По центру">
    <orio-button variant="secondary">Назад</orio-button>
    <orio-button>Далі</orio-button>
  </orio-button-group>
  <orio-button-group align="end" label="Дії діалогу">
    <orio-button variant="subdued">Скасувати</orio-button>
    <orio-button>Зберегти</orio-button>
  </orio-button-group>
  <orio-button-group align="between" label="Навігація майстра">
    <orio-button variant="secondary">Назад</orio-button>
    <orio-button>Продовжити</orio-button>
  </orio-button-group>
</div>

```vue
<template>
  <orio-button-group align="center" label="По центру">
    <orio-button variant="secondary">Назад</orio-button>
    <orio-button>Далі</orio-button>
  </orio-button-group>
  <orio-button-group align="end" label="Дії діалогу">
    <orio-button variant="subdued">Скасувати</orio-button>
    <orio-button>Зберегти</orio-button>
  </orio-button-group>
  <orio-button-group align="between" label="Навігація майстра">
    <orio-button variant="secondary">Назад</orio-button>
    <orio-button>Продовжити</orio-button>
  </orio-button-group>
</template>
```

### Блок

`block` (або `block="equal"`) розтягує групу на всю ширину з однаковою шириною елементів. `block="content"` задає ширину за підписами і ділить вільне місце.

<div class="demo-container">
  <orio-button-group block label="Однакова ширина">
    <orio-button variant="secondary">Ні</orio-button>
    <orio-button>Так, видалити все</orio-button>
  </orio-button-group>
  <orio-button-group block="content" label="Ширина за вмістом">
    <orio-button variant="secondary">Ні</orio-button>
    <orio-button>Так, видалити все</orio-button>
  </orio-button-group>
</div>

```vue
<template>
  <orio-button-group block label="Однакова ширина">
    <orio-button variant="secondary">Ні</orio-button>
    <orio-button>Так, видалити все</orio-button>
  </orio-button-group>
  <orio-button-group block="content" label="Ширина за вмістом">
    <orio-button variant="secondary">Ні</orio-button>
    <orio-button>Так, видалити все</orio-button>
  </orio-button-group>
</template>
```

### Кнопки-іконки

`<orio-button>` лише з іконкою має ту саму висоту, що й текстова кнопка того ж розміру, тож змішані рядки вирівнюються. З `block` (або в стовпчику) вона розширюється, як будь-який елемент, і зберігає висоту.

<div class="demo-container">
  <orio-button-group label="Форматування">
    <orio-button icon="undo" variant="secondary" aria-label="Скасувати" />
    <orio-button icon="redo" variant="secondary" aria-label="Повторити" />
    <orio-button icon="edit">Редагувати</orio-button>
    <orio-button icon="delete" variant="subdued" aria-label="Видалити" />
  </orio-button-group>
  <orio-button-group block label="Дії з повідомленням">
    <orio-button icon="copy" variant="secondary" aria-label="Копіювати" />
    <orio-button icon="share" variant="secondary" aria-label="Поділитися" />
    <orio-button>Відповісти</orio-button>
  </orio-button-group>
  <orio-button-group vertical block label="Дії з повідомленням у стовпчик">
    <orio-button icon="copy" variant="secondary" aria-label="Копіювати" />
    <orio-button>Відповісти</orio-button>
  </orio-button-group>
</div>

```vue
<template>
  <orio-button-group label="Форматування">
    <orio-button icon="undo" variant="secondary" aria-label="Скасувати" />
    <orio-button icon="redo" variant="secondary" aria-label="Повторити" />
    <orio-button icon="edit">Редагувати</orio-button>
    <orio-button icon="delete" variant="subdued" aria-label="Видалити" />
  </orio-button-group>
  <orio-button-group block label="Дії з повідомленням">
    <orio-button icon="copy" variant="secondary" aria-label="Копіювати" />
    <orio-button icon="share" variant="secondary" aria-label="Поділитися" />
    <orio-button>Відповісти</orio-button>
  </orio-button-group>
  <orio-button-group vertical block label="Дії з повідомленням у стовпчик">
    <orio-button icon="copy" variant="secondary" aria-label="Копіювати" />
    <orio-button>Відповісти</orio-button>
  </orio-button-group>
</template>
```

### Вертикально

`vertical` складає елементи в стовпчик; `align` розміщує їх по горизонталі. Додайте `block` для елементів на всю ширину.

<div class="demo-container">
  <orio-button-group vertical align="center" label="Вертикально по центру">
    <orio-button>Увійти</orio-button>
    <orio-button variant="subdued">Створити обліковий запис</orio-button>
  </orio-button-group>
  <orio-button-group vertical block label="Розділи налаштувань">
    <orio-button variant="secondary">Профіль</orio-button>
    <orio-button variant="secondary">Оплата</orio-button>
    <orio-button variant="secondary">Сповіщення</orio-button>
  </orio-button-group>
</div>

```vue
<template>
  <orio-button-group vertical align="center" label="Вертикально по центру">
    <orio-button>Увійти</orio-button>
    <orio-button variant="subdued">Створити обліковий запис</orio-button>
  </orio-button-group>
  <orio-button-group vertical block label="Розділи налаштувань">
    <orio-button variant="secondary">Профіль</orio-button>
    <orio-button variant="secondary">Оплата</orio-button>
    <orio-button variant="secondary">Сповіщення</orio-button>
  </orio-button-group>
</template>
```

### Перенесення

Рядок за замовчуванням переноситься на кілька ліній, тож ніколи не виходить за межі вузького екрана. Передайте `:wrap="false"`, щоб лишити його в одну лінію.

<div class="demo-container">
  <orio-button-group label="Фільтри" style="max-width: 16rem">
    <orio-button variant="secondary">Сніданок</orio-button>
    <orio-button variant="secondary">Обід</orio-button>
    <orio-button variant="secondary">Вечеря</orio-button>
    <orio-button variant="secondary">Десерт</orio-button>
  </orio-button-group>
</div>

```vue
<template>
  <orio-button-group label="Фільтри" style="max-width: 16rem">
    <orio-button variant="secondary">Сніданок</orio-button>
    <orio-button variant="secondary">Обід</orio-button>
    <orio-button variant="secondary">Вечеря</orio-button>
    <orio-button variant="secondary">Десерт</orio-button>
  </orio-button-group>
</template>
```

### Стовпчик нижче ширини

`stack-below` (px) показує групу як `vertical` + `block`, поки її власна ширина менша за значення. Потягніть кут рамки, щоб змінити розмір. Група отримує `data-stacked`, а слот за замовчуванням — `{ stacked }`.

<div class="demo-container">
  <div style="resize: horizontal; overflow: hidden; min-width: 8rem; max-width: 100%; padding: 1rem; border: 1px dashed var(--color-border)">
    <orio-button-group :stack-below="420" label="Дії бронювання">
      <template #default="{ stacked }">
        <orio-button variant="secondary">Змінити дати</orio-button>
        <orio-button variant="secondary">Додати гостей</orio-button>
        <orio-button>{{ stacked ? 'Забронювати' : 'Забронювати номер' }}</orio-button>
      </template>
    </orio-button-group>
  </div>
</div>

```vue
<template>
  <orio-button-group :stack-below="420" label="Дії бронювання">
    <template #default="{ stacked }">
      <orio-button variant="secondary">Змінити дати</orio-button>
      <orio-button variant="secondary">Додати гостей</orio-button>
      <orio-button>{{ stacked ? 'Забронювати' : 'Забронювати номер' }}</orio-button>
    </template>
  </orio-button-group>
</template>
```

## Використання

```vue
<template>
  <orio-button-group align="end" label="Dialog actions">
    <orio-button variant="subdued">Cancel</orio-button>
    <orio-button>Save</orio-button>
  </orio-button-group>
</template>
```

## Властивості

Властивості типізовані експортованим `ButtonGroupProps`.

| Властивість | Тип | За замовчуванням | Опис |
|------|------|---------|-------------|
| `label` | `string` | - | Доступна назва (`aria-label`); для видимого підпису використовуйте `aria-labelledby` |
| `align` | `'start' \| 'center' \| 'end' \| 'between'` | `'start'` | Розміщення елементів. У стовпчику це горизонтальне розміщення, а `between` діє як `start` |
| `block` | `boolean \| 'equal' \| 'content'` | `false` | На всю ширину. `true` / `'equal'`: однакова ширина елементів; `'content'`: ширина за підписами, вільне місце ділиться |
| `vertical` | `boolean` | `false` | Елементи в стовпчик |
| `wrap` | `boolean` | `true` | Переносити рядок на кілька ліній; `false` лишає одну лінію |
| `stackBelow` | `number` | - | Ширина в px, нижче якої група показується як `vertical` + `block`. Поки задано, група заповнює свій контейнер |

## Слоти

| Слот | Пропси | Опис |
|------|-------|-------------|
| `default` | `{ stacked }` | Елементи, зазвичай `<orio-button>`. `stacked` дорівнює `true`, поки `stackBelow` склав групу в стовпчик |

## Примітки

- Група має `role="group"`. Кнопки лишаються звичайними зупинками Tab; для рядка з одиничним вибором і стрілками використовуйте `<orio-tabs>`.
- Елементом може бути будь-що. Правило розтягування діє лише на `<orio-button>`.
- `stackBelow` вимірює саму групу. Поки його задано, група займає всю ширину контейнера і не підлаштовується під елементи (тож складання ніколи не скасовує саме себе). Усередині батька, що стискається до вмісту (inline-block, float, трек сітки `auto`), задайте батькові ширину.
- До першого вимірювання (серверний рендер, перший кадр) і поки група прихована, вона не складена.
- Розмір і варіант задаються на кожній кнопці, а не на групі.
