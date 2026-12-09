// HistoryPage: the /history page. Lists every recipe that was added, edited
// or deleted, newest first.
//
// Reads from Redux (no props): selectHistoryEntries builds the list from the
// recipes and the /history records (see recipesSlice.js). App.jsx loads
// that data when the app starts.
import { useSelector } from "react-redux";
import {
  selectHistoryEntries,
  selectRecipesStatus,
  selectRecipesError,
  selectDeletionHistoryStatus,
  selectDeletionHistoryError,
} from "../features/recipesSlice";

// "2026-12-08T15:04:00Z" -> "12/8/2026, 3:04:00 PM", or a fallback.
const formatDate = (timestamp) => {
  const time = Date.parse(timestamp ?? "");
  return Number.isFinite(time)
    ? new Date(time).toLocaleString()
    : "Date unavailable";
};

function HistoryPage() {
  const entries = useSelector(selectHistoryEntries);
  const recipesStatus = useSelector(selectRecipesStatus);
  const recipesError = useSelector(selectRecipesError);
  const historyStatus = useSelector(selectDeletionHistoryStatus);
  const historyError = useSelector(selectDeletionHistoryError);

  const isLoading = recipesStatus === "loading" || historyStatus === "loading";
  const isLoaded =
    recipesStatus === "succeeded" && historyStatus === "succeeded";

  return (
    <main className="p-6">
      <h1 className="mb-6 text-3xl font-bold">Recipe History</h1>

      {isLoading && <p>Loading history...</p>}
      {recipesStatus === "failed" && <p role="alert">{recipesError}</p>}
      {historyStatus === "failed" && <p role="alert">{historyError}</p>}
      {isLoaded && entries.length === 0 && <p>No recipe history yet.</p>}

      {entries.length > 0 && (
        <ol className="space-y-3">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="rounded border-l-4 border-book-ochre bg-card p-4"
            >
              <h2 className="font-bold">{entry.title}</h2>
              <p className="text-sm">
                {entry.action}: {formatDate(entry.timestamp)}
              </p>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}

export default HistoryPage;
