import type { LatestDoc } from "#/types/docs";

export async function fetchLatestDocs(limit = 10): Promise<LatestDoc[]> {
  const res = await fetch(`/api/docs/latest?limit=${limit}`);
  if (res.status === 401) throw new Error("unauthorized");
  if (!res.ok) throw new Error("Failed to load docs");
  return res.json();
}

export async function deleteDoc(id: string) {
  const res = await fetch(`/api/docs/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Delete failed");
}
