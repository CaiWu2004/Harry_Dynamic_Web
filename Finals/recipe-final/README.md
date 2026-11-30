# Recipe Library — Final Project Requirements

## Goal

Rebuild my Midterm recipe library as a React app using Redux. Add a recipe history page, image search, and an interactive bookshelf display.

## Pages and components

- [ ] Create a recipe library page and a history page using React Router.
- [ ] Build reusable components for the navbar, recipe form, bookshelf, book spines, flipbook, and history page.
- [ ] Place a navbar at the top of the page.
- [ ] Arrange the navbar from left to right: hamburger button, logo, then navigation links aligned to the far right.
- [ ] Make the hamburger button open and close the recipe form.
- [ ] Make the logo navigate to the recipe library; use navigation links for the library and history pages.
- [ ] On narrow screens, let navigation links wrap or stack beneath the top row.
- [ ] Make the hamburger button accessible with a label, `aria-expanded`, and `aria-controls`.
- [ ] Use local React state for temporary UI interactions, such as opening the menu or selecting a book.

## Recipe features and history

- [ ] Add, edit, delete, search, and view recipes.
- [ ] Save an ISO-formatted `createdAt` timestamp with each recipe.
- [ ] Keep the original `createdAt` when editing a recipe.
- [ ] Show all recipes on the history page, newest first.
- [ ] Persist recipes and timestamps so history remains correct after reload.

## Recipe bookshelf and flipbook

- [ ] Display recipes as muted-color book spines on a horizontally browsable shelf.
- [ ] Lift a book slightly on hover.
- [ ] Open a 3D flipbook when a book is selected.
- [ ] Show the recipe title on the cover, with ingredients and instructions on pages.
- [ ] Allow page turning; close the flipbook when clicking outside or pressing Escape.
- [ ] Support keyboard and touch navigation; do not rely on hover alone.
- [ ] Give the flipbook dialog accessible labels and restore focus to the selected book when it closes.

## Redux

- [ ] Use Redux Toolkit with `configureStore`, slice reducers, and React Redux `<Provider>`.
- [ ] Keep shared recipe data and API loading/error status in Redux.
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

- [ ] Use JSON Server for recipe CRUD.
- [ ] Use Axios for frontend API requests.
- [ ] Search for a recipe image once when the recipe form is submitted.
- [ ] Display the first image result on the recipe book.
- [ ] Show a fallback image if there are no results or image search fails; do not lose the recipe because image search failed.
- [ ] Call the image provider through a server-side proxy, never directly from browser code.
- [ ] Keep the provider API key in a server-only `.env` file; never expose it to React/Vite or commit it.
- [ ] Ignore `.env` in Git and provide an `.env.example` with placeholder values only.
- [ ] Validate search input and return only the image data the app needs.
- [ ] Limit proxy requests to 10 per IP per minute and return a clear rate-limit error.
- [ ] Check the image provider’s own quota too; an IP limit does not cap total provider usage.

## Error handling and accessibility

- [ ] Show loading, empty, and recoverable error states for API requests.
- [ ] Show a full-page fallback for unexpected rendering errors.
- [ ] Show recoverable API errors in the relevant view, with a Retry action.
- [ ] Handle network errors, rate limits, no image results, and JSON Server failures.
- [ ] Use semantic HTML, labels, and accessible buttons.

## Styling

- [ ] Use Tailwind CSS for responsive layout and component styling.
- [ ] Use a warm ivory background and dark brown text.
- [ ] Use muted book-spine colors and cream flipbook pages.
- [ ] Use custom CSS where needed for the 3D page-turn effect.

## Local development

- [ ] Add and document commands for starting the Vite frontend, JSON Server, and image-search proxy.
- [ ] Keep the image-search server configuration separate from frontend configuration.

## Verification

- [ ] Confirm the app runs with `npm run dev`.
- [ ] Confirm it passes `npm run lint`.
- [ ] Confirm it builds with `npm run build`.
- [ ] Test recipe creation, editing, deletion, search, and persistence after reload.
- [ ] Test history ordering and confirm editing does not change `createdAt`.
- [ ] Test image-search success, no results, network failure, and rate limiting.
- [ ] Confirm no API key appears in frontend files or the built frontend.
