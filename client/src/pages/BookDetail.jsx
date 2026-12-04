import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchApi } from "../api.js";
import { useReadingList } from "../context/ReadingListContext.jsx";
import Navbar from "../components/Navbar.jsx";

const coverTones = ["clay", "sage", "blue", "ochre", "rose"];

export default function BookDetail() {
  const { id } = useParams();
  const { readingList, addBook, removeBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    setError("");
    fetchApi(`/books/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then((result) => {
        if (!result || typeof result !== "object" || !result.id) {
          throw new Error("The library returned incomplete book information.");
        }
        setBook(result);
        setStatus("success");
      })
      .catch((requestError) => {
        if (requestError.name === "AbortError") return;
        setError(requestError.message || "We couldn't load this book. Please try again.");
        setStatus("error");
      });
    return () => controller.abort();
  }, [id]);

  const tone = coverTones[(Number(id) || 0) % coverTones.length];
  const isInReadingList = book && readingList.some((item) => String(item.id) === String(book.id));

  return (
    <div className="site-shell detail-shell">
      <Navbar backTo="/" />

      <main className="detail-main">
        <div className="detail-breadcrumb"><Link to="/">The collection</Link><span>/</span><span>{status === "success" ? book.title : "Book details"}</span></div>

        {status === "loading" && (
          <div className="detail-loading" role="status">
            <div className="detail-skeleton-cover skeleton-shimmer" />
            <div className="detail-skeleton-copy">
              <span className="skeleton-line short skeleton-shimmer" />
              <span className="skeleton-line skeleton-shimmer" />
              <span className="skeleton-line skeleton-shimmer" />
              <span className="skeleton-line small skeleton-shimmer" />
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="state-panel detail-state" role="alert">
            <span className="state-icon">!</span>
            <h1>We couldn't find that story.</h1>
            <p>{error}</p>
            <Link className="button button-dark" to="/">Return to the collection</Link>
          </div>
        )}

        {status === "success" && (
          <article className="detail-layout">
            <div className={`detail-cover book-cover ${tone}`}>
              {book.coverImage ? (
                <img src={book.coverImage} alt={`Cover of ${book.title}`} />
              ) : (
                <div className="cover-placeholder" aria-hidden="true">
                  <span className="cover-mark">B<span>·</span>C</span>
                  <span className="cover-rule" />
                  <span className="cover-genre">{book.genre?.name || "From the collection"}</span>
                </div>
              )}
              <span className="cover-spine" />
            </div>
            <div className="detail-copy">
              <span className="eyebrow"><span className="eyebrow-line" /> {book.genre?.name || "FROM THE COLLECTION"}</span>
              <h1>{book.title}</h1>
              <p className="detail-author">by {book.author}</p>
              <div className="detail-divider" />
              <span className="detail-label">A LITTLE ABOUT THE BOOK</span>
              <p className="detail-description">{book.description || "A story waiting to be discovered. Visit your library to learn more."}</p>
              <div className="detail-facts">
                <div><span className="detail-label">ISBN</span><span>{book.isbn || "Not listed"}</span></div>
                <div><span className="detail-label">COPIES</span><span>{book.availableCopies ?? 0} available of {book.totalCopies ?? 0}</span></div>
              </div>
              <div className="detail-availability">
                <span className={`availability-dot ${book.availableCopies > 0 ? "" : "dot-unavailable"}`} />
                {book.availableCopies > 0 ? "Ready when you are" : "This one is currently checked out"}
              </div>
              <div className="detail-actions">
                <button
                  className="button button-outline"
                  type="button"
                  onClick={() => isInReadingList ? removeBook(book.id) : addBook(book)}
                >
                  {isInReadingList ? "Remove from reading list" : "Add to reading list"}
                </button>
                <Link className="button button-dark" to={`/books/${book.id}/borrow`}>
                  Request to borrow
                </Link>
              </div>
              <Link className="button button-dark detail-back-button" to="/">← Explore more books</Link>
            </div>
          </article>
        )}
      </main>

      <footer className="site-footer">
        <Link className="wordmark footer-mark" to="/">
          <span className="wordmark-icon" aria-hidden="true">B<span>·</span>C</span>
          <span>between<br />the covers</span>
        </Link>
        <span>Made for readers, wherever you are in the story.</span>
        <Link to="/">Back to the shelves ↑</Link>
      </footer>
    </div>
  );
}
