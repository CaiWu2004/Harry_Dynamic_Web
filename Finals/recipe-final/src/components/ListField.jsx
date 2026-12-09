// ListField: a group of text boxes for one list in the recipe form.
// Used twice in RecipeForm.jsx: once for ingredients, once for instructions.

// The form always shows at least 3 boxes.
const MIN_ITEMS = 3;

function ListField({ legend, itemLabel, items, onItemsChange }) {
  // Typing in box number `index`: copy the array with only that box changed.
  const updatedItem = (index, value) =>
    onItemsChange(items.map((item, i) => (i === index ? value : item)));

  // "+" adds an empty box at the end.
  const addItem = () => onItemsChange([...items, ""]);

  // "-" removes the last box, but never goes below MIN_ITEMS (3 boxes).
  const removeItem = () => {
    if (items.length > MIN_ITEMS) {
      onItemsChange(items.slice(0, -1));
    }
  };

  return (
    <fieldset className="mb-3">
      <legend className="mb-1 block">{legend}</legend>

      {items.map((item, index) => (
        <input
          key={index}
          value={item}
          onChange={(event) => updatedItem(index, event.target.value)}
          aria-label={`${itemLabel} ${index + 1}`}
          placeholder={`${itemLabel} ${index + 1}`}
          className="mb-1 w-full rounded border border-ink/30 bg-paper p-2"
        />
      ))}

      <div className="mt-2 flex justify-end gap-2">
        <button
          type="button"
          onClick={addItem}
          aria-label={`Add ${itemLabel}`}
          title={`Add ${itemLabel}`}
        >
          +
        </button>
        <button
          type="button"
          onClick={removeItem}
          disabled={items.length <= MIN_ITEMS}
          aria-label={`Remove ${itemLabel}`}
          title={`Remove ${itemLabel}`}
        >
          -
        </button>
      </div>
    </fieldset>
  );
}

export default ListField;
