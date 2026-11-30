//builds the redux reducer, createAsyncThunk handles async work
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
//renamed so its distinct from thunk
import {
  fetchRecipes as fetchRecipesRequest,
  createRecipe as createRecipeRequest,
} from "../api";

//calls the api function. redux toolkit automatically creates
// pending, fulfilled, and rejected actions for it
export const loadRecipes = createAsyncThunk("recipes/load", async () =>
  fetchRecipesRequest(),
);

//recieves a recipe from the form, add a timestamp, then calls the API to save it.
export const addRecipe = createAsyncThunk("recipes/add", async (recipe) =>
  createRecipeRequest({
    ...recipe,
    createdAt: new Date().toISOString(),
  }),
);

//name identifies this slice in reduc action names such as recipes, load, pending
//initialState sets the starting date: no recipes, no request in progress, and no error
//reducers: {} holds synchronous actions you add later, it's empty because
// this slice currently only handles the async fetch
//extraReducers responds to the thunk's geenrated actions: pending, fulfilled, rejected
//action.payload is the recipe array returned by the API when fetching succeeds
//state is when reduce toolkits uses lmmer, so these assignments produce safe immutable reduxe updates
const recipesSlice = createSlice({
  name: "recipes",
  initialState: {
    items: [],
    status: "idle",
    error: null,
    saveStatus: "idle",
    saveError: null,
  },
  reducers: {},
  //handles those thunks' lifecycle actions.
  //  pending marks a request in progress,
  // fulfilled updates state with the server response,
  //and rejected records the error.
  //action.payload on successful addRecipe is the saved recipe returned by JSON server, including its ID
  extraReducers: (builder) => {
    builder
      .addCase(loadRecipes.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadRecipes.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(loadRecipes.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Could not load recipes.";
      })
      .addCase(addRecipe.pending, (state) => {
        state.saveStatus = "loading";
        state.saveError = null;
      })
      .addCase(addRecipe.fulfilled, (state, action) => {
        state.saveStatus = "succeeded";
        state.items.push(action.payload);
      })
      .addCase(addRecipe.rejected, (state, action) => {
        state.saveStatus = "failed";
        state.saveError = action.error.message ?? "Could not save recipe.";
      });
  },
});

//state assignment: redux toolkit uses Immer,
// so the apparent mutation - such as state.items.push(...)
// are turned into safe immutable updates
//Selectors let components read specific values from the slice instead of accessing the state shape directly
export const selectRecipes = (state) => state.recipes.items;
export const selectRecipesStatus = (state) => state.recipes.status;
export const selectRecipesError = (state) => state.recipes.error;
export const selectSaveStatus = (state) => state.recipes.saveStatus;
export const selectSaveError = (state) => state.recipes.saveError;
//is the reducer that store.js registers under recipes. That is why selectors use state.recipes
export default recipesSlice.reducer;
