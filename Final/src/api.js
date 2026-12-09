import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3001",
});

export const fetchRecipes = async () => {
  const response = await api.get("/recipes");
  return response.data;
};

export const createRecipe = async (recipe) => {
  const response = await api.post("/recipes", recipe);
  return response.data;
};

export const updateRecipe = async (recipe) => {
  const response = await api.put(`/recipes/${recipe.id}`, recipe);
  return response.data;
};

// Saves an edited recipe, then adds an "edited" record to /history.
// previousTitle = the title before this edit (so renames can be shown).
export const updateRecipeAndRecordHistory = async (recipe, previousTitle) => {
  const savedRecipe = await updateRecipe(recipe);

  let historyRecord = null;
  try {
    const historyResponse = await api.post("/history", {
      type: "edited",
      // Ends in "Key", not "Id", for the same reason as deletedRecipeKey:
      // json-server would otherwise delete this record with the recipe.
      editedRecipeKey: savedRecipe.id,
      title: savedRecipe.title,
      previousTitle,
      editedAt: savedRecipe.updatedAt,
    });
    historyRecord = historyResponse.data;
  } catch (error) {
    // The edit itself was saved, so don't fail the whole save just because
    // the history note couldn't be written.
    console.error("Recipe saved, but the edit wasn't added to history:", error);
  }

  return { recipe: savedRecipe, historyRecord };
};

export const deleteRecipe = async (id) => {
  await api.delete(`/recipes/${id}`);
};

export const fetchHistory = async () => {
  const response = await api.get("/history");
  return response.data;
};

export const deleteRecipeAndRecordHistory = async (recipe) => {
  // Don't name this field "recipeId": json-server treats any field ending
  // in "Id" as a link to another collection ("recipeId" -> "recipes") and
  // deletes this history record when the recipe itself is deleted below.
  const historyResponse = await api.post("/history", {
    deletedRecipeKey: recipe.id,
    title: recipe.title,
    createdAt: recipe.createdAt ?? null,
    deletedAt: new Date().toISOString(),
  });

  const historyRecord = historyResponse.data;

  try {
    await deleteRecipe(recipe.id);
  } catch (deleteError) {
    try {
      await api.delete(`/history/${historyRecord.id}`);
    } catch (rollbackError) {
      throw new Error(
        `Recipe deletion failed: ${deleteError.message}. The temporary history record could not be removed: ${rollbackError.message}`,
        { cause: rollbackError },
      );
    }

    throw deleteError;
  }

  return { recipeId: recipe.id, historyRecord };
};
