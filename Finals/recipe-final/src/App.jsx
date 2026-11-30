import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  loadRecipes,
  selectRecipes,
  selectRecipesError,
  selectRecipesStatus,
} from "./features/recipesSlice";

function App() {
  const dispatch = useDispatch();
  const recipes = useSelector(selectRecipes);
  const status = useSelector(selectRecipesStatus);
  const error = useSelector(selectRecipesError);

  useEffect(() => {
    dispatch(loadRecipes());
  }, [dispatch]);

  return (
    <main
      className="min-h-screen bg-paper text-ink"
      aria-label="Recipe library"
    >
      <h1 className="text-3xl font-bold">Recipe Library</h1>

      {status === "loading" && <p>Loading recipes...</p>}
      {status === "failed" && <p role="alert">{error}</p>}
      {status === "succeeded" && recipes.length === 0 && <p>No Recipes Yet.</p>}

      {recipes.length > 0 && (
        <ul>
          {recipes.map((recipe) => (
            <li key={recipe.id}>{recipe.title}</li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default App;
