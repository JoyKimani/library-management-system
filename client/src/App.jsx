import { Route, Routes } from "react-router-dom";
import { ReadingListProvider } from "./context/ReadingListContext.jsx";
import BorrowRequestPage from "./pages/BorrowRequestPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import BookDetail from "./pages/BookDetail.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import SpaceBookingPage from "./pages/SpaceBookingPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

export default function App() {
  return (
    <ReadingListProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/borrow-requests/new" element={
          <ProtectedRoute><BorrowRequestPage /></ProtectedRoute>
        } />
        <Route path="/spaces/book" element={
          <ProtectedRoute><SpaceBookingPage /></ProtectedRoute>
        } />
        <Route path="/books/:id/borrow" element={
          <ProtectedRoute><BorrowRequestPage /></ProtectedRoute>
        } />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ReadingListProvider>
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
