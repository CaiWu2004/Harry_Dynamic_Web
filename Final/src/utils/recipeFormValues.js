// Helpers that convert between a saved recipe and the recipe form's values.
// Used by RecipeForm.jsx. No React here, just plain functions.

// A blank form: 3 empty boxes for ingredients and instructions.
export const createEmptyRecipe = () => ({
  imageUrl: "",
  title: "",
  cookingTime: "",
  ingredients: Array(3).fill(""),
  instructions: Array(3).fill(""),
});

// Turns a saved recipe into the shape the form uses.
// Ingredients/instructions may be saved as an array OR a single string,
// so both are handled. Lists are padded to at least 3 boxes, like a new form
const toLines = (value, separator) => {
  const lines = Array.isArray(value)
    ? value
    : String(value ?? "").split(separator);
  const cleaned = lines.map((line) => String(line).trim()).filter(Boolean);
  return [...cleaned, "", "", ""].slice(0, Math.max(cleaned.length, 3));
};

// Turns a saved recipe into the shape the form uses (for editing).
export const toFormRecipe = (savedRecipe) => ({
  imageUrl: savedRecipe.imageUrl ?? "",
  title: savedRecipe.title ?? "",
  cookingTime: savedRecipe.cookingTime ?? "",
  ingredients: toLines(savedRecipe.ingredients, ","),
  instructions: toLines(savedRecipe.instructions, "\n"),
});
