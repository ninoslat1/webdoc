// document.addEventListener("click", (event) => {
//   if (location.host === "localhost:3000") return;
//   const target = event.target as HTMLElement;
//   const el = target.closest<HTMLInputElement>("button, a, input, select, textarea, [role=button]") ?? target;
//   const isField =
//   el instanceof HTMLInputElement ||
//   el instanceof HTMLTextAreaElement ||
//   el instanceof HTMLSelectElement;
//   const label = el.getAttribute("aria-label") || (isField ? el.getAttribute("placeholder") || el.name : el.innerText);
//   const text = (label || el.tagName.toLowerCase()).trim().slice(0, 80);
//   chrome.runtime.sendMessage({ text, url: location.origin + location.pathname });
// }, true);

document.addEventListener(
  "pointerdown",
  (event) => {
    if (location.host === "localhost:3000") return;
    if (event.button !== 0) return; // main button only
    if (!chrome.runtime?.id) return; // extension was reloaded

    const target = event.target as HTMLElement;
    const el =
      target.closest<HTMLElement>("button, a, input, select, textarea, [role=button]") ?? target;
    const isField =
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement;
    // Never read what was typed into a field.
    const label =
      el.getAttribute("aria-label") ||
      (isField ? el.getAttribute("placeholder") || el.name : el.innerText);
    const text = (label || el.tagName.toLowerCase()).trim().slice(0, 80);

    chrome.runtime.sendMessage({
      text,
      url: location.origin + location.pathname,
      x: event.clientX / innerWidth,
      y: event.clientY / innerHeight,
    });
  },
  true,
);
