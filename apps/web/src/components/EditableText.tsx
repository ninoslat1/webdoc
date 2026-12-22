import {
  useRef,
  useState,
  useImperativeHandle,
  type ElementType,
  type KeyboardEvent,
  type Ref,
} from "react";

export interface EditableTextHandle {
  edit: () => void;
}

interface EditableTextProps {
  value: string;
  onSave: (text: string) => void;
  as?: ElementType;
  ref?: Ref<EditableTextHandle>;
}

export function EditableText({
  value,
  onSave,
  as: Tag = "span",
  ref: forwardedRef,
}: EditableTextProps) {
  const contentRef = useRef<HTMLElement>(null);
  const [editing, setEditing] = useState(false);
  const editingRef = useRef(false);

  const startEditing = () => {
    editingRef.current = true;
    setEditing(true);

    requestAnimationFrame(() => {
      const element = contentRef.current;
      if (!element) return;

      element.focus();

      const range = document.createRange();
      range.selectNodeContents(element);
      range.collapse(false);

      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    });
  };

  useImperativeHandle(forwardedRef, () => ({
    edit: startEditing,
  }));

  const finish = (save: boolean) => {
    if (!editingRef.current) return;

    const text = contentRef.current?.textContent?.trim() ?? "";

    editingRef.current = false;
    setEditing(false);

    if (contentRef.current) {
      contentRef.current.textContent = value;
    }

    if (save && text.length > 0 && text !== value) {
      onSave(text);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      finish(true);
      contentRef.current?.blur();
    }

    if (e.key === "Escape") {
      e.preventDefault();
      finish(false);
      contentRef.current?.blur();
    }
  };

  return (
    <Tag
      ref={contentRef}
      contentEditable={editing}
      suppressContentEditableWarning
      onKeyDown={handleKeyDown}
      onBlur={() => finish(false)}
      spellCheck={false}
      className={`min-w-0 flex-1 rounded-sm outline-none ${
        editing ? "bg-primary/5 px-2 py-1 ring-2 ring-primary/20" : "cursor-default"
      }`}
    >
      {value}
    </Tag>
  );
}
