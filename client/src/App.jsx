import { Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage.jsx";
import BookDetail from "./pages/BookDetail.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/books/:id" element={<BookDetail />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function NotFound() {
  return (
    <main className="not-found">
      <span className="eyebrow">404 · LOST IN THE STACKS</span>
      <h1>This page isn't on our shelves.</h1>
      <a className="button button-dark" href="/">
        Back to the collection
      </a>
    </main>
  );
}
