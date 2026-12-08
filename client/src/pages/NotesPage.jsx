import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowDownUp,
  Check,
  FileText,
  LoaderCircle,
  Plus,
  Redo2,
  Search,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import useApi from "@/hooks/useApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import NoteRowSkeleton from "@/components/notes/NoteRowSkeleton";
import NoteRow from "@/components/notes/NoteRow";
import RichNoteEditor from "@/components/notes/RichNoteEditor";
import { getNoteStats } from "@/components/notes/noteHelpers";
import "@/components/notes/note.css";

export default function NotesPage() {
  const api = useApi();
  const editorRef = useRef(null);
  const requestIdRef = useRef(0);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [content, setContent] = useState("");
  const [editorKey, setEditorKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [discardOpen, setDiscardOpen] = useState(false);

  const loadNotes = useCallback(
    async (query = "", order = "desc", signal) => {
      const requestId = ++requestIdRef.current;
      setLoading(true);
      try {
        const response = await api.get("/notes", {
          params: {
            limit: 100,
            sortBy: "updatedAt",
            sortOrder: order,
            ...(query.trim() ? { search: query.trim() } : {}),
          },
          signal,
        });
        if (requestId === requestIdRef.current)
          setNotes(response.data.data.notes || []);
      } catch (error) {
        if (error.code === "ERR_CANCELED" || signal?.aborted) return;
        if (requestId === requestIdRef.current)
          toast.error(error.response?.data?.message || "Could not load notes.");
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    },
    [api],
  );

  useEffect(() => {
    const controller = new AbortController();
    requestIdRef.current += 1;
    setLoading(true);
    const timeout = setTimeout(
      () => loadNotes(search, sortOrder, controller.signal),
      search ? 300 : 0,
    );
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [search, sortOrder, loadNotes]);

  const openEditor = (note = null) => {
    setEditing(note);
    setContent(note?.content || "");
    setEditorKey((value) => value + 1);
    setEditorOpen(true);
  };

  const discardEditor = () => {
    setEditorOpen(false);
    setEditing(null);
    setContent("");
    setDiscardOpen(false);
  };

  const requestClose = () => {
    if (saving || uploading) return;
    if (content !== (editing?.content || "")) setDiscardOpen(true);
    else discardEditor();
  };

  const uploadImage = async (file) => {
    const form = new FormData();
    form.append("image", file);
    const response = await api.post("/notes/images", form, {
      timeout: 60000,
      headers: { "Content-Type": undefined },
    });
    return response.data.data.image;
  };

  const saveNote = async () => {
    if (saving || uploading) return;
    const stats = getNoteStats(content);
    if (!stats.characters && !stats.images) {
      toast.error("Write something or attach an image.");
      return;
    }
    if (stats.characters > 1500) {
      toast.error("Maximum 1,500 text characters.");
      return;
    }
    if (stats.images > 5) {
      toast.error("Maximum 5 images per note.");
      return;
    }

    setSaving(true);
    try {
      const payload = { content };
      if (editing) await api.patch(`/notes/${editing._id}`, payload);
      else await api.post("/notes", payload);
      toast.success(editing ? "Note updated" : "Note saved");
      discardEditor();
      await loadNotes(search, sortOrder);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save note.");
    } finally {
      setSaving(false);
    }
  };

  const deleteNote = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/notes/${deleteTarget._id}`);
      toast.success("Note deleted");
      setDeleteTarget(null);
      if (editing?._id === deleteTarget._id) discardEditor();
      await loadNotes(search, sortOrder);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete note.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="dlt-notes-page">
      <div className="flex items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            All notes
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {loading ? "Loading notes…" : `${notes.length} notes`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Change sort direction"
            title="Change sort direction"
            onClick={() =>
              setSortOrder((value) => (value === "desc" ? "asc" : "desc"))
            }
            className="size-10 rounded-xl border-border shadow-none"
          >
            <ArrowDownUp size={18} />
          </Button>
          <Button
            type="button"
            onClick={() => openEditor()}
            className="hidden h-10 rounded-xl bg-brand px-4 font-semibold text-black shadow-none hover:bg-brand-hover sm:inline-flex"
          >
            <Plus size={17} /> New note
          </Button>
        </div>
      </div>

      <div className="relative my-4 w-full">
        <Search
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={search}
          aria-label="Search notes"
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search notes…"
          className="h-11 rounded-xl border-border bg-card pl-11 pr-10 shadow-none focus-visible:ring-brand/30"
        />
        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {loading ? (
        <NoteRowSkeleton count={5} />
      ) : notes.length ? (
        <div className="dlt-note-list">
          {notes.map((note) => (
            <NoteRow
              key={note._id}
              note={note}
              onEdit={openEditor}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      ) : (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 text-center">
          <FileText size={30} className="text-muted-foreground" />
          <h2 className="mt-3 font-semibold">
            {search ? "No matching notes" : "Your notes start here"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {search
              ? "Try another search term."
              : "Create a note to keep thoughts and images together."}
          </p>
        </div>
      )}

      <Button
        type="button"
        size="icon"
        onClick={() => openEditor()}
        aria-label="Create new note"
        className="fixed bottom-[calc(112px+env(safe-area-inset-bottom))] right-5 z-20 size-14 rounded-full bg-brand text-black shadow-lg hover:bg-brand-hover sm:hidden"
      >
        <Plus size={26} />
      </Button>

      <Dialog
        open={editorOpen}
        onOpenChange={(next) => {
          if (!next) requestClose();
        }}
      >
        <DialogContent
          className="dlt-note-dialog"
          onInteractOutside={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            requestClose();
          }}
        >
          <DialogTitle className="sr-only">
            {editing ? "Edit note" : "New note"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Write, format and attach images to a note.
          </DialogDescription>
          <div className="dlt-note-dialog-header">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="Back to notes"
              onClick={requestClose}
              disabled={saving || uploading}
              className="dlt-header-icon"
            >
              <ArrowLeft size={21} />
            </Button>
            <div className="min-w-0 flex-1 px-1">
              <p className="truncate text-sm font-semibold">
                {editing ? "Edit note" : "New note"}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {getNoteStats(content).characters} characters
              </p>
            </div>
            {editing && (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label="Delete note"
                title="Delete note"
                disabled={saving || uploading}
                onClick={() => setDeleteTarget(editing)}
                className="dlt-header-icon text-muted-foreground hover:text-red-600"
              >
                <Trash2 size={18} />
              </Button>
            )}
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="Undo"
              title="Undo"
              className="dlt-header-icon"
              onClick={() => editorRef.current?.undo()}
            >
              <Undo2 size={20} />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="Redo"
              title="Redo"
              className="dlt-header-icon"
              onClick={() => editorRef.current?.redo()}
            >
              <Redo2 size={20} />
            </Button>
            <Button
              type="button"
              size="icon"
              aria-label="Save note"
              title="Save note"
              disabled={saving || uploading}
              onClick={saveNote}
              className="dlt-header-save bg-brand text-black hover:bg-brand-hover"
            >
              {saving ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Check size={21} />
              )}
            </Button>
          </div>
          <RichNoteEditor
            key={editorKey}
            ref={editorRef}
            initialContent={content}
            onChange={setContent}
            onUploadImage={uploadImage}
            onUploadingChange={setUploading}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <AlertDialogContent className="max-w-sm rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
            <AlertDialogDescription>
              Changes you haven't saved will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="
                inline-flex h-9! w-full items-center justify-center
                rounded-full border border-black bg-black px-6
                text-sm font-semibold text-white shadow-none
                transition-colors
                hover:border-gray-800 hover:bg-gray-800! hover:text-white
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-black focus-visible:ring-offset-2
                disabled:pointer-events-none disabled:opacity-50
                sm:w-auto sm:min-w-30
              "
            >
              Keep editing
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={discardEditor}
              className="bg-destructive text-black hover:bg-destructive/90 h-9! px-6"
            >
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(next) => {
          if (!next && !deleting) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="max-w-sm rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete note?</AlertDialogTitle>
            <AlertDialogDescription>
              This note will be permanently deleted. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleting}
              className="
                inline-flex h-9! w-full items-center justify-center
                rounded-full border border-black bg-black px-6
                text-sm font-semibold text-white shadow-none
                transition-colors
                hover:border-gray-800 hover:bg-gray-800! hover:text-white
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-black focus-visible:ring-offset-2
                disabled:pointer-events-none disabled:opacity-50
                sm:w-auto sm:min-w-30
              "
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={(event) => {
                event.preventDefault();
                deleteNote();
              }}
              className="
                inline-flex h-9! w-full items-center justify-center
                rounded-full border border-red-600 bg-red-600 px-6
                text-sm font-semibold text-white shadow-none
                transition-colors
                hover:border-red-700 hover:bg-red-700! hover:text-white
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-red-600 focus-visible:ring-offset-2
                disabled:pointer-events-none disabled:opacity-50
                sm:w-auto sm:min-w-30
              "
            >
              {deleting ? "Deleting…" : "Delete note"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
