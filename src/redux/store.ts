import { combineReducers, legacy_createStore as createStore } from "redux";
import { taskReducer } from "./tasksReducer";
import { filterReducer } from "./filterReducer";
import { sortReducer } from "./sortReducer";

const rootReducer = combineReducers({
  tasks: taskReducer,
  filter: filterReducer,
  sort: sortReducer,
});

const store = createStore(rootReducer);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export { store };
