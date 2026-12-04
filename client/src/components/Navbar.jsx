import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext.jsx";

export default function Navbar({ backTo }) {
  const { readingList } = useReadingList();
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(window.localStorage.getItem("access_token")),
  );

  useEffect(() => {
    const updateAuthState = () => setIsAuthenticated(Boolean(window.localStorage.getItem("access_token")));
    window.addEventListener("storage", updateAuthState);
    window.addEventListener("auth-change", updateAuthState);
    return () => {
      window.removeEventListener("storage", updateAuthState);
      window.removeEventListener("auth-change", updateAuthState);
    };
  }, []);

  function handleLogout() {
    window.localStorage.removeItem("access_token");
    window.dispatchEvent(new Event("auth-change"));
  }

  return (
    <header className="site-header">
      <Link className="wordmark" to="/" aria-label="Between the Covers home">
        <span className="wordmark-icon" aria-hidden="true">B<span>·</span>C</span>
        <span>between<br />the covers</span>
      </Link>
      <nav className="header-nav app-nav" aria-label="Main navigation">
        {backTo ? (
          <Link className="nav-active" to={backTo}>← Back</Link>
        ) : (
          <Link to="/#collection">Browse books</Link>
        )}
        <Link to="/spaces/book">Book a space</Link>
        <Link className="reading-list-count" to="/borrow-requests/new" aria-label={`Submit reading list with ${readingList.length} books`}>
          Reading list <span className="count-badge">{readingList.length}</span>
        </Link>
        {isAuthenticated ? (
          <button className="nav-button" type="button" onClick={handleLogout}>Log out</button>
        ) : (
          <Link to="/login">Log in</Link>
        )}
      </nav>
    </header>
  );
}
