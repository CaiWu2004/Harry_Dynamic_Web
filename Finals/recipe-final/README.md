1. What it's for, an who would use it
2. How to run it
3. The three skills
4. One architecture decision
5. What broke, and how did you worked it out
6. What you'd add with another week

# Recipe Library — Final Project Requirements

## Goal

Rebuild my Midterm recipe library as a React app using Redux. Add a recipe history page, image search, and an interactive bookshelf display.

## Pages and components

- [x] Create a recipe library page and a history page using React Router.
- [ ] Build reusable components for the navbar, recipe form, bookshelf, book spines, flipbook, and history page.
- [x] Place a navbar at the top of the page.
- [x] Arrange the navbar from left to right: hamburger button, logo, then navigation links aligned to the far right.
- [ ] Make the hamburger button open and close the recipe form.
- [x] Make the logo navigate to the recipe library; use navigation links for the library and history pages.
- [x] On narrow screens, let navigation links wrap or stack beneath the top row.
- [x] Make the hamburger button accessible with a label, `aria-expanded`, and `aria-controls`.
- [x] Use local React state for temporary UI interactions, such as opening the menu or selecting a book.

## Recipe features and history

- [ ] Add, edit, delete, search, and view recipes.
- [x] Save an ISO-formatted `createdAt` timestamp with each recipe.
- [x] Keep the original `createdAt` when editing a recipe.
- [x] Show all recipes on the history page, newest first.
- [x] Persist recipes and timestamps so history remains correct after reload.

## Recipe bookshelf and flipbook

- [x] Display recipes as muted-color book spines on a horizontally browsable shelf.
- [ ] Lift a book slightly on hover.
- [x] Open a 3D flipbook when a book is selected.
- [x] Show the recipe title on the cover, with ingredients and instructions on pages.
- [ ] Allow page turning; close the flipbook when clicking outside or pressing Escape.
- [x] Support keyboard and touch navigation; do not rely on hover alone.
- [x] Give the flipbook dialog accessible labels and restore focus to the selected book when it closes.

## Redux

- [x] Use Redux Toolkit with `configureStore`, slice reducers, and React Redux `<Provider>`.
- [x] Keep shared recipe data and API loading/error status in Redux.
- [ ] Use async actions for API requests and selectors for filtered and newest-first recipe lists.

## Recipe data

Each saved recipe should include:

- `id`
- `title`
- `cookingTime`
- `ingredients`
- `instructions`
- `imageUrl`
- `createdAt`

## APIs and image-search security

- [x] Use JSON Server for recipe CRUD.
- [x] Use Axios for frontend API requests.
- [ ] Search for a recipe image once when the recipe form is submitted.
- [x] Display the first image result on the recipe book.
- [ ] Show a fallback image if there are no results or image search fails; do not lose the recipe because image search failed.
- [x] Call the image provider through a server-side proxy, never directly from browser code.
- [x] Keep the provider API key in a server-only `.env` file; never expose it to React/Vite or commit it.
- [ ] Ignore `.env` in Git and provide an `.env.example` with placeholder values only.
- [ ] Validate search input and return only the image data the app needs.
- [ ] Limit proxy requests to 10 per IP per minute and return a clear rate-limit error.
- [ ] Check the image provider’s own quota too; an IP limit does not cap total provider usage.

## Error handling and accessibility

- [x] Show loading, empty, and recoverable error states for API requests.
- [ ] Show a full-page fallback for unexpected rendering errors.
- [ ] Show recoverable API errors in the relevant view, with a Retry action.
- [ ] Handle network errors, rate limits, no image results, and JSON Server failures.
- [x] Use semantic HTML, labels, and accessible buttons.

## Styling

- [x] Use Tailwind CSS for responsive layout and component styling.
- [x] Use a warm ivory background and dark brown text.
- [x] Use muted book-spine colors and cream flipbook pages.
- [x] Use custom CSS where needed for the 3D page-turn effect.

## Local development

- [ ] Add and document commands for starting the Vite frontend, JSON Server, and image-search proxy.
- [ ] Keep the image-search server configuration separate from frontend configuration.

## Verification

- [x] Confirm the app runs with `npm run dev`.
- [x] Confirm it passes `npm run lint`.
- [x] Confirm it builds with `npm run build`.
- [ ] Test recipe creation, editing, deletion, search, and persistence after reload.
- [ ] Test history ordering and confirm editing does not change `createdAt`.
- [ ] Test image-search success, no results, network failure, and rate limiting.
- [x] Confirm no API key appears in frontend files or the built frontend.

## Bug fixes

Bugs found while building and testing. Checked = fixed and re-tested.

- [x] History records were deleted by JSON Server together with the recipe (the `recipeId` field was renamed to `deletedRecipeKey`).
- [x] The book cover stayed on top of the left page after the opening animation, hiding the recipe image.
- [x] The edit form crashed or opened with empty ingredients (wrong `instructions` key and `.toSpliced` instead of `.slice`).
- [x] Focus did not return to the selected book when the flipbook closed.
- [x] An old save error appeared on a newly opened recipe form.
- [x] Recipes could only be deleted with right-click, so touch and keyboard users could not delete.
- [x] The Delete/Edit/× buttons floated at the window edge instead of the book (invalid `max-w-1040px` class).
- [x] The Delete/Edit/× buttons were cut off at the top of short screens.
- [x] Books overlapped each other on the shelf.
- [x] The hamburger's `aria-controls` pointed to a missing element while the form was closed.
- [x] The `RecipeImages.jsx` file name did not match its `RecipeImage` component.
- [ ] Pressing Tab can move focus out of the open book into the page behind it.
- [ ] Focus is lost after deleting a recipe from the open book.
- [ ] Image search only works with `npm run dev`, because the proxy is part of the Vite dev server.
- [ ] History shows a deleted recipe's "Added" entry under its last name instead of its original name.
- [ ] The delete error under the shelf never clears after it appears.
