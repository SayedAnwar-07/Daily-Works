import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { useEditor, useEditorState, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TextStyle, Color } from "@tiptap/extension-text-style";
import CharacterCount from "@tiptap/extension-character-count";
import {
  Bold,
  Heading2,
  List,
  ListOrdered,
  Palette,
  ImagePlus,
  LoaderCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import NoteImageNode from "./NoteImageNode";

const MAX_CHARACTERS = 1500;
const MAX_IMAGES = 5;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const COLORS = [
  "#111827",
  "#2563eb",
  "#dc2626",
  "#16a34a",
  "#9333ea",
  "#ea580c",
];

function countImages(editor) {
  if (!editor) return 0;
  let count = 0;
  editor.state.doc.descendants((node) => {
    if (node.type.name === "image") count += 1;
  });
  return count;
}

// Keeps editor focus + selection when a toolbar button is pressed (no keyboard flicker)
const keepFocus = (e) => e.preventDefault();

function Tool({ icon: Icon, label, active, disabled, spin, onClick }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      title={label}
      aria-label={label}
      aria-pressed={!!active}
      disabled={disabled}
      onMouseDown={keepFocus}
      onClick={onClick}
      className={`size-10 shrink-0 rounded-lg border-0 shadow-none transition-colors ${
        active
          ? "bg-brand text-black hover:bg-brand-hover hover:text-black"
          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
      }`}
    >
      <Icon size={18} className={spin ? "animate-spin" : ""} />
    </Button>
  );
}

const RichNoteEditor = forwardRef(function RichNoteEditor(
  { initialContent = "", onChange, onUploadImage, onUploadingChange },
  ref,
) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);

  const editor = useEditor({
    immediatelyRender: true,
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      NoteImageNode,
      CharacterCount.configure({ limit: MAX_CHARACTERS, mode: "textSize" }),
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class: "dlt-note-content",
        role: "textbox",
        "aria-label": "Note text",
        "aria-multiline": "true",
      },
    },
    onUpdate: ({ editor: current }) => onChange?.(current.getHTML()),
  });

  // Re-renders only when these values change, so active buttons update instantly
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e?.isActive("bold") ?? false,
      heading: e?.isActive("heading", { level: 2 }) ?? false,
      bullets: e?.isActive("bulletList") ?? false,
      ordered: e?.isActive("orderedList") ?? false,
      chars: e?.storage.characterCount.characters() ?? 0,
      images: countImages(e),
    }),
  });

  useImperativeHandle(
    ref,
    () => ({
      undo: () => editor?.chain().focus().undo().run(),
      redo: () => editor?.chain().focus().redo().run(),
      focus: () => editor?.chain().focus().run(),
    }),
    [editor],
  );

  // Focus without scrolling the page/editor to the cursor
  const chain = () => editor.chain().focus(null, { scrollIntoView: false });

  async function insertImage(file) {
    if (!file || !editor || uploading) return;
    if (
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        file.type,
      )
    ) {
      toast.error("Only JPG, PNG, WebP and GIF are supported.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }
    if (countImages(editor) >= MAX_IMAGES) {
      toast.error("Maximum 5 images per note.");
      return;
    }

    setUploading(true);
    onUploadingChange?.(true);
    try {
      const image = await onUploadImage(file);
      if (!image?.url) throw new Error("Upload did not return an image URL.");
      if (!editor.isDestroyed) {
        editor
          .chain()
          .focus()
          .setImage({ src: image.url, alt: file.name.slice(0, 150) })
          .run();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Image upload failed.",
      );
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  if (!editor) {
    return (
      <div className="flex min-h-48 items-center justify-center text-sm text-muted-foreground">
        Opening editor…
      </div>
    );
  }

  return (
    <div className="dlt-editor">
      <div className="dlt-editor-document">
        <EditorContent editor={editor} />
      </div>

      <div
        className="dlt-editor-toolbar"
        role="toolbar"
        aria-label="Text formatting"
      >
        <div className="dlt-editor-tools-scroll">
          <Tool
            icon={Bold}
            label="Bold"
            active={state.bold}
            onClick={() => chain().toggleBold().run()}
          />

          <span className="dlt-tool-divider" />

          <Tool
            icon={Heading2}
            label="Heading"
            active={state.heading}
            onClick={() => chain().toggleHeading({ level: 2 }).run()}
          />
          <Tool
            icon={List}
            label="Bullet list"
            active={state.bullets}
            onClick={() => chain().toggleBulletList().run()}
          />
          <Tool
            icon={ListOrdered}
            label="Numbered list"
            active={state.ordered}
            onClick={() => chain().toggleOrderedList().run()}
          />

          <Popover open={colorOpen} onOpenChange={setColorOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Text colour"
                title="Text colour"
                onMouseDown={keepFocus}
                className="size-10 shrink-0 rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Palette size={18} />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="start"
              className="w-auto rounded-xl p-3"
              onOpenAutoFocus={(e) => e.preventDefault()}
              onCloseAutoFocus={(e) => e.preventDefault()}
            >
              <p className="mb-2 text-xs font-semibold">Text colour</p>
              <div className="flex gap-2">
                {COLORS.map((color) => (
                  <button
                    type="button"
                    key={color}
                    title={color}
                    aria-label={`Apply text colour ${color}`}
                    onMouseDown={keepFocus}
                    className="size-7 rounded-full border border-black/10 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{ backgroundColor: color }}
                    onClick={() => {
                      chain().setColor(color).run();
                      setColorOpen(false);
                    }}
                  />
                ))}
              </div>
              <button
                type="button"
                onMouseDown={keepFocus}
                className="mt-3 text-xs text-muted-foreground hover:text-foreground"
                onClick={() => {
                  chain().unsetColor().run();
                  setColorOpen(false);
                }}
              >
                Reset colour
              </button>
            </PopoverContent>
          </Popover>
        </div>

        <div className="dlt-editor-image-button">
          <Tool
            icon={uploading ? LoaderCircle : ImagePlus}
            spin={uploading}
            label="Insert image"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          hidden
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={(event) => insertImage(event.target.files?.[0])}
        />
      </div>

      <div className="dlt-editor-meta">
        <span>
          {uploading
            ? "Uploading image…"
            : `${state.images} / ${MAX_IMAGES} images`}
        </span>
        <span className={state.chars >= MAX_CHARACTERS ? "text-red-600" : ""}>
          {state.chars} / {MAX_CHARACTERS} characters
        </span>
      </div>
    </div>
  );
});

export default RichNoteEditor;
