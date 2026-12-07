"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Heading2, Italic, List, ListOrdered, Quote } from "lucide-react";
import { cn } from "@/lib/utils";

export type EditorValue = { html: string; text: string };

// Rich text editor for writing a proposal; the board reads the plain text
export function RichEditor({
  initialHtml,
  onChange,
  invalid,
  labelledBy,
}: Readonly<{
  initialHtml?: string;
  onChange: (v: EditorValue) => void;
  invalid?: boolean;
  labelledBy?: string;
}>) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: false }),
      Placeholder.configure({
        placeholder:
          "What are you building, for whom, how it makes money, and what you need to decide.",
      }),
    ],
    content: initialHtml ?? "",
    editorProps: {
      attributes: {
        class: "fd-prose min-h-[320px] px-4 py-3.5 outline-none",
        ...(labelledBy && { "aria-labelledby": labelledBy }),
        "aria-multiline": "true",
        role: "textbox",
      },
    },
    onUpdate: ({ editor: e }) =>
      onChange({
        html: e.getHTML(),
        text: e.getText({ blockSeparator: "\n\n" }),
      }),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bold: e.isActive("bold"),
            italic: e.isActive("italic"),
            h2: e.isActive("heading", { level: 2 }),
            bullet: e.isActive("bulletList"),
            ordered: e.isActive("orderedList"),
            quote: e.isActive("blockquote"),
          }
        : null,
  });

  const tools = [
    {
      key: "h2",
      label: "Heading",
      icon: Heading2,
      run: () => editor?.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      key: "bold",
      label: "Bold",
      icon: Bold,
      run: () => editor?.chain().focus().toggleBold().run(),
    },
    {
      key: "italic",
      label: "Italic",
      icon: Italic,
      run: () => editor?.chain().focus().toggleItalic().run(),
    },
    {
      key: "bullet",
      label: "Bulleted list",
      icon: List,
      run: () => editor?.chain().focus().toggleBulletList().run(),
    },
    {
      key: "ordered",
      label: "Numbered list",
      icon: ListOrdered,
      run: () => editor?.chain().focus().toggleOrderedList().run(),
    },
    {
      key: "quote",
      label: "Quote",
      icon: Quote,
      run: () => editor?.chain().focus().toggleBlockquote().run(),
    },
  ] as const;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[14px] border bg-white transition-colors focus-within:border-ink",
        invalid ? "border-destructive" : "border-input",
      )}
    >
      <div
        role="toolbar"
        aria-label="Formatting"
        className="flex flex-wrap gap-0.5 border-b border-border bg-paper/60 p-1.5"
      >
        {tools.map(({ key, label, icon: Icon, run }) => {
          const on = !!state?.[key];
          return (
            <button
              key={key}
              type="button"
              onClick={run}
              aria-label={label}
              aria-pressed={on}
              title={label}
              className={cn(
                "grid size-8 place-items-center rounded-md transition-colors",
                on
                  ? "bg-ink text-paper"
                  : "text-ink-soft hover:bg-white hover:text-ink",
              )}
            >
              <Icon className="size-4" aria-hidden />
            </button>
          );
        })}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
