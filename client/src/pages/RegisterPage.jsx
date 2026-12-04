import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchApi } from "../api.js";
import Navbar from "../components/Navbar.jsx";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await fetchApi("/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      if (!result?.access_token) throw new Error("The registration response did not include an access token.");
      window.localStorage.setItem("access_token", result.access_token);
      window.dispatchEvent(new Event("auth-change"));
      navigate("/spaces/book", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to create your account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="site-shell">
      <Navbar />
      <main className="form-page">
        <span className="eyebrow">JOIN THE LIBRARY</span>
        <h1>Make room for<br /><em>another good story.</em></h1>
        <form className="account-form" onSubmit={handleSubmit}>
          <label htmlFor="register-email">Email</label>
          <input id="register-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={updateField} />
          <label htmlFor="register-password">Password</label>
          <input id="register-password" name="password" type="password" autoComplete="new-password" minLength={8} required value={form.password} onChange={updateField} />
          <label htmlFor="register-confirm-password">Confirm password</label>
          <input id="register-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required value={form.confirmPassword} onChange={updateField} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-dark" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="form-switch">Already a member? <Link to="/login">Log in</Link></p>
      </main>
    </div>
  );
}
