import type { Filter } from "../types/task";
import type { FilterAction } from "./actions";

const initialState: Filter = "All";

const filterReducer = (state: Filter = initialState, action: FilterAction) => {
  switch (action.type) {
    case "setFilter":
      return action.payload;
    default:
      return state;
  }
};

export { filterReducer };
