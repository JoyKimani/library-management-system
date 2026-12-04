import { useState } from "react";
import { fetchApi } from "../api.js";
import Navbar from "../components/Navbar.jsx";

const spaces = [
  { id: "quiet-study-room", label: "Quiet study room" },
  { id: "group-study-room", label: "Group study room" },
  { id: "community-room", label: "Community room" },
];

function getToday() {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  return new Date(today.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState({ spaceId: "", date: "", startTime: "", endTime: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (form.endTime <= form.startTime) {
      setError("End time must be later than start time.");
      return;
    }

    setIsSubmitting(true);
    try {
      await fetchApi("/spaces/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${window.localStorage.getItem("access_token")}`,
        },
        body: JSON.stringify(form),
      });
      setMessage("Your space booking request was submitted.");
      setForm({ spaceId: "", date: "", startTime: "", endTime: "" });
    } catch (requestError) {
      setError(requestError.message || "Unable to submit your booking request.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="site-shell">
      <Navbar />
      <main className="form-page booking-page">
        <span className="eyebrow">MAKE SOME ROOM</span>
        <h1>Find a place<br /><em>to settle in.</em></h1>
        <p className="form-intro">Choose a library space and the time you need it.</p>
        <form className="account-form" onSubmit={handleSubmit}>
          <label htmlFor="space-id">Space</label>
          <select id="space-id" name="spaceId" required value={form.spaceId} onChange={updateField}>
            <option value="" disabled>Select a space</option>
            {spaces.map((space) => <option key={space.id} value={space.id}>{space.label}</option>)}
          </select>
          <label htmlFor="booking-date">Date</label>
          <input id="booking-date" name="date" type="date" min={getToday()} required value={form.date} onChange={updateField} />
          <div className="time-fields">
            <div>
              <label htmlFor="booking-start">Start time</label>
              <input id="booking-start" name="startTime" type="time" required value={form.startTime} onChange={updateField} />
            </div>
            <div>
              <label htmlFor="booking-end">End time</label>
              <input id="booking-end" name="endTime" type="time" required value={form.endTime} onChange={updateField} />
            </div>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="form-success" role="status">{message}</p>}
          <button className="button button-dark" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Request booking"}
          </button>
        </form>
      </main>
    </div>
  );
}
