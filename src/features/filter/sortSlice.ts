import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { SortOrder } from "../../types";

const initialState = "newest" as SortOrder;

const sortSlice = createSlice({
  name: "sort",
  initialState,
  reducers: {
    setSortOrder: (_state, action: PayloadAction<SortOrder>) => {
      return action.payload;
    },
  },
});

export const { setSortOrder } = sortSlice.actions;
export default sortSlice.reducer;
