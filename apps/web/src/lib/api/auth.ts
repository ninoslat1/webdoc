export async function useUser() {
  const res = await fetch("/api/user", {
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to load user");
  return res.json();
}
