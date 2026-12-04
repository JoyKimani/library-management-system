const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");

export async function fetchApi(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("We couldn't reach the library right now. Check your connection and try again.");
  }

  if (!response.ok) {
    let message = `The library request failed (${response.status}). Please try again.`;
    try {
      const body = await response.json();
      if (typeof body.message === "string") message = body.message;
      else if (Array.isArray(body.message)) message = body.message.join(" ");
    } catch (error) {
      if (error.name !== "SyntaxError") throw error;
    }
    throw new Error(message);
  }

  return response.json();
}

export function getApiUrl() {
  return API_URL;
}
