import { useRef, useState, type PointerEvent } from "react";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/utils";

type Box = { x: number; y: number; w: number; h: number };

export function BlurEditor({
  src,
  editing,
  onSave,
  onCancel,
  children,
}: {
  src: string;
  editing: boolean;
  onSave: (image: string) => void;
  onCancel: () => void;
  children?: React.ReactNode;
}) {
  const img = useRef<HTMLImageElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [draft, setDraft] = useState<Box | null>(null);

  const point = (e: PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };

  const reset = () => {
    setBoxes([]);
    setDraft(null);
    start.current = null;
  };

  const save = () => {
    const source = img.current!;
    const canvas = document.createElement("canvas");
    canvas.width = source.naturalWidth;
    canvas.height = source.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(source, 0, 0);
    ctx.filter = "blur(16px)";
    for (const b of boxes) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x * canvas.width, b.y * canvas.height, b.w * canvas.width, b.h * canvas.height);
      ctx.clip();
      ctx.drawImage(source, 0, 0);
      ctx.restore();
    }
    onSave(canvas.toDataURL("image/webp", 0.9));
    reset();
  };

  const cancel = () => {
    reset();
    onCancel();
  };

  return (
    <div className="flex flex-col gap-2 overflow-hidden">
      <div
        className={cn("relative select-none touch-none", editing && "cursor-crosshair")}
        onPointerDown={(e) => {
          if (!editing) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = point(e);
        }}
        onPointerMove={(e) => {
          const a = start.current;
          if (!editing || !a) return;
          const b = point(e);
          setDraft({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) });
        }}
        onPointerUp={() => {
          if (draft) setBoxes((prev) => [...prev, draft]);
          start.current = null;
          setDraft(null);
        }}
      >
        <img ref={img} src={src} draggable={false} className="block w-full" />
        {children}
        {editing &&
          [...boxes, ...(draft ? [draft] : [])].map((b, i) => (
            <div
              key={i}
              className="absolute outline-1 outline-dashed outline-red-500 backdrop-blur-sm"
              style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
            />
          ))}
      </div>

      {editing && (
        <div className="flex items-center justify-between">
          <Button variant="outline" size="sm" onClick={() => setBoxes((b) => b.slice(0, -1))} disabled={!boxes.length}>
            Undo
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={cancel}>Cancel</Button>
            <Button size="sm" onClick={save} disabled={!boxes.length}>Save blur</Button>
          </div>
        </div>
      )}
    </div>
  );
}