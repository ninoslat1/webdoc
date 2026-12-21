async function screenshot(windowId: number) {
  const png = await chrome.tabs.captureVisibleTab(windowId, {format: "png"})
  const bitmap = await createImageBitmap(await ((await fetch(png)).blob()))
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0)
  const webp = await canvas.convertToBlob({type: "image/webp", quality: 0.9})
  return new Promise<string>((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.readAsDataURL(webp)
  })
}

chrome.runtime.onMessage.addListener((step, sender) => {
  (async () => {
    const image = await screenshot(sender.tab!.windowId!)
    await fetch("http://localhost:3000/api/steps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({...step, image}),
    })
      .then(async (res) => console.log("server:", res.status, await res.text()))
      .catch((err) => console.error("fetch failed:", err));
  });
})