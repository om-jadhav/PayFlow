export async function api(path, method = "GET", body) {
  const res = await fetch("/api" + path, {
    method, credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.startsWith("/auth/")) window.dispatchEvent(new Event("expired"));
  if (!res.ok) {
    const fields = data.errors?.map(e => `${e.field}: ${e.message}`).join(", ");
    throw new Error(fields || data.message || (res.status === 429 ? "Too many requests. Wait a few minutes and try again." : "Request failed. Check that the server is running."));
  }
  return data;
}
