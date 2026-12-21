document.addEventListener("click", (event) => {
  if (location.host === "localhost:3000") return; // don't record our own app
  const target = event.target as HTMLElement;
  const el = target.closest<HTMLInputElement>("button, a, input, select, textarea, [role=button]") ?? target;
  const isField =
  el instanceof HTMLInputElement ||
  el instanceof HTMLTextAreaElement ||
  el instanceof HTMLSelectElement;
  const label = el.getAttribute("aria-label") || (isField ? el.getAttribute("placeholder") || el.name : el.innerText);
  const text = (label || el.tagName.toLowerCase()).trim().slice(0, 80);

  console.log("clicked:", text);

  chrome.runtime.sendMessage({ text, url: location.origin + location.pathname });
}, true);
