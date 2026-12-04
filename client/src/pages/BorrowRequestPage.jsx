import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchApi } from "../api.js";
import Navbar from "../components/Navbar.jsx";
import { useReadingList } from "../context/ReadingListContext.jsx";

export default function BorrowRequestPage() {
  const { id } = useParams();
  const { readingList, clearList } = useReadingList();
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return undefined;
    const savedBook = readingList.find((item) => String(item.id) === String(id));
    if (savedBook) {
      setBook(savedBook);
      return undefined;
    }

    const controller = new AbortController();
    fetchApi(`/books/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then(setBook)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      });
    return () => controller.abort();
  }, [id, readingList]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);
    try {
      await fetchApi("/borrow-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${window.localStorage.getItem("access_token")}`,
        },
        body: JSON.stringify({
          bookIds: (id ? [book] : readingList).map((item) => Number(item.id)),
        }),
      });
      setMessage(`Your request for ${id ? "this book" : `${readingList.length} books`} was submitted.`);
      if (!id) clearList();
    } catch (requestError) {
      setError(requestError.message || "Unable to submit your borrow request.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="site-shell">
      <Navbar backTo={id ? `/books/${id}` : "/"} />
      <main className="form-page">
        <span className="eyebrow">{id ? "YOUR NEXT READ" : "YOUR READING LIST"}</span>
        <h1>Request to<br /><em>borrow.</em></h1>
        {id && book && <p className="form-intro">{book.title} by {book.author}</p>}
        {!id && readingList.length > 0 && (
          <ul className="request-book-list">
            {readingList.map((item) => <li key={item.id}>{item.title} <span>by {item.author}</span></li>)}
          </ul>
        )}
        {id && !book && !error && <p className="form-intro" role="status">Loading book details...</p>}
        <form className="account-form" onSubmit={handleSubmit}>
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="form-success" role="status">{message}</p>}
          {!id && readingList.length === 0 && (
            <p className="form-intro">Your reading list is empty. Add books before requesting to borrow.</p>
          )}
          <button
            className="button button-dark"
            type="submit"
            disabled={!(id ? book : readingList.length > 0) || isSubmitting || Boolean(message)}
          >
            {isSubmitting ? "Submitting..." : "Submit borrow request"}
          </button>
          <Link className="form-secondary-link" to={id ? `/books/${id}` : "/"}>Return to the collection</Link>
        </form>
      </main>
    </div>
  );
}
