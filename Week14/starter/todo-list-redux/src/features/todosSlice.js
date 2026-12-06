import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../api";

//the thunks
// createAsyncThunk takes a type=prefix string and a functiom
//that returns a Promise. Its hands you back someting you can dispatch.
//and then it dispataches THREE actions on your behalf a the promise moves pending fullfilled rejected

//What you return from the function becomes the action.payload and the fulfilled action

export const fetchTodos = createAsyncThunk("todos/fetchTodos", async () => {
  return await api.fetchTodos();
});

// export const addTodo = createAsyncThunk("todos/addTodo", async (title) => {
//   //the server sends back the whole todo with an id
//   return await api.createTodo(title);
// });

//Failure/break: When I stop the server but let the dev run it shows an error message saying that server is not running.
//next when i try to add a todo it says this did not save. try again. which is what i want to happen when the server is off and it breaks.
// The second argument is thunkAPI, which provides rejectWithValue and other helpers.
// It also provides dispatch, which a thunk can use to dispatch another action.
export const addTodo = createAsyncThunk(
  "todos/addTodo",
  async (title, thunkAPI) => {
    try {
      return await api.createTodo(title);
    } catch (error) {
      const message = error?.response?.data?.message;
      return thunkAPI.rejectWithValue(
        message ?? "This did not save. Try again.",
      );
    }
  },
);

//when i removed `return id`, the server deleted the todo but redux kept the row.
//The fulfilled reducer recieved undefined, so it could not identify which todo to remove.

//test 2: after i removed todo 2 from db.json and restarted the json server the console gave an error saying it can't delete the todo 2 because it can't be found
//and when i was deleting the stale UI row it returned 404
//The row stayed in redux though, and its because removeTodo.rejected has no reducer
export const removeTodo = createAsyncThunk("todos/removeTodo", async (id) => {
  await api.deleteTodo(id);
  //the server returns nothing useful, so we return the id ourselves.
  //The reducer needs to know WHICH one went.

  //test 3: without return id, the server deleted the todo but redux kept the row
  //the fulfilled payload was undefined, so the reducer could not identifiy which todo to remove.
  return id;
});

export const editTodo = createAsyncThunk("todos/editTodo", async (todo) => {
  return await api.updateTodo(todo);
});

export const toggleTodo = createAsyncThunk("todos/toggleTodo", async (todo) => {
  const updatedTodo = { ...todo, done: !todo.done };
  return await api.updateTodo(updatedTodo);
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
    //I use an array of ID's so each row can check whether its own request is pending.
    //A map keyed by ID would also work and make lookups faster
    savingTodoIds: [],
  },
  //Empty. Loot at it. Every reducer we wrote last classwas really a
  //response to something a request did , and all of those have moved.
  reducers: {},

  //extraReducers is for actions this alice did not define:
  //the three each thunk dispatches. "builder" gives you addCase,
  //which takes the action and the reducer that answers it
  extraReducers: (builder) => {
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
        state.items.push(action.payload);
        state.isSaving = false;
      })
      .addCase(addTodo.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload ?? "This did not save. Try again.";
      })

      .addCase(removeTodo.fulfilled, (state, action) => {
        const id = action.payload;
        state.items = state.items.filter((todo) => todo.id != id);
      })
      .addCase(editTodo.fulfilled, (state, action) => {
        const index = state.items.findIndex(
          (todo) => todo.id === action.payload.id,
        );

        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(toggleTodo.pending, (state, action) => {
        const id = action.meta.arg.id;

        if (!state.savingTodoIds.includes(id)) {
          state.savingTodoIds.push(id);
        }
      })
      .addCase(toggleTodo.fulfilled, (state, action) => {
        const id = action.payload.id;
        state.savingTodoIds = state.savingTodoIds.filter(
          (savingId) => savingId !== id,
        );

        const index = state.items.findIndex((todo) => todo.id === id);
        if (index != -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(toggleTodo.rejected, (state, action) => {
        const id = action.meta.arg.id;
        state.savingTodoIds = state.savingTodoIds.filter(
          (savingId) => savingId !== id,
        );
        state.error = "Could not update that todo.";
      });
  },
});

export const selectTodos = (state) => state.todos.items;
export const selectIsLoading = (state) => state.todos.isLoading;
export const selectIsSaving = (state) => state.todos.isSaving;
export const selectError = (state) => state.todos.error;
export const selectTodoCount = (state) =>
  state.todos.items.filter((todo) => !todo.done).length;
export const selectIsTodoSaving = (state, id) =>
  state.todos.savingTodoIds.includes(id);

export default todosSlice.reducer;
