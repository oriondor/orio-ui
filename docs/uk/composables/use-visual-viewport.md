# useVisualViewport

Реактивні розмір і зсув візуального в'юпорту: тієї частини сторінки, що
справді видна на екрані. Він зменшується, коли відкривається екранна
клавіатура, і зсувається, коли iOS прокручує сторінку до поля у фокусі.
`<orio-modal>` використовує його, щоб лишатися над клавіатурою; застосовуйте
його для власних оверлеїв чи панелей.

## Живе демо

<script setup>
import { useVisualViewport } from '../../../src/runtime/composables/useVisualViewport'

const { height, width, offsetTop, offsetLeft } = useVisualViewport()
</script>

<div class="demo-container">
  <orio-view-text>
    {{ width ?? '–' }} × {{ height ?? '–' }} у ({{ offsetLeft ?? '–' }}, {{ offsetTop ?? '–' }})
  </orio-view-text>
  <orio-view-text>Змініть розмір вікна, масштабуйте жестом або відкрийте клавіатуру на телефоні.</orio-view-text>
</div>

## Використання

```ts
const { height, width, offsetTop, offsetLeft } = useVisualViewport();
```

Слухати лише поки щось відкрито:

```ts
const open = ref(false);
const { height, offsetTop } = useVisualViewport({ active: open });

watch([height, offsetTop], () => reposition());
```

## Опції

| Опція    | Тип                         | За замовчуванням | Опис                               |
| -------- | --------------------------- | ---------------- | ---------------------------------- |
| `active` | `MaybeRefOrGetter<boolean>` | `true`           | Слухати й звітувати лише поки true |

## Повертає

| Ключ         | Тип                        | Опис                                        |
| ------------ | -------------------------- | ------------------------------------------- |
| `height`     | `Ref<number \| undefined>` | Видима висота в CSS px                      |
| `width`      | `Ref<number \| undefined>` | Видима ширина в CSS px                      |
| `offsetTop`  | `Ref<number \| undefined>` | Відстань від верхнього краю layout-в'юпорту |
| `offsetLeft` | `Ref<number \| undefined>` | Відстань від лівого краю layout-в'юпорту    |

## Примітки

- Усі значення `undefined` під час SSR, у браузерах без
  `window.visualViewport` і поки `active` дорівнює false. У такому разі
  покладайтеся на звичайний CSS.
- Зсуви задано в координатах layout-в'юпорту, тих самих, що й у
  `position: fixed` та `getBoundingClientRect()`. Фіксований елемент із
  `top: offsetTop; height: height` покриває рівно видиму область.
- Оновлюється на подіях `resize` і `scroll` візуального в'юпорту. iOS не
  запускає ні `resize`, ні `scroll` на `window`, коли зсуває сторінку для
  клавіатури.
- На iOS також перечитує значення щокадру після кожного `focusin` /
  `focusout`, доки висота не стоїть на місці 500 мс (не довше 1 с). iOS
  запускає події в'юпорту із запізненням під час анімації клавіатури, а
  `offsetTop` може не скинутися після її закриття.
- Поки на iOS утримується блокування прокрутки сторінки (`<orio-modal>` або
  `usePageScrollLock`), фокус на полі більше не зсуває сторінку: поле
  прокручується у видиму область усередині власного контейнера прокрутки.
  Це лише запобігає новим зсувам: наявний зсув (масштабування жестом, зсув
  до блокування) лишається, тож розміщуйте оверлеї за повідомленим
  `offsetTop`, а не за припущеним `0`.
- Кожен виклик має власний стан; слухачі знімаються при демонтажі.
