# ToDo List — TypeScript + Redux Toolkit + RTK Query

ToDo List на Redux Toolkit с API, полностью типизированный на TypeScript.
Без `any` в store, слайсах, thunk, эндпоинтах и компонентах.

**Deploy:** (https://todo-list-ts-rtk.vercel.app)

**Стек:** React 19, Redux Toolkit 2 (`createSlice`, `createAsyncThunk`, RTK Query), React-Redux 9, React Hook Form, TypeScript, Vite.
**API:** `todo-redev` (JWT-авторизация).

## Запуск

```bash
npm install
npm run dev
npx tsc --noEmit   # проверка типов
```

Нужен `.env` в корне:

```
VITE_API_URL=<адрес API>
```

## Где какие данные хранятся

Главная идея: **серверные данные лежат в кеше RTK Query, клиентские — в обычных слайсах Redux.**
Задачи с сервера не дублируются в слайсе.

| Данные | Где | Почему |
| --- | --- | --- |
| Список задач, одна задача | **RTK Query cache** (`redevApi`) | Это серверные данные. RTK Query сам загружает, кеширует и перезапрашивает их, а также отдаёт `isLoading` / `error` |
| Токен, статус и ошибка входа | **Redux**, `authSlice` | Это клиентское состояние сессии. Токен нужен всем запросам (`prepareHeaders`) и решает, что показать: форму входа или список |
| Фильтр (`All` / `Active` / `Completed`) | **Redux**, `filterSlice` | UI-состояние, на сервере его нет |
| Сортировка (`newest` / `oldest`) | **Redux**, `sortSlice` | UI-состояние, на сервере его нет |
| Текст в инпутах, режим редактирования | локальный `useState` | Нужно только одному компоненту, глобальный store не нужен |

Дерево state:

```
RootState
├── redevApi          ← RTK Query cache
│   ├── queries       getTasks → Task[], getTask(id) → Task
│   └── mutations     addTask, toggleTask, editTask, deleteTask
├── auth: AuthState
│   ├── token:  string | null
│   ├── status: "idle" | "loading" | "succeeded" | "failed"
│   └── error:  string | null
├── filter: Filter     →  "All" | "Active" | "Completed"
└── sort:   SortOrder  →  "newest" | "oldest"
```

## Структура

```
src/
├── types.ts                  # модели API: Task, TaskResponse, LoginResponse, LoginFormValues, Filter, SortOrder
├── app/store.ts              # configureStore, RootState, AppDispatch
├── hooks/hooks.ts            # useAppSelector, useAppDispatch, createAppAsyncThunk
├── services/
│   ├── redevApi.ts           # createApi: эндпоинты, теги, prepareHeaders
│   └── getErrorMessage.ts    # unknown → понятный текст ошибки
├── features/
│   ├── auth/                 # authSlice (login thunk, logout), LoginForm
│   ├── filter/               # filterSlice, sortSlice, TaskFilter
│   └── tasks/                # TaskInput, TaskList, TaskItem, EditTaskForm, Footer
└── App.tsx
```

## Типизация

### Store и хуки

```ts
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
export const useAppDispatch = () => useDispatch<AppDispatch>();

export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: string;
}>();
```

Типы state, dispatch и ошибки thunk привязываются один раз, а не в каждом компоненте или thunk.

### Slice и payload reducers

```ts
const initialState = "All" as Filter;

setFilter: (_state, action: PayloadAction<Filter>) => action.payload,
```

У примитивного state `initialState` задаётся через `as Filter`. Иначе TS сузит его до литерала `"All"`,
и `createSlice` не даст записать в state другое значение.

### createAsyncThunk (логин)

```ts
export const login = createAppAsyncThunk(
  "auth/login",
  async (values: LoginFormValues, thunkAPI) => { ... },
);
```

- аргумент: `LoginFormValues`;
- результат: `LoginResponse` (`res.json()` возвращает `any`, поэтому ответ явно аннотирован);
- ошибка: `string` через `rejectWithValue`, тип зашит в `createAppAsyncThunk`;
- `pending` / `fulfilled` / `rejected` обрабатываются в `extraReducers`, `action.payload` в каждом из них уже типизирован.

### RTK Query endpoints

| Endpoint | Ответ | Аргумент |
| --- | --- | --- |
| `getTasks` | `Task[]` | `void` |
| `getTask` | `Task` | `Task["id"]` |
| `addTask` | `Task` | `Task["title"]` |
| `toggleTask` | `Task` | `Task["id"]` |
| `editTask` | `Task` | `{ id: Task["id"]; newTitle: Task["title"] }` |
| `deleteTask` | `void` | `Task["id"]` |

Сервер отдаёт список в виде `{ data: Task[], meta }`. `transformResponse: (response: TaskResponse) => response.data`
достаёт массив, поэтому в компонентах `data` сразу имеет тип `Task[]`.

### Обновление кеша через tags

```ts
tagTypes: ["Task"],
getTasks:   providesTags: ["Task"]
addTask / toggleTask / editTask / deleteTask:   invalidatesTags: ["Task"]
```

Запросы помечают свой ответ тегом `Task`. Любая мутация объявляет тег устаревшим,
и RTK Query сам перезапрашивает всё, что им помечено: список обновляется после каждого действия без ручного `refetch`.

### loading / error / empty

- **loading:** `isLoading` из `useGetTasksQuery`, `isLoading` мутаций блокирует кнопки.
- **error:** ошибка RTK Query имеет тип `FetchBaseQueryError | SerializedError`. `getErrorMessage(error: unknown)`
  сужает её через `in` и `typeof` без `any` и `as`: 401 → «Сессия истекла», другой статус → «Ошибка сервера: …»,
  JS-ошибка → её `message`. Есть кнопка повторного запроса (`refetch`).
- **empty:** два случая. Задач нет совсем, или задачи есть, но их скрыл фильтр. Для этого в `TaskList` передаётся `totalCount`.

### Авторизация

- Токен лежит в `authSlice` и дублируется в `localStorage`, чтобы пережить перезагрузку страницы.
  Запись в `localStorage` происходит в thunk, а не в редьюсере: редьюсеры остаются чистыми.
- `prepareHeaders` берёт токен из state: `(getState() as RootState).auth.token`.
- Пока токена нет, запрос задач не отправляется: `useGetTasksQuery(undefined, { skip: !token })`.
