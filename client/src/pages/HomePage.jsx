import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchApi } from "../api.js";
import BookGrid from "../components/BookGrid.jsx";
import SearchBar from "../components/SearchBar.jsx";

export default function HomePage() {
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState("");
  const [genreId, setGenreId] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    fetchApi("/genres", { signal: controller.signal })
      .then((result) => {
        if (!Array.isArray(result)) throw new Error("The library returned an unexpected genre list.");
        setGenres(result);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setGenreError(error.message);
      });
    return () => controller.abort();
  }, []);

  const handleSearch = useCallback((value) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleGenreChange = (nextGenreId) => {
    setGenreId(nextGenreId);
    setPage(1);
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <Link className="wordmark" to="/" aria-label="Between the Covers home">
          <span className="wordmark-icon" aria-hidden="true">B<span>·</span>C</span>
          <span>between<br />the covers</span>
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <a className="nav-active" href="#collection">Browse books</a>
          <span className="header-note"><span className="open-dot" /> Your neighborhood library</span>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-decoration decoration-one" />
          <div className="hero-decoration decoration-two" />
          <div className="hero-content">
            <span className="eyebrow hero-eyebrow"><span className="eyebrow-line" /> A GOOD BOOK IS CLOSER THAN YOU THINK</span>
            <h1>Find your next<br /><em>favorite chapter.</em></h1>
            <p className="hero-description">
              A little curiosity goes a long way. Browse the shelves, follow a feeling, and see where a story takes you.
            </p>
            <a className="hero-link" href="#collection">Explore the collection <span>↓</span></a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-sun" />
            <div className="hero-book book-back"><span>THE ART<br />OF SLOW<br />LIVING</span></div>
            <div className="hero-book book-middle"><span>WILD<br />PLACES</span></div>
            <div className="hero-book book-front"><span>A FIELD<br />GUIDE TO<br />WONDER</span><i>VOL. 01</i></div>
            <div className="hero-flower">✳</div>
            <span className="hero-art-caption">Stories worth staying in for.</span>
          </div>
          <div className="hero-bottom">
            <span>01 — YOUR NEXT READ</span>
            <span>TAKE YOUR TIME. STAY A WHILE.</span>
          </div>
        </section>

        <section className="browse-area" id="collection">
          <div className="browse-heading">
            <div>
              <span className="eyebrow">A SHELF FOR EVERY MOOD</span>
              <h2>What are you <em>in the mood for?</em></h2>
            </div>
            <span className="browse-aside">A good story always finds its way.</span>
          </div>

          <div className="catalog-controls">
            <SearchBar onSearch={handleSearch} />
            <div className="genre-filter" role="group" aria-label="Filter by genre">
              <button
                className={`genre-chip ${genreId === "" ? "selected" : ""}`}
                onClick={() => handleGenreChange("")}
                aria-pressed={genreId === ""}
              >
                All books
              </button>
              {genres.map((genre) => (
                <button
                  className={`genre-chip ${genreId === String(genre.id) ? "selected" : ""}`}
                  key={genre.id}
                  onClick={() => handleGenreChange(String(genre.id))}
                  aria-pressed={genreId === String(genre.id)}
                >
                  {genre.name}
                </button>
              ))}
            </div>
          </div>

          {genreError && (
            <p className="genre-error" role="alert">
              Genre filters couldn’t load: {genreError}
            </p>
          )}

          <BookGrid
            genreId={genreId}
            search={search}
            page={page}
            onPageChange={setPage}
          />
        </section>
      </main>

      <footer className="site-footer">
        <Link className="wordmark footer-mark" to="/">
          <span className="wordmark-icon" aria-hidden="true">B<span>·</span>C</span>
          <span>between<br />the covers</span>
        </Link>
        <span>Made for readers, wherever you are in the story.</span>
        <a href="#collection">Back to the shelves ↑</a>
      </footer>
    </div>
  );
}
