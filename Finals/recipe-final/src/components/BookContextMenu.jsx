// BookContextMenu: the small menu shown when you right-click a shelf book.
// Opened by Bookshelf.jsx (handleBookContextMenu).
//
// Props from Bookshelf:
//   recipe  - the right-clicked recipe
//   x, y    - where to show the menu (near the mouse)
//   onClose - hides the menu (Bookshelf sets contextMenu back to null)
//
// Dispatches: deleteRecipe (recipesSlice.js) when you confirm a delete.
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { deleteRecipe } from "../features/recipesSlice";
import { selectDeleteStatus } from "../features/recipesSelectors";

function BookContextMenu({ recipe, x, y, onClose }) {
  const dispatch = useDispatch();
  const isDeleting = useSelector(selectDeleteStatus) === "loading";

  // While the menu is open, a click anywhere or the Escape key closes it.
  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("click", onClose);
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("click", onClose);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose]);

  // Ask first; if yes, the deleteRecipe thunk deletes it and records history.
  const handleDelete = () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the recipe "${recipe.title}"? This action cannot be undone.`,
    );

    onClose();

    if (confirmed) {
      dispatch(deleteRecipe(recipe));
    }
  };

  return (
    <div
      role="menu"
      aria-label={`Actions for ${recipe.title}`}
      onContextMenu={(event) => event.preventDefault()}
      className="fixed z-60 min-w-48 rounded border border-ink/20 bg-card p-1 text-ink shadow-xl"
      style={{ left: x, top: y }}
    >
      <button
        type="button"
        role="menuitem"
        onClick={handleDelete}
        disabled={isDeleting}
        className="block w-full rounded px-3 py-2 text-left hover:bg-paper disabled:opacity-50"
      >
        Delete recipe
      </button>

      <button
        type="button"
        role="menuitem"
        onClick={onClose}
        className="block w-full rounded px-3 py-2 text-left hover:bg-paper"
      >
        Cancel
      </button>
    </div>
  );
}

export default BookContextMenu;
