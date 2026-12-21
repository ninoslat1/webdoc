chrome.runtime.onMessage.addListener((step) => {
  console.log("received:", step);
  fetch("http://localhost:3000/api/steps", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(step),
  })
    .then(async (res) => console.log("server:", res.status, await res.text()))
    .catch((err) => console.error("fetch failed:", err));
});