const recording = document.querySelector<HTMLInputElement>("#recording")!;
const mode = document.querySelector<HTMLSelectElement>("#mode")!;
const scope = document.querySelector<HTMLSelectElement>("#scope")!;

async function save() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  await chrome.storage.local.set({
    recording: recording.checked,
    mode: mode.value,
    scope: scope.value,
    tabId: tab?.id,
  });
  await chrome.action.setBadgeText({ text: recording.checked ? "REC" : "" });
}

chrome.storage.local.get(["recording", "mode", "scope"]).then((s) => {
  recording.checked = s.recording === true;
  mode.value = s.mode === "text" ? "text" : "image";
  scope.value = s.scope === "tab" ? "tab" : "all";
});

document.addEventListener("change", save);
