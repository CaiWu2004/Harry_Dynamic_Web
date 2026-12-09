// RecipeDetails: the recipe's text on the right page of the open book:
// title, cooking time, ingredients and instructions.
// Rendered by RecipeFlipbook.jsx inside .book-page-right.
//
// Props: recipe (one recipe object from the Redux store).

// Turns ingredients/instructions into a clean array, whether the recipe stored
// them as an array or as one string (split on "," or new lines).
const toItems = (value, separator) => {
  const items = Array.isArray(value)
    ? value
    : String(value ?? "").split(separator);

  return items.map((item) => String(item).trim()).filter(Boolean);
};

function RecipeDetails({ recipe }) {
  const ingredients = toItems(recipe.ingredients, ",");
  const instructions = toItems(recipe.instructions, "\n");

  return (
    <>
      {/* id is referenced by the book dialog's aria-labelledby
          (RecipeFlipbook.jsx), so screen readers announce the title. */}
      <h2 id="flipbook-title" className="font-serif text-3xl font-bold">
        {recipe.title}
      </h2>

      <p className="border-y border-ink/15 py-2">
        <span className="font-bold">Time: </span>
        {recipe.cookingTime || "Not listed"}
      </p>

      <section>
        <h3 className="mb-3 text-xl font-bold">Ingredients</h3>
        {ingredients.length > 0 ? (
          <ul className="list-inside list-disc space-y-2">
            {ingredients.map((ingredient, index) => (
              <li key={`${index}-${ingredient}`}>{ingredient}</li>
            ))}
          </ul>
        ) : (
          <p>No ingredients listed.</p>
        )}
      </section>

      <section>
        <h3 className="mb-3 text-xl font-bold">Instructions</h3>
        {instructions.length > 0 ? (
          <ol className="list-inside list-decimal space-y-3">
            {instructions.map((instruction, index) => (
              <li key={`${index}-${instruction}`}>{instruction}</li>
            ))}
          </ol>
        ) : (
          <p>No instructions listed.</p>
        )}
      </section>
    </>
  );
}

export default RecipeDetails;
