export type LatestDoc = {
  id: string;
  title: string;
  status: "draft" | "published";
  updatedAt: string;
  thumbnail?: string;
  author: string;
};

export type Doc = { id: string; title: string; status: string; steps: Step[] };
