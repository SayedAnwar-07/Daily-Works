import { useEffect, useState } from "react";
import { Plus, Search, StickyNote, Trash2, Edit3, Save } from "lucide-react";

import toast from "react-hot-toast";
import useApi from "@/hooks/useApi";

import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/Modal";

import { formatDate } from "@/lib/utils";

export default function NotesPage() {
  const api = useApi();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
  });
  const [saving, setSaving] = useState(false);

  // LOAD NOTES
  const load = async () => {
    setLoading(true);

    try {
      const { data } = await api.get("/notes", {
        params: {
          limit: 100,
          sortBy: "updatedAt",
          sortOrder: "desc",
          ...(search ? { search } : {}),
        },
      });

      setNotes(data.data.notes || []);
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not load notes.");
    } finally {
      setLoading(false);
    }
  };

  // SEARCH WITH DEBOUNCE
  useEffect(() => {
    const id = setTimeout(() => {
      load();
    }, 250);

    return () => clearTimeout(id);
  }, [search]);

  // OPEN CREATE / EDIT MODAL
  const show = (note = null) => {
    setEditing(note);

    setForm({
      title: note?.title || "",
      content: note?.content || "",
    });

    setOpen(true);
  };

  // SAVE NOTE
  const save = async (e) => {
    e.preventDefault();

    if (!form.content.trim()) {
      toast.error("Note content is required.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        title: form.title.trim(),
        content: form.content.trim(),
      };

      if (editing) {
        await api.patch(`/notes/${editing._id}`, payload);
      } else {
        await api.post("/notes", payload);
      }

      toast.success(editing ? "Note updated" : "Note created");

      setOpen(false);
      setEditing(null);

      setForm({
        title: "",
        content: "",
      });

      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not save note.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE NOTE
  const remove = async (note) => {
    if (!window.confirm("Delete this note?")) return;

    try {
      await api.delete(`/notes/${note._id}`);

      toast.success("Note deleted");

      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not delete note.");
    }
  };

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-[#92958a]">
            Keep thoughts, ideas, and important details close.
          </p>

          <h2 className="mt-2 text-3xl font-bold">Your notes</h2>
        </div>

        <Button onClick={() => show()}>
          <Plus size={17} />
          New note
        </Button>
      </div>

      {/* SEARCH */}
      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-3.5 text-[#9a9d91]" size={17} />

        <input
          type="search"
          className="h-11 w-full w-fullmd border border-input bg-background pl-10 pr-3 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          placeholder="Search your notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* NOTES CONTENT */}
      {loading ? (
        <p className="py-16 text-center text-sm text-[#85887d]">
          Loading notes...
        </p>
      ) : notes.length === 0 ? (
        <div className="w-fullmd border border-dashed border-[#d6d8cc] p-14 text-center">
          <StickyNote className="mx-auto text-[#a2a498]" size={30} />

          <h3 className="mt-4 font-semibold">Your notes start here</h3>

          <p className="mt-1 text-sm text-[#85887d]">
            Capture an idea before it slips away.
          </p>

          <Button className="mt-5" onClick={() => show()}>
            <Plus size={16} />
            Create a note
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {notes.map((note) => (
            <article
              key={note._id}
              className="group flex min-h-52 flex-col w-fullmd border border-[#e0e1d8] bg-[#fafaf6] p-5 transition hover:-translate-y-0.5 hover:border-[#cbd99a] hover:shadow-sm"
            >
              {/* NOTE HEADER */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex size-9 items-center justify-center w-fullmd bg-[#edf0dc] text-[#718139]">
                  <StickyNote size={17} />
                </div>

                <div className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => show(note)}
                    title="Edit note"
                  >
                    <Edit3 size={15} />
                  </Button>

                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => remove(note)}
                    title="Delete note"
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>

              {/* NOTE DETAILS */}
              <h3 className="mt-4 font-bold">
                {note.title || "Untitled note"}
              </h3>

              <p className="mt-2 flex-1 whitespace-pre-wrap wrap-break-word text-sm leading-6 text-[#777a70]">
                {note.content}
              </p>

              {/* UPDATED DATE */}
              <p className="mt-5 text-xs text-[#a0a295]">
                Updated{" "}
                {formatDate(note.updatedAt, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit note" : "New note"}
        wide
      >
        <form onSubmit={save} className="space-y-5">
          {/* TITLE */}
          <div className="space-y-2">
            <label htmlFor="note-title" className="text-sm font-medium">
              Title
            </label>

            <input
              id="note-title"
              type="text"
              value={form.title}
              maxLength={150}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  title: e.target.value,
                }))
              }
              placeholder="A short title (optional)"
              className="h-11 w-full w-fullmd border border-input bg-background px-3 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          </div>

          {/* CONTENT */}
          <div className="space-y-2">
            <label htmlFor="note-content" className="text-sm font-medium">
              Content *
            </label>

            <textarea
              id="note-content"
              rows={9}
              maxLength={10000}
              value={form.content}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  content: e.target.value,
                }))
              }
              placeholder="Write your thoughts here..."
              className="min-h-48 w-full resize-y w-fullmd border border-input bg-background px-3 py-2 text-sm leading-6 outline-none transition focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          </div>

          {/* FOOTER */}
          <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-[#92958a]">
              {form.content.length}/10000 characters
            </span>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={saving}>
                <Save size={15} />

                {saving ? "Saving..." : "Save note"}
              </Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
