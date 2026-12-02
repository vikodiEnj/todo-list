import { createSlice } from "@reduxjs/toolkit";
import { createAppAsyncThunk } from "../../hooks/hooks";
import type { LoginFormValues, LoginResponse } from "../../types";

type AuthState = {
  token: string | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};

const initialState: AuthState = {
  token: localStorage.getItem("access_token"),
  status: "idle",
  error: null,
};

export const login = createAppAsyncThunk(
  "auth/login",
  async (values: LoginFormValues, thunkAPI) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        return thunkAPI.rejectWithValue("Неверный email или пароль");
      }
      const data: LoginResponse = await res.json();
      localStorage.setItem("access_token", data.access_token);
      return data;
    } catch {
      return thunkAPI.rejectWithValue("Сервер неедоступен");
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.token = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.token = action.payload.access_token;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Ошибка входа";
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
