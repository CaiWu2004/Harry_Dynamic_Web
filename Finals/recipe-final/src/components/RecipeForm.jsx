import { use, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addRecipe,
  selectSaveError,
  selectSaveStatus,
} from "../features/recipesSlice";

const emptyRecipe = {
  title: "",
  cookingTime: "",
  ingredients: "",
  instructions: "",
};

function RecipeForm() {
  const dispatch = useDispatch();
  const saveStatus = useSelector(selectSaveStatus);
  const saveError = useSelector(selectSaveError);
  const [recipe, setRecipe] = useState(emptyRecipe);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setRecipe((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const result = await dispatch(
      addRecipe({
        title: recipe.title.trim(),
        cookingTime: recipe.cookingTime,
        ingredients: recipe.ingredients.trim(),
        instructions: recipe.instructions.trim(),
      }),
    );

    if (addRecipe.fulfilled.match(result)) {
      setRecipe(emptyRecipe);
    }
  };

  const isSaving = saveStatus === "loading";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border-l-4 border-book-rust bg-card p-5"
    >
      <h2>Add a Recipe</h2>
      <label></label>
      <label></label>
      <label></label>
      <label></label>
    </form>
  );
}
