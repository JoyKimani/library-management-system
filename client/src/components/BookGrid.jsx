import { useEffect, useState } from "react";
import { fetchApi } from "../api.js";
import BookCard from "./BookCard.jsx";

const PAGE_SIZE = 12;

export default function BookGrid({ genreId, search, page, onPageChange }) {
  const [books, setBooks] = useState([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("title");
  const [requestNumber, setRequestNumber] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (genreId) params.set("genreId", genreId);
    if (search) params.set("search", search);

    setStatus("loading");
    setError("");

    fetchApi(`/books?${params.toString()}`, { signal: controller.signal })
      .then((result) => {
        const results = Array.isArray(result) ? result : result?.data;
        if (!Array.isArray(results)) throw new Error("The library returned an unexpected book list.");
        setBooks(results);
        setTotal(typeof result.total === "number" ? result.total : results.length);
        setStatus("success");
      })
      .catch((requestError) => {
        if (requestError.name === "AbortError") return;
        setError(requestError.message || "We couldn't load the collection. Please try again.");
        setStatus("error");
      });

    return () => controller.abort();
  }, [genreId, search, page, requestNumber]);

  const sortedBooks = [...books].sort((a, b) =>
    String(a[sortBy] || "").localeCompare(String(b[sortBy] || ""), undefined, { sensitivity: "base" }),
  );
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section className="collection-section" aria-live="polite">
      <div className="collection-toolbar">
        <div className="collection-count">
          <span className="eyebrow">THE COLLECTION</span>
          <p>
            {status === "loading" ? "Finding your next read..." : `${total} ${total === 1 ? "book" : "books"} to explore`}
          </p>
        </div>
        <label className="sort-control">
          <span>Sort by</span>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort books by">
            <option value="title">Title</option>
            <option value="author">Author</option>
          </select>
        </label>
      </div>

      {status === "loading" && (
        <div className="book-grid" aria-label="Loading books">
          {Array.from({ length: 8 }, (_, index) => (
            <div className="skeleton-card" key={index}>
              <div className="skeleton-cover skeleton-shimmer" />
              <div className="skeleton-line short skeleton-shimmer" />
              <div className="skeleton-line skeleton-shimmer" />
              <div className="skeleton-line small skeleton-shimmer" />
            </div>
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="state-panel error-panel" role="alert">
          <span className="state-icon">!</span>
          <h2>We hit a little snag.</h2>
          <p>{error}</p>
          <button className="button button-dark" onClick={() => setRequestNumber((number) => number + 1)}>
            Try again
          </button>
        </div>
      )}

      {status === "success" && sortedBooks.length === 0 && (
        <div className="state-panel">
          <span className="state-icon">⌕</span>
          <h2>No books found</h2>
          <p>Try a different title, author, or genre and we’ll take another look.</p>
        </div>
      )}

      {status === "success" && sortedBooks.length > 0 && (
        <>
          <div className="book-grid">
            {sortedBooks.map((book, index) => (
              <BookCard key={book.id} book={book} index={(page - 1) * PAGE_SIZE + index} />
            ))}
          </div>
          {pageCount > 1 && (
            <nav className="pagination" aria-label="Book pages">
              <button
                className="button button-outline"
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1}
              >
                ← Previous
              </button>
              <span>Page {page} of {pageCount}</span>
              <button
                className="button button-outline"
                onClick={() => onPageChange(page + 1)}
                disabled={page >= pageCount}
              >
                Next →
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
