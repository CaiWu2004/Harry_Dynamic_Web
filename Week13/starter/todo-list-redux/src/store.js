import { configureStore } from "@reduxjs/toolkit";
import todosReducer from "./features/todoSlice";

//One slice this time. The orint shop had three, and the shape of the file
//does not change
export const store = configureStore({
  reducer: {
    todos: todosReducer,
  },
});
