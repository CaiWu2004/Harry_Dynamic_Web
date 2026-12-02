import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3001",
});

// ---- Unsplash search limit ----
// Unsplash demo keys allow 50 requests per hour. We stop at 40 to stay safe.
const MAX_SEARCHES_PER_HOUR = 40;
const ONE_HOUR = 60 * 60 * 1000; // in milliseconds
const SEARCH_TIMES_KEY = "unsplashSearchTimes"; // localStorage key

// ---- Food-only failsafe ----
// Unsplash can't filter by category, so we check each photo's description
// ourselves and only accept photos that mention food words.
const FOOD_WORDS = [
  "food",
  "dish",
  "meal",
  "dinner",
  "lunch",
  "breakfast",
  "dessert",
  "snack",
  "plate of",
  "bowl of",
  "served",
  "cooked",
  "baked",
  "fried",
  "grilled",
  "roasted",
  "homemade",
  "delicious",
  "recipe",
  "salad",
  "soup",
  "pasta",
  "noodles",
  "rice",
  "bread",
  "cake",
  "pizza",
  "burger",
  "sandwich",
  "curry",
  "stew",
  "sauce",
  "mashed",
  "potatoes",
  "vegetables",
  "meat",
  "chicken",
  "beef",
  "pork",
  "fish",
  "eggs",
  "cheese",
  "fruit",
];

// \b means "whole word": "rice" matches "rice" but not "price".
const FOOD_PATTERN = new RegExp(`\\b(${FOOD_WORDS.join("|")})\\b`);

// true if the photo's description mentions any food word.
const isFoodPhoto = (photo) => {
  const text =
    `${photo.alt_description ?? ""} ${photo.description ?? ""}`.toLowerCase();
  return FOOD_PATTERN.test(text);
};

// Remembers each title's search (title -> request), so reopening the same
// book reuses the result instead of calling Unsplash again.
const photoCache = new Map();

// Reads the saved search times, keeping only those from the last hour.
const getRecentSearchTimes = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(SEARCH_TIMES_KEY)) ?? [];
    return saved.filter((time) => Date.now() - time < ONE_HOUR);
  } catch {
    return []; // storage blocked or corrupted: start fresh
  }
};

const saveSearchTimes = (times) => {
  try {
    localStorage.setItem(SEARCH_TIMES_KEY, JSON.stringify(times));
  } catch {
    // storage blocked: the limit just won't survive a reload
  }
};

// Unsplash image search. Goes through the Vite proxy (see vite.config.js),
// which adds the API key, so the key never reaches the browser.
export const searchRecipeImage = async (term) => {
  const cacheKey = term.trim().toLowerCase();

  // 1. Already searched this title? Reuse it (no new request).
  if (photoCache.has(cacheKey)) {
    return photoCache.get(cacheKey);
  }

  // 2. Over the hourly limit? Stop before calling Unsplash.
  const recentTimes = getRecentSearchTimes();
  if (recentTimes.length >= MAX_SEARCHES_PER_HOUR) {
    const error = new Error("Image search limit reached. Try again later.");
    error.limitReached = true;
    throw error;
  }
  saveSearchTimes([...recentTimes, Date.now()]);

  const request = axios
    .get("/unsplash/search/photos", {
      params: {
        query: `${term} food`, // steer the search toward food photos
        per_page: 10, // get a few to choose from, in case some aren't food
        orientation: "portrait", // tall photos fit the book page better
      },
    })
    // first photo that passes the food check, or null if none do
    .then((response) => response.data.results.find(isFoodPhoto) ?? null);

  photoCache.set(cacheKey, request);

  try {
    return await request;
  } catch (error) {
    photoCache.delete(cacheKey); // don't cache failures, so it can retry
    throw error;
  }
};

export const fetchRecipes = async () => {
  const response = await api.get("/recipes");
  return response.data;
};

export const createRecipe = async (recipe) => {
  const response = await api.post("/recipes", recipe);
  return response.data;
};

export const updateRecipe = async (recipe) => {
  const response = await api.put(`/recipes/${recipe.id}`, recipe);
  return response.data;
};

// Saves an edited recipe, then adds an "edited" record to /history.
// previousTitle = the title before this edit (so renames can be shown).
export const updateRecipeAndRecordHistory = async (recipe, previousTitle) => {
  const savedRecipe = await updateRecipe(recipe);

  let historyRecord = null;
  try {
    const historyResponse = await api.post("/history", {
      type: "edited",
      // Ends in "Key", not "Id", for the same reason as deletedRecipeKey:
      // json-server would otherwise delete this record with the recipe.
      editedRecipeKey: savedRecipe.id,
      title: savedRecipe.title,
      previousTitle,
      editedAt: savedRecipe.updatedAt,
    });
    historyRecord = historyResponse.data;
  } catch (error) {
    // The edit itself was saved, so don't fail the whole save just because
    // the history note couldn't be written.
    console.error("Recipe saved, but the edit wasn't added to history:", error);
  }

  return { recipe: savedRecipe, historyRecord };
};

export const deleteRecipe = async (id) => {
  await api.delete(`/recipes/${id}`);
};

export const fetchHistory = async () => {
  const response = await api.get("/history");
  return response.data;
};

export const deleteRecipeAndRecordHistory = async (recipe) => {
  // Don't name this field "recipeId": json-server treats any field ending
  // in "Id" as a link to another collection ("recipeId" -> "recipes") and
  // deletes this history record when the recipe itself is deleted below.
  const historyResponse = await api.post("/history", {
    deletedRecipeKey: recipe.id,
    title: recipe.title,
    createdAt: recipe.createdAt ?? null,
    deletedAt: new Date().toISOString(),
  });

  const historyRecord = historyResponse.data;

  try {
    await deleteRecipe(recipe.id);
  } catch (deleteError) {
    try {
      await api.delete(`/history/${historyRecord.id}`);
    } catch (rollbackError) {
      throw new Error(
        `Recipe deletion failed: ${deleteError.message}. The temporary history record could not be removed: ${rollbackError.message}`,
        { cause: rollbackError },
      );
    }

    throw deleteError;
  }

  return { recipeId: recipe.id, historyRecord };
};
