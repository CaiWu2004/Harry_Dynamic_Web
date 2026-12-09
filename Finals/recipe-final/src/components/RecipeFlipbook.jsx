// RecipeFlipBook: the pop-up open book that shows one recipe.
//
// Where it's connected:
//   - Rendered by Bookshelf.jsx when a book is clicked.
//   - Props from Bookshelf: recipe (one recipe object from the Redux store),
//     bookColor (the clicked spine's color), onClose (Bookshelf's
//     closeFlipbook, which unmounts this component).
//   - Makes no API calls and dispatches nothing; it only displays the recipe.
//   - All animation and 3D styling is in index.css under "Recipe book"
//     (classes starting with book-).
//
// Layout of the open book (desktop):
//   left page  = recipe image filling the whole page
//   right page = title, time, ingredients, instructions (scrolls on its own)
import { useEffect, useRef } from "react";
import RecipeImage from "./RecipeImage";
import RecipeDetails from "./RecipeDetails";

function RecipeFlipBook({
  recipe,
  bookColor = "#8b5e3c",
  onClose,
  onEdit,
  isEditing = false,
  onDelete,
  isDeleting = false,
}) {
  // The dialog element, focused on open so keyboard/screen-reader users land
  // inside the book.
  const dialogRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      // While the edit form is open on top, Escape belongs to the form,
      // so the book stays open.
      if (event.key === "Escape" && !isEditing) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    dialogRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, isEditing]);

  // Clicking the dark area around the book (not the book itself) closes it.
  const handleBackdropMouseDown = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    // Dark full-screen backdrop that the book floats on.
    <div
      role="presentation"
      onMouseDown={handleBackdropMouseDown}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-ink/60 p-4"
    >
      {/* The dialog. .book-scene adds the 3D perspective (the "camera") that
          makes the book's turn and the cover's swing look 3D. */}
      <section
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="flipbook-title"
        className="book-scene relative flex w-full max-w-260 justify-center outline-none"
      >
        {/* The whole book. .book-3d runs the book-present animation: it
            starts tilted with its page edges showing, turns to face you, then
            slides to center as the cover opens. --book-color is read by the
            cover and the border around the pages in index.css. */}
        <div className="book-3d" style={{ "--book-color": bookColor }}>
          {/* ---- The real, readable open book (what stays on screen) ---- */}
          {/* .book-case = the hardcover around both pages, in the book's
              color. During the animation its left half is hidden
              (book-case-reveal) and appears once the cover has landed. */}
          <div className="book-case">
            {/* Left page: the recipe image filling the page. Hidden on phones
                (see the @media rule in index.css). */}
            <div className="book-page book-page-left">
              <RecipeImage
                title={recipe.title}
                imageUrl={recipe.imageUrl}
                className="h-full"
              />
            </div>

            {/* Right page: all the recipe text. Scrolls by itself if the
                recipe is long. */}
            <div className="book-page book-page-right space-y-5 p-5 sm:p-8">
              <RecipeDetails recipe={recipe} />
            </div>
          </div>

          {/* ---- Animation-only layer (decorative, hidden from screen
              readers). It sits on top of .book-case during the opening and
              is hidden when the animation ends (book-anim-hide). ---- */}
          <div aria-hidden="true" className="book-anim">
            {/* The stack of page edges on the book's side, seen while the
                closed book is tilted. Hidden once the cover starts opening. */}
            <div className="book-edge" />

            {/* The front cover. Hinged on the spine, it swings 180° to the
                left (book-cover-open) and ends up lying where the left page is. */}
            <div className="book-cover">
              {/* Outside of the cover: book color + recipe title. */}
              <div className="book-cover-face book-cover-front">
                <span className="text-xs uppercase tracking-[0.3em] opacity-80">
                  Recipe
                </span>
                <span className="text-3xl font-bold">{recipe.title}</span>
              </div>
              {/* Inside of the cover, seen as it opens. It shows the same image
                  as the left page so nothing jumps when this layer is
                  swapped for the real book at the end. */}
              <div className="book-cover-face book-cover-inside">
                <div
                  className="book-cover-page"
                  style={
                    recipe.imageUrl
                      ? {
                          // JSON.stringify quotes the URL safely for CSS.
                          backgroundImage: `url(${JSON.stringify(recipe.imageUrl)})`,
                        }
                      : undefined
                  }
                />
              </div>
            </div>
          </div>
        </div>

        {/* Delete and Edit buttons, side by side above the book.
            Both are normal buttons, so they work with touch, mouse and
            keyboard (Tab + Enter), unlike the right-click menu. */}
        <div className="absolute -top-12 right-12 z-10 flex gap-2">
          {/* Delete: calls onDelete -> Bookshelf asks to confirm, then
              deletes the recipe and closes the book. */}
          <button
            type="button"
            onClick={onDelete}
            disabled={isDeleting}
            className="flex h-9 items-center rounded-full bg-card px-4 text-sm font-semibold text-red-800 shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>

          {/* Edit: calls onEdit -> Bookshelf opens the recipe form
              pre-filled with this recipe. */}
          <button
            type="button"
            onClick={onEdit}
            className="flex h-9 items-center rounded-full bg-card px-4 text-sm font-semibold text-ink shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card"
          >
            Edit
          </button>
        </div>

        {/* Close button: calls onClose -> Bookshelf's closeFlipbook. */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close recipe"
          className="absolute -top-12 right-0 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-card text-xl text-ink shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-card"
        >
          ×
        </button>
      </section>
    </div>
  );
}

export default RecipeFlipBook;
