"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";

interface RichTextViewerProps {
  content: Record<string, unknown>;
}

export default function RichTextViewer({ content }: RichTextViewerProps) {
  const editor = useEditor({
    extensions: [StarterKit, ImageExtension, LinkExtension],
    content,
    editable: false,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose-warm max-w-none text-ink-light",
      },
    },
  });

  if (!editor) return null;

  return <EditorContent editor={editor} />;
}
