import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import RecipeForm from "./components/RecipeForm";
import Bookshelf from "./components/Bookshelf";
import {
  loadRecipes,
  selectRecipes,
  selectRecipesError,
  selectRecipesStatus,
  loadDeletionHistory,
  selectDeletionHistory,
  selectDeletionHistoryStatus,
  selectDeletionHistoryError,
} from "./features/recipesSlice";

function App() {
  const dispatch = useDispatch();
  const recipes = useSelector(selectRecipes);
  const status = useSelector(selectRecipesStatus);
  const error = useSelector(selectRecipesError);
  const [isFormOpen, setIsFormOpen] = useState(false);
  // The ☰ button, so focus can go back to it after the form closes.
  const formButtonRef = useRef(null);
  const deletionHistory = useSelector(selectDeletionHistory);
  const deletionHistoryStatus = useSelector(selectDeletionHistoryStatus);
  const deletionHistoryError = useSelector(selectDeletionHistoryError);

  // Called by RecipeForm (× button, Escape key, or after a successful save).
  // useCallback keeps the same function between renders, so the form's
  // setup (focus + Escape listener) doesn't re-run while you type.
  const closeForm = useCallback(() => {
    setIsFormOpen(false);
    requestAnimationFrame(() => formButtonRef.current?.focus());
  }, []);

  // While the form is open, stop the page behind it from scrolling.
  useEffect(() => {
    if (!isFormOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isFormOpen]);

  useEffect(() => {
    dispatch(loadRecipes());
    dispatch(loadDeletionHistory());
  }, [dispatch]);

  const historyEntries = [
    ...recipes.map((recipe, index) => ({
      id: `active-added-${recipe.id}-${index}`,
      title: recipe.title,
      action: "Added",
      timestamp: recipe.createdAt,
    })),
    ...deletionHistory.flatMap((entry) =>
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
  ].sort((first, second) => {
    const firstTime = Date.parse(first.timestamp ?? "");
    const secondTime = Date.parse(second.timestamp ?? "");

    return (
      (Number.isFinite(secondTime) ? secondTime : 0) -
      (Number.isFinite(firstTime) ? firstTime : 0)
    );
  });

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "font-bold underline underline-offset-4"
      : "hover:underline hover:underline-offset-4";

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Everything except the form. While the form is open, `inert` makes
          all of this unclickable and unfocusable, so only the form can be used. */}
      <div inert={isFormOpen}>
        <header className="flex flex-wrap items-center gap-4 border-b border-ink/20 p-4">
          <button
            ref={formButtonRef}
            type="button"
            onClick={() => setIsFormOpen(true)}
            aria-expanded={isFormOpen}
            aria-controls={isFormOpen ? "recipe-form-panel" : undefined}
            aria-label="Open recipe form"
            className="text-2xl"
          >
            ☰
          </button>

          <Link to="/" className="text-2xl font-bold">
            Recipe Library
          </Link>

          <nav
            aria-label="Main navigation"
            className="flex w-full flex-wrap justify-end gap-5 sm:ml-auto sm:w-auto"
          >
            <NavLink to="/" end className={navLinkClass}>
              Library
            </NavLink>
            <NavLink to="/history" className={navLinkClass}>
              History
            </NavLink>
          </nav>
        </header>

        <Routes>
          <Route
            path="/"
            element={
              <main id="library" className="p-6" aria-label="Recipe library">
                <h1 className="mb-6 text-3xl font-bold">Recipe Library</h1>

                {status === "loading" && <p>Loading recipes...</p>}
                {status === "failed" && <p role="alert">{error}</p>}
                {status === "succeeded" && recipes.length === 0 && (
                  <p>No recipes yet.</p>
                )}

                {recipes.length > 0 && <Bookshelf recipes={recipes} />}
              </main>
            }
          />

          <Route
            path="/history"
            element={
              <main className="p-6">
                <h1 className="mb-6 text-3xl font-bold">Recipe History</h1>

                {(status === "loading" ||
                  deletionHistoryStatus === "loading") && (
                  <p>Loading history...</p>
                )}

                {status === "failed" && <p role="alert">{error}</p>}

                {deletionHistoryStatus === "failed" && (
                  <p role="alert">{deletionHistoryError}</p>
                )}

                {status === "succeeded" &&
                  deletionHistoryStatus === "succeeded" &&
                  historyEntries.length === 0 && <p>No recipe history yet.</p>}

                {historyEntries.length > 0 && (
                  <ol className="space-y-3">
                    {historyEntries.map((entry) => {
                      const timestamp = Date.parse(entry.timestamp ?? "");
                      const date = Number.isFinite(timestamp)
                        ? new Date(timestamp).toLocaleString()
                        : "Date unavailable";

                      return (
                        <li
                          key={entry.id}
                          className="rounded border-l-4 border-book-ochre bg-card p-4"
                        >
                          <h2 className="font-bold">{entry.title}</h2>
                          <p className="text-sm">
                            {entry.action}: {date}
                          </p>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </main>
            }
          />

          <Route
            path="*"
            element={
              <main className="p-6">
                <h1 className="text-2xl font-bold">Page not found</h1>
                <Link to="/" className="underline">
                  Return to the recipe library
                </Link>
              </main>
            }
          />
        </Routes>
      </div>

      {/* Add-recipe pop-up. The dark overlay greys out the page behind it.
          Clicking the overlay does nothing: the form only closes through its
          × button, the Escape key, or a successful save (see RecipeForm). */}
      {isFormOpen && (
        <div
          id="recipe-form-panel"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/60 p-4 sm:items-center"
        >
          <RecipeForm onClose={closeForm} />
        </div>
      )}
    </div>
  );
}

export default App;
