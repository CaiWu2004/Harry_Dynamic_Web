// Unsplash photo search for the recipe book's left page.
// Used by RecipeImage.jsx. Goes through the Vite proxy (/unsplash, see
// vite.config.js), which adds the API key, so the key never reaches the browser.
import axios from "axios";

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
