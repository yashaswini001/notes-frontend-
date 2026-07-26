import { useEffect, useState, useCallback } from "react";
import { api } from "../api/client";
import { useToast } from "../context/ToastContext";
import NoteCard from "../components/NoteCard";
import NoteEditor from "../components/NoteEditor";
import TagFilter from "../components/TagFilter";

// Notes across every workspace the user belongs to. Read/edit only —
// creating a note needs a workspace, which happens on the workspace page.
export default function AllNotes() {
  const toast = useToast();
  const [notes, setNotes] = useState(null);
  const [tags, setTags] = useState([]);
  const [matchAll, setMatchAll] = useState(false);
  const [activeNote, setActiveNote] = useState(null);

  const load = useCallback(async () => {
    try {
      setNotes(await api.listAllNotes({ tags, matchAll }));
    } catch (err) {
      toast.error(err.message);
      setNotes([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tags, matchAll]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <h1 className="page-title">All notes</h1>
          <p className="page-sub">Everything across your workspaces, newest first.</p>
        </div>
      </div>

      <TagFilter
        tags={tags}
        onChange={setTags}
        matchAll={matchAll}
        onMatchAllChange={setMatchAll}
      />

      {notes === null ? (
        <p className="muted">Loading…</p>
      ) : notes.length === 0 ? (
        <div className="empty">
          <h3 className="empty__title">
            {tags.length ? "Nothing matches those tags" : "No notes yet"}
          </h3>
          <p className="empty__text">
            {tags.length
              ? "Try a different tag."
              : "Open a workspace to write your first note."}
          </p>
        </div>
      ) : (
        <div className="grid">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} onOpen={setActiveNote} />
          ))}
        </div>
      )}

      {activeNote && (
        <NoteEditor
          note={activeNote}
          workspaceId={activeNote.workspace_id}
          onClose={() => setActiveNote(null)}
          onSaved={() => {
            setActiveNote(null);
            load();
          }}
          onDeleted={() => {
            setActiveNote(null);
            load();
          }}
        />
      )}
    </div>
  );
}
