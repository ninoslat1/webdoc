export type LatestDoc = {
  id: string; title: string; status: "draft" | "published";
  updatedAt: string; thumbnail?: string; author: string;
};