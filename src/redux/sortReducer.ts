import type { Sort } from "../types/task";
import type { SortAction } from "./actions";

const initialState: Sort = "newest";

const sortReducer = (state: Sort = initialState, action: SortAction) => {
  switch (action.type) {
    case "setSortOrder":
      return action.payload;
    default:
      return state;
  }
};

export { sortReducer };
