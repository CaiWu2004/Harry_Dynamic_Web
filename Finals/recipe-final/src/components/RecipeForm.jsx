import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ListField from "./ListField";
import { createEmptyRecipe, toFormRecipe } from "../utils/recipeFormValues";
import {
  addRecipe,
  editRecipe,
  resetSaveStatus,
} from "../features/recipesSlice";
import {
  selectSaveError,
  selectSaveStatus,
} from "../features/recipesSelectors";

// RecipeForm: the "Add a Recipe" pop-up, opened by the ☰ button in App.jsx.
// onClose (from App.jsx) closes the pop-up; it's called by the × button,
// the Escape key, and after the recipe saves successfully.
function RecipeForm({ onClose, recipeToEdit = null }) {
  const dispatch = useDispatch();
  // The form element, focused when the pop-up opens.
  const formRef = useRef(null);
  // lets the form disable the submit button and show "saving..." while the api request is running.
  const saveStatus = useSelector(selectSaveStatus);
  //lets it display an error if saving fails
  const saveError = useSelector(selectSaveError);
  //editing: start with the recipe's current value. Adding: start empty
  const [recipe, setRecipe] = useState(() =>
    recipeToEdit ? toFormRecipe(recipeToEdit) : createEmptyRecipe(),
  );
  //true when this form is editing an existing recipe
  const isEditing = Boolean(recipeToEdit);
  const [validationError, setValidationError] = useState("");

  // When this form opens, clear any old save error from a previous form.
  useEffect(() => {
    dispatch(resetSaveStatus());
  }, [dispatch]);
  // On open: move focus into the form and let Escape close it.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    formRef.current?.querySelector("input")?.focus();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  // Title and cooking time. (The list boxes are handled by ListField.)
  const handleChange = (event) => {
    const { name, value } = event.target;
    setRecipe((current) => ({ ...current, [name]: value }));
  };

  // ListField hands back the whole new list; save it under that field.
  // setList("ingredients") returns a function that saves into ingredients.
  const setList = (field) => (items) =>
    setRecipe((current) => ({ ...current, [field]: items }));

  const handleSubmit = async (event) => {
    event.preventDefault();

    const title = recipe.title.trim();
    const ingredients = recipe.ingredients
      .map((item) => item.trim())
      .filter(Boolean);
    const instructions = recipe.instructions
      .map((item) => item.trim())
      .filter(Boolean);

    if (
      !title ||
      !recipe.cookingTime ||
      ingredients.length === 0 ||
      instructions.length === 0
    ) {
      setValidationError("Please fill in all required fields.");
      return;
    }

    setValidationError("");

    // The values from the form, cleaned up above.
    const formValues = {
      imageUrl: recipe.imageUrl,
      title,
      cookingTime: recipe.cookingTime,
      ingredients,
      instructions,
    };

    // Editing: keep everything about the saved recipe (id, createdAt, ...)
    // and put the new form values on top. Adding: just the form values.
    const thunk = isEditing ? editRecipe : addRecipe;
    const result = await dispatch(
      isEditing
        ? editRecipe({ ...recipeToEdit, ...formValues })
        : addRecipe(formValues),
    );

    // Saved: clear the form and close the pop-up. Redux updates the shelf
    // (addRecipe adds a new book, editRecipe swaps in the edited one).
    if (thunk.fulfilled.match(result)) {
      setRecipe(createEmptyRecipe());
      onClose();
    }
  };

  const isSaving = saveStatus === "loading";

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-form-title"
      className="relative my-auto w-full max-w-xl rounded-lg border-l-4 border-book-rust bg-card p-4 shadow-2xl"
    >
      {/* Close button: exits without saving. */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close recipe form"
        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-xl hover:bg-paper focus-visible:outline-2 focus-visible:outline-ink"
      >
        ×
      </button>

      <h2 id="recipe-form-title" className="mb-4 text-xl font-bold">
        {isEditing ? "Edit Recipe" : "Add a Recipe"}
      </h2>
      <label htmlFor="recipe-title" className="mb-3 block">
        <span className="mb-1 block">Recipe Name</span>
        <input
          id="recipe-title"
          name="title"
          value={recipe.title}
          onChange={handleChange}
          required
          className="w-full rounded border border-ink/30 bg-paper p-2"
        />
      </label>

      <label htmlFor="recipe-cooking-time" className="mb-3 block">
        <span className="mb-1 block">Cooking Time</span>
        <select
          id="recipe-cooking-time"
          name="cookingTime"
          value={recipe.cookingTime}
          onChange={handleChange}
          required
          className="w-full rounded border border-ink/30 bg-paper p-2"
        >
          <option value="">Choose an Estimated Cooking Time</option>
          <option value="under 15 min">Under 15 Minutes</option>
          <option value="15-30 min">15-30 Minutes</option>
          <option value="30-60 min">30-60 Minutes</option>
          <option value="over 60 min">Over 60 Minutes</option>
        </select>
      </label>

      <ListField
        legend="Ingredients"
        itemLabel="Ingredient"
        items={recipe.ingredients}
        onItemsChange={setList("ingredients")}
      />

      <ListField
        legend="Instructions"
        itemLabel="Instruction"
        items={recipe.instructions}
        onItemsChange={setList("instructions")}
      />

      {validationError && <p role="alert">{validationError}</p>}
      {saveStatus === "failed" && <p role="alert">{saveError}</p>}

      <button
        type="submit"
        disabled={isSaving}
        className="rounded bg-book-rust px-4 py-2 font-semibold text-card disabled:opacity-60"
      >
        {isSaving ? "Saving..." : isEditing ? "Save Changes" : "Save Recipe"}
      </button>
    </form>
  );
}

export default RecipeForm;
