// ShelfBook: one book standing on the shelf (a button).
// Rendered once per recipe by Bookshelf.jsx.
//
// Props from Bookshelf:
//   recipe        - the recipe this book stands for (its title is on the spine)
//   color         - spine color; also read by .shelf-book in index.css
//   height, width - size in px, so the books look uneven like a real shelf
//   isSelected    - true while this book is open
//   onSelect      - click: Bookshelf opens this recipe in the flipbook
//   onContextMenu - right-click: Bookshelf shows the delete menu

function ShelfBook({
  recipe,
  color,
  height,
  width,
  isSelected,
  onSelect,
  onContextMenu,
}) {
  return (
    // .shelf-book (index.css) draws the spine shading, the cream bands,
    // the book's top (::before) and the hover highlight (::after).
    <button
      type="button"
      onClick={onSelect}
      onContextMenu={onContextMenu}
      aria-pressed={isSelected}
      aria-label={`Select Recipe ${recipe.title}`}
      className="shelf-book flex items-center justify-center px-2 text-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      style={{
        "--book-color": color,
        height: `${height}px`,
        width: `${width}px`,
      }}
    >
      {/* Title written up the spine. max-h + overflow-hidden + text-ellipsis
          cut long titles off with "…" so they stay inside the spine. */}
      <span
        className="relative max-h-[calc(100%-56px)] overflow-hidden text-ellipsis border-y-2 border-current py-3 text-xl font-semibold"
        style={{
          writingMode: "vertical-rl",
          transform: "rotate(180deg)",
          whiteSpace: "nowrap",
        }}
      >
        {recipe.title}
      </span>
    </button>
  );
}

export default ShelfBook;
