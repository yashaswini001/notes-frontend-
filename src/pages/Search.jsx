import { useState } from "react";
import { api } from "../api/client";
import { useToast } from "../context/ToastContext";
import NoteCard from "../components/NoteCard";
import NoteEditor from "../components/NoteEditor";

const EXAMPLES = [
  "tagged kafka created after 2024-01-01",
  "tag:infra containing redpanda",
  "in:title deployment before:2025-01-01",
];

export default function Search() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState(false);
  const [activeNote, setActiveNote] = useState(null);

  async function run(query) {
    const term = (query ?? q).trim();
    if (!term) return;
    setQ(term);
    setBusy(true);
    try {
      setResults(await api.search(term));
    } catch (err) {
      toast.error(err.message);
      setResults([]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <h1 className="page-title">Search</h1>
          <p className="page-sub">Ask in plain language across all your notes.</p>
        </div>
      </div>

      <div className="search-bar">
        <input
          className="input search-bar__input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && run()}
          placeholder="e.g. tagged kafka created after 2024-01-01"
          autoFocus
        />
        <button className="btn btn--primary" onClick={() => run()} disabled={busy}>
          {busy ? "Searching…" : "Search"}
        </button>
      </div>

      <div className="examples">
        <span className="examples__label">Try:</span>
        {EXAMPLES.map((ex) => (
          <button key={ex} className="chip-btn" onClick={() => run(ex)}>
            {ex}
          </button>
        ))}
      </div>

      {results === null ? (
        <p className="muted small">
          Supported: <code>tag:x</code>, <code>after:YYYY-MM-DD</code>,{" "}
          <code>before:YYYY-MM-DD</code>, <code>in:title</code>, plus free text.
        </p>
      ) : results.length === 0 ? (
        <div className="empty">
          <h3 className="empty__title">No matches</h3>
          <p className="empty__text">Try broadening the query or removing a filter.</p>
        </div>
      ) : (
        <>
          <p className="muted small result-count">
            {results.length} {results.length === 1 ? "result" : "results"}
          </p>
          <div className="grid">
            {results.map((note) => (
              <NoteCard key={note.id} note={note} onOpen={setActiveNote} />
            ))}
          </div>
        </>
      )}

      {activeNote && (
        <NoteEditor
          note={activeNote}
          workspaceId={activeNote.workspace_id}
          onClose={() => setActiveNote(null)}
          onSaved={() => {
            setActiveNote(null);
            run();
          }}
          onDeleted={() => {
            setActiveNote(null);
            run();
          }}
        />
      )}
    </div>
  );
}
