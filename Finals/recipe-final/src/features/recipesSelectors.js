// Selectors: how components read the recipes slice.
// Plain selectors return one stored value. selectHistoryEntries is a
// DERIVED value: it's computed from the store, never stored itself.
// All of them read state.recipes because store.js registers the slice
// under the name "recipes".
import { createSelector } from "@reduxjs/toolkit";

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
export const selectHistory = (state) => state.recipes.history;
export const selectHistoryStatus = (state) => state.recipes.historyStatus;
export const selectHistoryError = (state) => state.recipes.historyError;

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
  [selectRecipes, selectHistory],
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
