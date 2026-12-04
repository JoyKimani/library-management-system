import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchApi } from "../api.js";
import Navbar from "../components/Navbar.jsx";

export default function BorrowRequestPage() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchApi(`/books/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then(setBook)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      });
    return () => controller.abort();
  }, [id]);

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
        body: JSON.stringify({ bookId: Number(id) }),
      });
      setMessage("Your borrow request was submitted.");
    } catch (requestError) {
      setError(requestError.message || "Unable to submit your borrow request.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="site-shell">
      <Navbar backTo={`/books/${id}`} />
      <main className="form-page">
        <span className="eyebrow">YOUR NEXT READ</span>
        <h1>Request to<br /><em>borrow.</em></h1>
        {book && <p className="form-intro">{book.title} by {book.author}</p>}
        {!book && !error && <p className="form-intro" role="status">Loading book details...</p>}
        <form className="account-form" onSubmit={handleSubmit}>
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="form-success" role="status">{message}</p>}
          <button className="button button-dark" type="submit" disabled={!book || isSubmitting || Boolean(message)}>
            {isSubmitting ? "Submitting..." : "Submit borrow request"}
          </button>
          <Link className="form-secondary-link" to={`/books/${id}`}>Return to book details</Link>
        </form>
      </main>
    </div>
  );
}
