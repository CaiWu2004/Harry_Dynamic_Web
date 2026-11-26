import { createSlice } from "@reduxjs/toolkit";

//I would choose Context with useReducer because
// serval components share the tools, but the app's
// state and update rules are still failry simple
//and using Context with useReducer would make it easier and clean.
//If there were new components or features to be added
// like a history I would use redux because reduc does
// really well with time and history
//There are 5 await calls, 1 in App.jsx, 1 in TodoCreate.jsx, and 3 in TodoItem.jsx.
//When I stop the server and deleted a submitted list, nothing happens be it in the api
// or the redux. Instead an error message pops up in the console.
// I think the todo should remain visible and the app
// should show a clear message that indicates the delection
//  to be a failre like a error check.

const todoSlice = createSlice({
  name: "todos",
  //Three things, and only one of them is the todos. isLoading and error
  //describe the REQUEST, not the data. Keep an eye on them today: by the
  //end of the hour we will be setting them by hand from three different
  //components, and that is the problem next class solves
  initialState: {
    items: [],
    isLoading: true,
    error: null,
  },

  reducers: {
    todosLoaded(state, action) {
      //the server answered, replace the list with what was sent back
      state.items = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    loadingFailed(state, action) {
      state.error = action.payload;
      state.isLoading = false;
    },
    //the payload is the todo the SERVER sent back, with its ID already on it
    //we are not inventing ID's on this slide
    todoAdded(state, action) {
      state.items.push(action.payload);
    },

    todoRemoved(state, action) {
      const id = action.payload;
      state.items = state.items.filter((todo) => todo.id != id);
    },

    todoUpdated(state, action) {
      const updated = action.payload;
      const todo = state.items.find((item) => item.id === updated.id);

      if (todo) {
        Object.assign(todo, updated);
      }
    },
  },
});

//export all actions to store for export
export const {
  todosLoaded,
  loadingFailed,
  todoAdded,
  todoRemoved,
  todoUpdated,
} = todoSlice.actions;
//define selectors here instead of on the fly in the component
//NOTE that state is like store state once we are out of defining the slice
//write this the same way you would if it was in a component file
export const selectTodos = (state) => state.todos.items;
export const selectIsLoading = (state) => state.todos.isLoading;
export const selectError = (state) => state.todos.error;
export const selectTodoCount = (state) =>
  state.todos.items.filter((todo) => !todo.done).length;
export const selectTodoIds = (state) =>
  state.todos.items.map((todo) => todo.id);

export default todoSlice.reducer;
