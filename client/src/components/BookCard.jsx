import { Link } from "react-router-dom";

const coverTones = ["clay", "sage", "blue", "ochre", "rose"];

export default function BookCard({ book, index = 0 }) {
  const genreName = book.genre?.name || "From the collection";
  const tone = coverTones[index % coverTones.length];

  return (
    <article className="book-card">
      <Link className="book-card-link" to={`/books/${book.id}`} aria-label={`View ${book.title} by ${book.author}`}>
        <div className={`book-cover ${tone}`}>
          {book.coverImage ? (
            <img src={book.coverImage} alt={`Cover of ${book.title}`} loading="lazy" />
          ) : (
            <div className="cover-placeholder" aria-hidden="true">
              <span className="cover-mark">B<span>·</span>C</span>
              <span className="cover-rule" />
              <span className="cover-genre">{genreName}</span>
            </div>
          )}
          <span className="cover-spine" />
        </div>
        <div className="book-card-copy">
          <span className="book-genre">{genreName}</span>
          <h2>{book.title}</h2>
          <p>by {book.author}</p>
        </div>
      </Link>
      <div className="book-card-footer">
        <span className={book.availableCopies > 0 ? "availability available" : "availability unavailable"}>
          <span className="availability-dot" />
          {book.availableCopies > 0 ? "Available" : "Currently out"}
        </span>
        <Link className="card-arrow" to={`/books/${book.id}`} aria-label={`View details for ${book.title}`}>
          ↗
        </Link>
      </div>
    </article>
  );
}
