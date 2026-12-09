// RecipeImage: shows the picture for a recipe.
// - If the user gave their own image (imageUrl), show that.
// - Otherwise, search Unsplash with the recipe title and show the first result.
// Props come from RecipeFlipbook.jsx: title, imageUrl, className (for sizing).
import { useEffect, useState } from "react";
import { searchRecipeImage } from "../unsplash";

function RecipeImage({ title, imageUrl, className = "" }) {
  // The photo object from Unsplash (has urls, alt_description, user).
  const [photo, setPhoto] = useState(null);
  // Starts true so we show "Finding a photo..." right away, not "No photo".
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // The user's own image wins, so don't call Unsplash at all.
    if (imageUrl) return undefined;

    // If the book closes before Unsplash answers, `ignore` stops us from
    // updating a component that is no longer on screen.
    let ignore = false;

    const loadPhoto = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await searchRecipeImage(title);
        if (!ignore) setPhoto(result);
      } catch (err) {
        console.error(err);
        if (!ignore) {
          setError(err.limitReached ? err.message : "Could not load a photo.");
        }
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadPhoto();

    // Cleanup: runs when the book closes or the title changes.
    return () => {
      ignore = true;
    };
  }, [title, imageUrl]); // search again only if the title or imageUrl changes

  // 1. The user's own image.
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={title}
        className={`${className} w-full object-cover`}
      />
    );
  }

  // 2. Still loading, failed, or nothing found: show a placeholder.
  if (!photo) {
    return (
      <div
        className={`${className} flex w-full items-center justify-center bg-paper text-ink/70`}
      >
        {isLoading ? "Finding a photo..." : (error ?? "No photo found")}
      </div>
    );
  }

  // 3. The Unsplash photo, with the credit Unsplash requires.
  return (
    <div className={`${className} relative w-full`}>
      <img
        src={photo.urls.regular}
        alt={photo.alt_description ?? title}
        className="h-full w-full object-cover"
      />
      <p className="absolute bottom-0 left-0 right-0 bg-ink/60 px-3 py-1 text-xs text-card">
        Photo by{" "}
        <a
          href={photo.user.links.html}
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          {photo.user.name}
        </a>{" "}
        on Unsplash
      </p>
    </div>
  );
}

export default RecipeImage;
