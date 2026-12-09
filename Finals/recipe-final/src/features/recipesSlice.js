//builds the redux reducer, createAsyncThunk handles async work
import {
  createAsyncThunk,
  createSelector,
  createSlice,
} from "@reduxjs/toolkit";

//renamed so its distinct from thunk
import {
  fetchRecipes as fetchRecipesRequest,
  createRecipe as createRecipeRequest,
  fetchHistory as fetchHistoryRequest,
  deleteRecipeAndRecordHistory,
  updateRecipeAndRecordHistory,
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

//recieves the edited recipe from the form, adds an "updatedAt" timestamp,
// saves it, and records the edit in history.
export const editRecipe = createAsyncThunk(
  "recipes/edit",
  async (recipe, { getState }) => {
    // The recipe as it was BEFORE this edit, to remember its old title.
    const previous = getState().recipes.items.find(
      (item) => item.id === recipe.id,
    );

    return updateRecipeAndRecordHistory(
      { ...recipe, updatedAt: new Date().toISOString() },
      previous?.title ?? recipe.title,
    );
  },
);

export const loadDeletionHistory = createAsyncThunk(
  "recipes/loadDeletionHistory",
  async () => fetchHistoryRequest(),
);

export const deleteRecipe = createAsyncThunk("recipes/delete", async (recipe) =>
  deleteRecipeAndRecordHistory(recipe),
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
    deleteStatus: "idle",
    deleteError: null,
    deletionHistory: [],
    deletionHistoryStatus: "idle",
    deletionHistoryError: null,
  },
  reducers: {
    //Clears an old save result, so a newly opened form starts fresh
    //instead of showing the error from a previous failed save
    resetSaveStatus: (state) => {
      state.saveStatus = "idle";
      state.saveError = null;
    },
  },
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
      })
      .addCase(deleteRecipe.pending, (state) => {
        state.deleteStatus = "loading";
        state.deleteError = null;
      })
      .addCase(deleteRecipe.fulfilled, (state, action) => {
        state.deleteStatus = "succeeded";
        state.items = state.items.filter(
          (recipe) => recipe.id !== action.payload.recipeId,
        );
        state.deletionHistory.push(action.payload.historyRecord);
      })
      .addCase(deleteRecipe.rejected, (state, action) => {
        state.deleteStatus = "failed";
        state.deleteError =
          action.error.message ?? "Could not delete recipe from library.";
      })
      .addCase(loadDeletionHistory.pending, (state) => {
        state.deletionHistoryStatus = "loading";
        state.deletionHistoryError = null;
      })
      .addCase(loadDeletionHistory.fulfilled, (state, action) => {
        state.deletionHistoryStatus = "succeeded";
        state.deletionHistory = action.payload;
      })
      .addCase(loadDeletionHistory.rejected, (state, action) => {
        state.deletionHistoryStatus = "failed";
        state.deletionHistoryError =
          action.error.message ?? "Could not load deletion history.";
      })
      .addCase(editRecipe.pending, (state) => {
        state.saveStatus = "loading";
        state.saveError = null;
      })
      .addCase(editRecipe.fulfilled, (state, action) => {
        state.saveStatus = "succeeded";
        const { recipe, historyRecord } = action.payload;
        //find the recipe with the same id and swap in the updated version
        const index = state.items.findIndex((item) => item.id === recipe.id);
        if (index !== -1) {
          state.items[index] = recipe;
        }
        // add the edit to history right away (no reload needed)
        if (historyRecord) {
          state.deletionHistory.push(historyRecord);
        }
      })
      .addCase(editRecipe.rejected, (state, action) => {
        state.saveStatus = "failed";
        state.saveError =
          action.error.message ?? "Could not update the recipe.";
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
export const selectDeleteStatus = (state) => state.recipes.deleteStatus;
export const selectDeleteError = (state) => state.recipes.deleteError;
export const selectDeletionHistory = (state) => state.recipes.deletionHistory;
export const selectDeletionHistoryStatus = (state) =>
  state.recipes.deletionHistoryStatus;
export const selectDeletionHistoryError = (state) =>
  state.recipes.deletionHistoryError;

// Turns a timestamp into a number for sorting (missing/bad dates count as 0).
const toTime = (timestamp) => {
  const time = Date.parse(timestamp ?? "");
  return Number.isFinite(time) ? time : 0;
};

// DERIVED value: the History page's list. It's built from the recipes and
// the /history records instead of being stored, so it can never disagree
// with them. createSelector remembers the result and only rebuilds the list
// when recipes or history actually change.
export const selectHistoryEntries = createSelector(
  [selectRecipes, selectDeletionHistory],
  (recipes, history) =>
    [
      // every recipe still in the library: one "Added" entry
      ...recipes.map((recipe) => ({
        id: `active-added-${recipe.id}`,
        title: recipe.title,
        action: "Added",
        timestamp: recipe.createdAt,
      })),
      ...history.flatMap((entry) =>
        entry.type === "edited"
          ? // an edit: one "Edited" entry
            [
              {
                id: `edited-${entry.id}`,
                title: entry.title,
                action:
                  entry.previousTitle && entry.previousTitle !== entry.title
                    ? `Edited (renamed from "${entry.previousTitle}")`
                    : "Edited",
                timestamp: entry.editedAt,
              },
            ]
          : // a deletion (older records have no type): "Added" + "Deleted"
            [
              {
                id: `deleted-added-${entry.id}`,
                title: entry.title,
                action: "Added",
                timestamp: entry.createdAt,
              },
              {
                id: `deleted-${entry.id}`,
                title: entry.title,
                action: "Deleted",
                timestamp: entry.deletedAt,
              },
            ],
      ),
    ].sort(
      (first, second) => toTime(second.timestamp) - toTime(first.timestamp),
    ),
);

//createSlice makes an action creator for each reducer above
export const { resetSaveStatus } = recipesSlice.actions;
//is the reducer that store.js registers under recipes. That is why selectors use state.recipes
export default recipesSlice.reducer;
