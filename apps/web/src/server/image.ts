import { writeFile } from "fs/promises";
import { DATA_DIR } from "./db";

const WEBP_PREFIX = "data:image/webp;base64,";

export async function saveImage(stepId: string, dataUrl: string) {
  if (!dataUrl.startsWith(WEBP_PREFIX)) throw new Error("Image must be a WebP data URL");
  const file = `${stepId}.webp`;
  await writeFile(
    `${DATA_DIR}/images/${file}`,
    Buffer.from(dataUrl.slice(WEBP_PREFIX.length), "base64"),
  );
  return file;
}
