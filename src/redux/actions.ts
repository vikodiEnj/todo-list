import type { Filter, Sort, Task } from "../types/task";

export const addTaskAction = (text: Task["text"]) =>
  ({
    type: "addTask",
    payload: text,
  }) as const;

export const toggleTaskAction = (id: Task["id"]) =>
  ({
    type: "toggleTask",
    payload: id,
  }) as const;

export const deleteTaskAction = (id: Task["id"]) =>
  ({
    type: "deleteTask",
    payload: id,
  }) as const;

export const editTaskAction = (id: Task["id"], text: Task["text"]) =>
  ({
    type: "editTask",
    payload: {
      id: id,
      text: text,
    },
  }) as const;

export const clearCompletedAction = () =>
  ({
    type: "clearCompleted",
  }) as const;

export const setFilterAction = (filter: Filter) =>
  ({
    type: "setFilter",
    payload: filter,
  }) as const;

export const setSortOrderAction = (sort: Sort) =>
  ({
    type: "setSortOrder",
    payload: sort,
  }) as const;

export type TaskAction =
  | ReturnType<typeof addTaskAction>
  | ReturnType<typeof toggleTaskAction>
  | ReturnType<typeof deleteTaskAction>
  | ReturnType<typeof editTaskAction>
  | ReturnType<typeof clearCompletedAction>;

export type FilterAction = ReturnType<typeof setFilterAction>;
export type SortAction = ReturnType<typeof setSortOrderAction>;
