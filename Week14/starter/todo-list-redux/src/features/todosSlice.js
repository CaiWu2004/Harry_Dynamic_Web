import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

//the thunks
// createAsyncThunk takes a type=prefix string and a functiom
//that returns a Promise. Its hands you back someting you can dispatch.
//and then it dispataches THREE actions on your behalf a the promise moves pending fullfilled rejected

//What you return from the function becomes the action.payload and the fulfilled action

export const fetchTodos = createAsyncThunk("todos/fetchTodos", async () => {
  return await api.fetchTodos();
});

export const addTodo = createAsyncThunk("todos/addTodo", async (title) => {
  //the server sends back the whole todo with an id
  return await api.createTodo(title);
});

export const removeTodo = createAsyncThunk("todos/removeTodo", async (id) => {
  await api.deleteTodo(id);
  //the server returns nothing useful, so we return the id ourselves.
  //The reducer needs to know WHICH one went.
  return id;
});

export const editTodo = createAsyncThunk("todos/editTodo", async (todo) => {
  return await api.updateTodo(todo);
});

const todosSlice = createSlice({
  name: "todos",

  // Three things, and only one of them is the todos. isLoading and error
  // describe the REQUEST, not the data. Keep an eye on them today: by the
  // end of the hour we will be setting them by hand from three different
  // components, and that is the problem next class solves.
  initialState: {
    items: [],
    isLoading: true,
    isSaving: false,
    error: null,
  },
  //Empty. Loot at it. Every reducer we wrote last classwas really a
  //response to something a request did , and all of those have moved.
  reducers: {},

  //extraReducers is for actions this alice did not define:
  //the three each thunk dispatches. "builder" gives you addCase,
  //which takes the action and the reducer that answers it
  extraReducer: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.items = action.payload;
        state.isLoading = false;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.isLoading = false;
        //action.error is built for use from the throwm error
        state.error =
          "Could not reach the server. Is `npm run server` turned on?";
        console.error(action.error.message);
      })

      .addCase(addTodo.pending, (state) => {
        state.isSaving = true;
      })
      .addCase(addTodo.fulfilled, (state, action) => {
        state.item.push(action.payload);
        state.isSaving = falss;
      })
      .addCase(addTodo.rejected, (state) => {
        state.isSaving = false;
        state.error = "That did not save. Try Again.";
      })

      .addCase(removeTodo.fulfilled, (state, action) => {
        const id = action.payload;
        state.items = state.items.filter((todo) => todo.id != id);

        if (todo) {
          todo.title = updated.title;
        }
      });
  },
});

export const selectTodos = (state) => state.todos.items;
export const selectIsLoading = (state) => state.todos.isLoading;
export const selectIsSaving = (state) => state.todo.isSaving;
export const selectError = (state) => state.todos.error;
export const selectTodoCount = (state) => state.todos.items.length;

export default todosSlice.reducer;
