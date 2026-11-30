//combines my slice reducers and creates the redux store

import { configureStore } from "@reduxjs/toolkit";
import recipesReducer from "./features/recipesSlice";

export const store = configureStore({
  reducer: {
    recipes: recipesReducer,
  },
});
