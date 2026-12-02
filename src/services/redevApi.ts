import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Task, TaskResponse } from "../types";
import type { RootState } from "../app/store";

export const redevApi = createApi({
  reducerPath: "redevApi",
  tagTypes: ["Task"],
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_API_URL}`,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  endpoints: (builder) => ({
    getTasks: builder.query<Task[], void>({
      query: () => `/todos`,
      transformResponse: (response: TaskResponse) => response.data,
      providesTags: ["Task"],
    }),
    getTask: builder.query<Task, Task["id"]>({
      query: (id) => ({
        url: `/todos/${id}`,
        method: "GET",
      }),
      providesTags: ["Task"],
    }),
    addTask: builder.mutation<Task, Task["title"]>({
      query: (newTask) => ({
        url: "/todos",
        method: "POST",
        body: { title: newTask },
      }),
      invalidatesTags: ["Task"],
    }),
    toggleTask: builder.mutation<Task, Task["id"]>({
      query: (id) => ({
        url: `/todos/${id}/toggle`,
        method: "PATCH",
      }),
      invalidatesTags: ["Task"],
    }),
    deleteTask: builder.mutation<void, Task["id"]>({
      query: (id) => ({
        url: `/todos/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Task"],
    }),
    editTask: builder.mutation<
      Task,
      { id: Task["id"]; newTitle: Task["title"] }
    >({
      query: ({ id, newTitle }) => ({
        url: `/todos/${id}`,
        method: "PATCH",
        body: { title: newTitle },
      }),
      invalidatesTags: ["Task"],
    }),
  }),
});

export const {
  useGetTaskQuery,
  useGetTasksQuery,
  useAddTaskMutation,
  useToggleTaskMutation,
  useDeleteTaskMutation,
  useEditTaskMutation,
} = redevApi;
