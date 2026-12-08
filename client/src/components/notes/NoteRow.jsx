import { useMemo } from "react";
import DOMPurify from "dompurify";

import { CalendarDays, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export default function NoteRow({ note, onEdit, onDelete }) {
  const { contentHtml, image } = useMemo(() => {
    const safeHtml = DOMPurify.sanitize(note.content || "", {
      ALLOWED_TAGS: [
        "p",
        "br",
        "strong",
        "b",
        "em",
        "i",
        "u",
        "s",
        "span",
        "ul",
        "ol",
        "li",
        "blockquote",
        "h2",
        "h3",
        "img",
      ],
      ALLOWED_ATTR: ["style", "src", "alt"],
    });

    const doc = new DOMParser().parseFromString(safeHtml, "text/html");

    const image = doc.querySelector("img")?.getAttribute("src") || null;

    doc.querySelectorAll("img").forEach((img) => {
      img.remove();
    });

    return {
      contentHtml: doc.body.innerHTML,
      image,
    };
  }, [note.content]);

  return (
    <article
      className="
        group my-3 flex w-full flex-col gap-3
        rounded-xl border border-border
        bg-white px-3 py-4
        shadow-sm
        transition-all duration-200 ease-out
        hover:border-brand/50
        hover:bg-brand/5
        hover:shadow-md
        sm:px-5
      "
    >
      {/* NOTE CONTENT */}
      <div className="flex min-w-0 items-start gap-4">
        <button
          type="button"
          onClick={() => onEdit(note)}
          aria-label="Open note"
          className="
            min-w-0 flex-1
            cursor-pointer text-left
            focus-visible:rounded-md
            focus-visible:outline-2
            focus-visible:outline-brand-dark
          "
        >
          <div
            className="
              note-list-preview
              line-clamp-3
              wrap-break-word
              text-sm leading-6
              text-foreground
            "
            dangerouslySetInnerHTML={{
              __html: contentHtml,
            }}
          />
        </button>

        {/* IMAGE THUMBNAIL */}
        {image && (
          <button
            type="button"
            onClick={() => onEdit(note)}
            aria-label="Open note image"
            className="
              size-18 shrink-0
              overflow-hidden rounded-lg
              border border-border
              bg-secondary
              sm:size-20
            "
          >
            <img
              src={image}
              alt="Note attachment"
              loading="lazy"
              className="size-full object-cover"
            />
          </button>
        )}
      </div>

      {/* FOOTER */}
      <div className="flex items-center justify-between gap-3">
        {/* DATE */}
        <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays size={13} className="shrink-0" />
          <span className="truncate">{formatDate(note.updatedAt)}</span>
        </div>

        {/* EDIT + DELETE */}
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={() => onEdit(note)}
            title="Edit note"
            aria-label="Edit note"
            className="
              size-9 rounded-lg
              border-border bg-card
              text-muted-foreground
              shadow-none transition-colors
              hover:border-blue-400
              hover:bg-blue-50
              hover:text-blue-600
            "
          >
            <Pencil size={15} />
          </Button>

          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={() => onDelete(note)}
            title="Delete note"
            aria-label="Delete note"
            className="
              size-9 rounded-lg
              border-border bg-card
              text-muted-foreground
              shadow-none transition-colors
              hover:border-red-400
              hover:bg-red-50
              hover:text-red-600
            "
          >
            <Trash2 size={15} />
          </Button>
        </div>
      </div>
    </article>
  );
}
