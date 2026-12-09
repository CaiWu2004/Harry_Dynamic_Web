// Bookshelf: draws every recipe as a book standing on a shelf, and opens the
// clicked one in <RecipeFlipBook>.
//
// Where the data comes from (this file makes no API calls itself):
//   db.json --(json-server, GET /recipes)--> api.js fetchRecipes()
//   --> recipesSlice.js loadRecipes thunk --> Redux store
//   --> App.jsx useSelector(selectRecipes) --> <Bookshelf recipes={recipes} />
//
// Where it pushes to: the open book's Delete button dispatches deleteRecipe;
// the right-click menu is in BookContextMenu.jsx. Styles: index.css "Bookshelf".
import { useRef, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import ShelfBook from "./ShelfBook";
import BookContextMenu from "./BookContextMenu";
import { deleteRecipe } from "../features/recipesSlice";
import {
  selectDeleteStatus,
  selectDeleteError,
} from "../features/recipesSelectors";
import RecipeFlipBook from "./RecipeFlipbook";
import RecipeForm from "./RecipeForm";

// Spine colors, reused in order (book 7 gets color 1 again).
// The chosen color is also handed to the open book so its cover matches.
const bookColors = [
  "#625b9d",
  "#3f7968",
  "#a7553d",
  "#99516a",
  "#98743d",
  "#4d7295",
];

function Bookshelf({ recipes }) {
  // The id of the open recipe (null = no book open).
  // We store only the id and look the recipe up from `recipes` every render,
  // so after an edit the open book shows the updated recipe right away.
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);
  const selectedRecipe =
    recipes.find((recipe) => recipe.id === selectedRecipeId) ?? null;
  // true while the edit form is open on top of the book
  const [isEditing, setIsEditing] = useState(false);
  // Spine color of the clicked book, passed to RecipeFlipBook as bookColor.
  const [selectedBookColor, setSelectedBookColor] = useState(null);
  // The clicked book's <button>, so keyboard focus can return to it on close.
  const selectedBookRef = useRef(null);

  // Heights/widths cycle like the colors so the shelf looks uneven and real.
  const bookHeights = [330, 390, 350, 420, 365, 405];
  const bookWidths = [72, 86, 78, 94, 80, 90];

  //delete a recipe from the library. The thunk handles the api call and the store update.
  const dispatch = useDispatch();
  const deleteStatus = useSelector(selectDeleteStatus);
  const deleteError = useSelector(selectDeleteError);
  const [contextMenu, setContextMenu] = useState(null);

  // Clicking a book: remember the button, the recipe and its color.
  // Setting selectedRecipe is what mounts <RecipeFlipBook> below, which
  // starts the opening animation (book-present / book-cover-open in index.css).
  const handleBookSelect = (recipe, index, event) => {
    selectedBookRef.current = event.currentTarget;
    setSelectedRecipeId(recipe.id);
    setSelectedBookColor(bookColors[index % bookColors.length]);
  };
  //pop up that ask if you want to delete the recipe. If yes, dispatch the deleteRecipe thunk.
  const handleBookContextMenu = (event, recipe) => {
    event.preventDefault();

    setContextMenu({
      recipe,
      x: Math.max(8, Math.min(event.clientX, window.innerWidth - 200)),
      y: Math.max(8, Math.min(event.clientY, window.innerHeight - 100)),
    });
  };

  // Passed to RecipeFlipBook as onClose (called by the × button, Escape key,
  // or a click on the dark backdrop). Unmounts the book and puts focus back
  // on the shelf book that was opened.
  const closeFlipbook = () => {
    setSelectedRecipeId(null);
    setSelectedBookColor(null);
    requestAnimationFrame(() => selectedBookRef.current?.focus());
  };

  // Passed to RecipeFlipBook as onEdit: the Edit button opens the form.
  const openEditForm = () => setIsEditing(true);

  // Passed to RecipeFlipBook as onDelete: the Delete button in the open book.
  // Works on touch screens and with the keyboard (the right-click menu doesn't).
  const deleteOpenRecipe = async () => {
    if (!selectedRecipe) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete the recipe "${selectedRecipe.title}"? This action cannot be undone.`,
    );
    if (!confirmed) return;

    const result = await dispatch(deleteRecipe(selectedRecipe));

    if (deleteRecipe.fulfilled.match(result)) {
      // The recipe is gone, so close the book.
      setSelectedRecipeId(null);
      setSelectedBookColor(null);
    } else {
      // The book covers the shelf, where delete errors normally appear,
      // so show this one in a pop-up instead.
      window.alert(`Could not delete recipe: ${result.error.message}`);
    }
  };

  // Passed to RecipeForm as onClose (× button, Escape, or a successful save).
  // useCallback keeps the same function between renders, so the form's setup
  // (focus + Escape listener) doesn't re-run while you type. Same reason as
  // closeForm in App.jsx.
  const closeEditForm = useCallback(() => setIsEditing(false), []);

  // Passed to BookContextMenu as onClose. useCallback keeps the same
  // function between renders, so the menu's listeners aren't re-added.
  const closeContextMenu = useCallback(() => setContextMenu(null), []);

  return (
    <section aria-label="Recipe bookshelf" className="mt-8">
      <h2 className="mb-4 text-2xl font-bold">Your Recipes</h2>

      {/* .bookcase = the shaded back wall behind the books (index.css).
          overflow-x-auto lets the shelf scroll sideways when there are many
          books; pt-10 leaves room above the tallest book.
          min-h-[70vh] makes the bookcase fill most of the window, and
          flex + justify-end keeps the books and plank at its bottom. */}
      <div className="bookcase flex min-h-[70vh] flex-col justify-end overflow-x-auto px-4 pb-6 pt-10">
        {/* w-max min-w-full: this wrapper is as wide as the row of books (or
            the whole bookcase, if wider) so the plank below always spans
            under every book, even while scrolling. */}
        <div className="w-max min-w-full">
          {/* The row of books. items-end lines up the bottoms of books with
              different heights; gap-1.5 keeps books from touching. */}
          <ul className="shelf-row m-0 flex min-w-max list-none items-end gap-1.5 px-3">
            {recipes.map((recipe, index) => (
              <li key={recipe.id}>
                <ShelfBook
                  recipe={recipe}
                  color={bookColors[index % bookColors.length]}
                  height={bookHeights[index % bookHeights.length]}
                  width={bookWidths[index % bookWidths.length]}
                  isSelected={selectedRecipeId === recipe.id}
                  onSelect={(event) => handleBookSelect(recipe, index, event)}
                  onContextMenu={(event) =>
                    handleBookContextMenu(event, recipe)
                  }
                />
              </li>
            ))}
          </ul>
          {/* The wooden shelf the books stand on (decorative only). */}
          <div aria-hidden="true" className="shelf-plank" />
        </div>
      </div>
      {contextMenu && (
        <BookContextMenu
          recipe={contextMenu.recipe}
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={closeContextMenu}
        />
      )}

      {deleteStatus === "loading" && (
        <p role="status" className="mt-3">
          Deleting recipe...
        </p>
      )}

      {deleteError && (
        <p role="alert" className="mt-3 text-red-700">
          Could not delete recipe: {deleteError}
        </p>
      )}
      {selectedRecipe && (
        // inert while editing: the book behind the form can't be clicked or
        // tabbed to (same idea as the add form in App.jsx).
        <div inert={isEditing}>
          <RecipeFlipBook
            recipe={selectedRecipe}
            bookColor={selectedBookColor}
            onClose={closeFlipbook}
            onEdit={openEditForm}
            isEditing={isEditing}
            onDelete={deleteOpenRecipe}
            isDeleting={deleteStatus === "loading"}
          />
        </div>
      )}

      {/* Edit form, on top of the open book. recipeToEdit makes RecipeForm
          start filled in and save with editRecipe (see RecipeForm.jsx). */}
      {isEditing && selectedRecipe && (
        <div className="fixed inset-0 z-60 flex items-start justify-center overflow-y-auto bg-ink/60 p-4 sm:items-center">
          <RecipeForm recipeToEdit={selectedRecipe} onClose={closeEditForm} />
        </div>
      )}
    </section>
  );
}
export default Bookshelf;
