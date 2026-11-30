import {
  useSelector,
  useDispatch,
  type TypedUseSelectorHook,
} from "react-redux";
import type { RootState, AppDispatch } from "./store";

export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
// export const useAppSelector = useSelector.withTypes<RootState>()

export const useAppDispatch = () => useDispatch<AppDispatch>();
