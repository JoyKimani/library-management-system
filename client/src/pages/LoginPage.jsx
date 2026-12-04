import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { fetchApi } from "../api.js";
import Navbar from "../components/Navbar.jsx";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const result = await fetchApi("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!result?.access_token) throw new Error("The login response did not include an access token.");
      window.localStorage.setItem("access_token", result.access_token);
      window.dispatchEvent(new Event("auth-change"));
      navigate(location.state?.from?.pathname || "/spaces/book", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to log in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="site-shell">
      <Navbar />
      <main className="form-page">
        <span className="eyebrow">WELCOME BACK</span>
        <h1>Pick up where<br /><em>your story left off.</em></h1>
        <form className="account-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email</label>
          <input id="login-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={updateField} />
          <label htmlFor="login-password">Password</label>
          <input id="login-password" name="password" type="password" autoComplete="current-password" minLength={8} required value={form.password} onChange={updateField} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-dark" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Logging in..." : "Log in"}
          </button>
        </form>
        <p className="form-switch">New here? <Link to="/register">Create an account</Link></p>
      </main>
    </div>
  );
}
