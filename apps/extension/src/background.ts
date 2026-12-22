import type { Mode } from "./types/metadata";

async function getMode(): Promise<Mode> {
  const { mode } = await chrome.storage.local.get("mode");
  return mode === "text" ? "text" : "image";
}

async function screenshot(windowId: number) {
  const png = await chrome.tabs.captureVisibleTab(windowId, { format: "png" });
  const bitmap = await createImageBitmap(await (await fetch(png)).blob());
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0);
  const webp = await canvas.convertToBlob({ type: "image/webp", quality: 0.9 });
  return new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(webp);
  });
}

chrome.runtime.onInstalled.addListener(async () => {
  const currentMode = await getMode();
  await chrome.contextMenus.removeAll();
  for (const mode of ["image", "text"]) {
    chrome.contextMenus.create({
      id: currentMode,
      title: currentMode === "image" ? "Image" : "Text",
      type: "radio",
      checked: mode === currentMode,
      contexts: ["action"],
    });
  }
});

chrome.contextMenus.onClicked.addListener((info) => {
  chrome.storage.local.set({ mode: info.menuItemId });
});

// keep the menu in step when the popup changes the mode
chrome.storage.onChanged.addListener((changes) => {
  if (changes.mode) {
    chrome.contextMenus.update(changes.mode.newValue as string, { checked: true });
  }
});

// chrome.action.onClicked.addListener(async () => {
//   const mode: Mode = (await getMode()) === "image" ? "text" : "image";
//   await chrome.storage.local.set({ mode });
//   await chrome.action.setBadgeText({ text: mode === "image" ? "IMG" : "TXT" });
// });

chrome.runtime.onMessage.addListener((step, sender) => {
  (async () => {
    const s = await chrome.storage.local.get(["recording", "scope", "tabId"]);
    if (!s.recording) return;
    if (s.scope === "tab" && sender.tab?.id !== s.tabId) return;

    const mode = await getMode();
    const image = mode === "image" ? await screenshot(sender.tab!.windowId!) : undefined;
    const res = await fetch("http://localhost:3000/api/steps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...step, image }),
    });
    console.log("server: ", res.status, await res.text());
  })().catch((err) => console.error("step failed: ", err));
});
