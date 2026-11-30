# ToDo List — TypeScript + Redux

ToDo List на классическом Redux / React-Redux, полностью типизированный на TypeScript.
Без `any` в `dispatch`, селекторах и payload.

**Стек:** React 19, Redux 5 (`legacy_createStore`, `combineReducers`), React-Redux 9, TypeScript, Vite.

## Запуск

```bash
npm install
npm run dev
npx tsc --noEmit   # проверка типов
```

## Структура

```
src/
├── types/
│   └── task.ts          # модели данных: Task, Filter, Sort
├── redux/
│   ├── actions.ts       # action creators + union-типы actions
│   ├── tasksReducer.ts  # state.tasks
│   ├── filterReducer.ts # state.filter
│   ├── sortReducer.ts   # state.sort
│   ├── store.ts         # rootReducer, store, RootState, AppDispatch
│   └── hooks.ts         # useAppSelector, useAppDispatch
├── App.tsx              # берёт данные из store, отдаёт их детям через пропсы
├── TaskInput.tsx
├── TaskFilter.tsx
├── TaskList.tsx
├── TaskItem.tsx
├── Footer.tsx
└── vite-env.d.ts        # типы Vite (импорты .css и т.п.)
```

## Дерево state

```
RootState
├── tasks:  Task[]
│   └── Task
│       ├── id:         number
│       ├── text:       string
│       └── isComplete: boolean
├── filter: Filter   →  "All" | "Active" | "Completed"
└── sort:   Sort     →  "newest" | "oldest"
```

`RootState` руками не описывается, он выводится из редьюсеров:

```ts
const rootReducer = combineReducers({
  tasks: taskReducer,
  filter: filterReducer,
  sort: sortReducer,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

## Почему каждый тип лежит в своём слое

Типы идут снизу вверх: каждый слой знает только о слоях ниже себя.

### 1. Модели: `types/task.ts`

`Task`, `Filter`, `Sort` описывают сами данные приложения и ничего не знают о Redux.
Ими пользуются и редьюсеры, и компоненты, поэтому они лежат отдельно, а не внутри редьюсера.
Иначе компонентам пришлось бы импортировать типы из Redux-слоя.

Поля других типов берутся через индексный доступ (`Task["id"]`, `Task["text"]`).
Если тип `id` поменяется, например на `string`, он обновится во всех actions и пропсах сразу.

### 2. Actions: `redux/actions.ts`

Типы actions не пишутся руками, их выводят из action creators:

- `as const` сохраняет литеральный `type` (`"addTask"`, а не `string`);
- `ReturnType<typeof creator>` превращает creator в тип action;
- для каждого редьюсера свой union: `TaskAction`, `FilterAction`, `SortAction`.

Actions лежат рядом с creators: тип и функция, которая его создаёт, всегда совпадают.
Отдельный union на каждый редьюсер нужен, чтобы `switch (action.type)` сужал payload
до нужного типа, а проверка на `never` работала по своему набору actions.

### 3. Reducers: `redux/*Reducer.ts`

Каждый редьюсер типизирует только свой кусок state (`Task[]`, `Filter`, `Sort`) и свой union actions.
`initialState` типизирован явно: `JSON.parse` из `localStorage` возвращает `any`, и без аннотации он попал бы в state.

В `default` стоит проверка полноты только на этапе компиляции:

```ts
default: {
  const _exhaustiveCheck: never = action;
  return state;
}
```

Если добавить новый action в `TaskAction` и забыть его `case`, TS подсветит ошибку.
`throw` здесь не используется: в Redux каждый action приходит во **все** редьюсеры
(плюс служебный `@@redux/INIT`), так что в рантайме нужно просто вернуть state.

### 4. Store: `redux/store.ts`

`RootState` и `AppDispatch` выводятся из реального store, поэтому лежат рядом с ним.
Добавил новый редьюсер в `combineReducers`, и `RootState` обновился сам.

### 5. Hooks: `redux/hooks.ts`

```ts
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
export const useAppDispatch = () => useDispatch<AppDispatch>();
```

Типы state и dispatch привязываются здесь один раз, а не в каждом компоненте.
В `useAppSelector((state) => state.tasks)` у `state` тип `RootState`, а результат `Task[]`, без `any` и без `as`.

### 6. Компоненты

- `App.tsx` получает данные из store через типизированные хуки: `tasks: Task[]`, `filter: Filter`, `sort: Sort`.
- Дочерние компоненты Redux не знают, они получают данные и колбэки через пропсы (`XxxProps`).
- Колбэки описаны сигнатурами на основе моделей: `toggleTask: (id: Task["id"]) => void`.
- `TaskListProps` переиспользует колбэки из `TaskItemProps` через `Pick<...> & { tasks: Task[] }`,
  поэтому сигнатуры описаны в одном месте.
- События типизированы React-типами: `KeyboardEvent<HTMLInputElement>`.

## Что поймала типизация

В JS-версии `filterReducer` слушал `case "All"` вместо `case "setFilter"`, и фильтры не работали.
После того как редьюсер получил `action: FilterAction`, TS сразу показал, что `"All"` не является допустимым `action.type`.
