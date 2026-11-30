import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Filter } from "../../types";

const initialState = "All" as Filter;

const filterSlice = createSlice({
  name: "filter",
  initialState,
  reducers: {
    setFilter: (_state, action: PayloadAction<Filter>) => {
      return action.payload;
    },
  },
});

export const { setFilter } = filterSlice.actions;
export default filterSlice.reducer;
