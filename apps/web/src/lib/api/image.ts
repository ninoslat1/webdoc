export async function saveImage(id: string, image: string) {
  const res = await fetch("/api/steps", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, image }),
  });
  if (!res.ok) throw new Error("Save image failed");
}
