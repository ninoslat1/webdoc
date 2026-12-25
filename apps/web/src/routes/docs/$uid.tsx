import { BlurEditor } from "#/components/BlurEditor";
import { EditableText, type EditableTextHandle } from "#/components/EditableText";
import { Button } from "#/components/ui/button";
import { saveImage } from "#/lib/api";
import type { Step } from "#/types/step";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FileText, ImageIcon, MousePointer2, PaintbrushIcon, Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/docs/$uid")({
  component: RouteComponent,
});

function RouteComponent() {
  const [steps, setSteps] = useState<Step[]>([]);
  const navigate = useNavigate();
  const [title, setTitle] = useState("My guide");
  const editRefs = useRef<(EditableTextHandle | null)[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const load = () =>
      fetch("/api/steps")
        .then((r) => {
          if (r.status === 401) {
            navigate({ to: "/login" });
            return [];
          }
          return r.json();
        })
        .then(setSteps)
        .catch(() => {});
    load();
    const timer = setInterval(load, 2000);
    return () => clearInterval(timer);
  }, []);

  const saveText = async (index: number, text: string) => {
    setSteps((s) => s.map((step, i) => (i === index ? { ...step, text } : step)));
    await fetch("/api/steps", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ index, text }),
    });
  };

  const deleteStep = async (index: number) => {
    setSteps((s) => s.filter((_, i) => i !== index));
    await fetch("/api/steps", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ index }),
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b bg-background/95 px-6 backdrop-blur">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <FileText className="size-4" />
          </div>
          <span className="text-sm font-semibold">Guide Editor</span>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-2 rounded-full bg-emerald-500" />
          Recording session
        </div>
      </header>

      {/* Document */}
      <main className="mx-auto max-w-4xl px-6 py-12 md:py-16">
        {/* Document Heading */}
        <section className="mb-12">
          <p className="mb-3 text-xs font-semibold tracking-widest text-muted-foreground">
            YOUR GUIDE
          </p>

          <EditableText value={title} onSave={setTitle} as="h1" />

          <p className="mt-3 text-sm text-muted-foreground">
            Document your process step by step. Click any text to edit it.
          </p>

          <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
            <span>{steps.length} steps</span>
            <span>·</span>
            <span>Created with Guide Editor</span>
          </div>
        </section>

        {/* Steps */}
        {steps.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-16 text-center">
            <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MousePointer2 className="size-6" />
            </div>

            <h3 className="font-semibold">No steps recorded yet</h3>

            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Start interacting with another website. Your captured actions will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {steps.map((step, i) => (
              <article key={i} className="group flex gap-4">
                {/* Step Number */}
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {i + 1}
                </div>

                {/* Step Content */}
                <div className="min-w-0 flex-1">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <EditableText
                      ref={(el) => {
                        editRefs.current[i] = el;
                      }}
                      value={`${step.text}`}
                      className="resize-none"
                      onSave={(text) => saveText(i, text.replace(/^Click\s+/i, ""))}
                      as="textarea"
                    />

                    <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => editRefs.current[i]?.edit()}
                        className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Pencil className="size-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteStep(i)}
                        className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        title="Delete step"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>

                  {/* Screenshot */}
                  {step.image && (
                    <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                      <div className="flex h-9 items-center justify-between border-b px-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <ImageIcon className="size-3.5" />
                          Screenshot
                        </div>

                        <span className="max-w-[50%] truncate">{step.url}</span>
                      </div>

                      <div className="bg-muted">
                        <BlurEditor
                          src={step.image}
                          editing={editingId === step.id}
                          onSave={async (image) => {
                            await saveImage(step.id, image);
                            setEditingId(null);
                          }}
                          onCancel={() => setEditingId(null)}
                        >
                          {editingId !== step.id && (
                            <span
                              className="pointer-events-none absolute size-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-red-500"
                              style={{ left: `${step.x * 100}%`, top: `${step.y * 100}%` }}
                            />
                          )}
                        </BlurEditor>

                        {editingId !== step.id && (
                          <div className="flex h-9 items-center justify-between border-b p-5 text-xs text-muted-foreground cursor-pointer" onClick={() => setEditingId(step.id)}>
                            <div className="flex items-center gap-2">
                              <PaintbrushIcon className="size-3.5" />
                              Blur
                            </div>
                          </div>
                        )}

                        <div
                          className="pointer-events-none absolute flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-red-500 bg-red-500/15"
                          style={{
                            left: `${step.x * 100}%`,
                            top: `${step.y * 100}%`,
                          }}
                        >
                          <span className="size-2 rounded-full bg-red-500" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Footer */}
        {steps.length > 0 && (
          <div className="mt-16 flex items-center justify-center gap-2 border-t pt-8 text-xs text-muted-foreground">
            <FileText className="size-3.5" />
            End of guide
          </div>
        )}
      </main>
    </div>
  );
}
