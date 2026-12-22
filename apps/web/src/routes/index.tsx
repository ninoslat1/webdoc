import { EditableText, type EditableTextHandle } from "#/components/EditableText";
import type { Step } from "#/types/step";
import { createFileRoute } from "@tanstack/react-router";
import { FileText, ImageIcon, MousePointer2, Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <p>Test</p>;
}
