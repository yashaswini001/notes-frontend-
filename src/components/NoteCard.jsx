function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function NoteCard({ note, onOpen }) {
  const preview = (note.body || "").trim();
  return (
    <button className="note-card" onClick={() => onOpen(note)}>
      <div className="note-card__top">
        <h3 className="note-card__title">{note.title}</h3>
        {note.version_count > 0 && (
          <span className="note-card__versions" title="Edit history">
            v{note.version_count}
          </span>
        )}
      </div>

      {preview ? (
        <p className="note-card__body">{preview}</p>
      ) : (
        <p className="note-card__body note-card__body--empty">No content yet</p>
      )}

      <div className="note-card__foot">
        <div className="tag-row">
          {note.tags?.length ? (
            note.tags.map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))
          ) : (
            <span className="muted small">untagged</span>
          )}
        </div>
        <span className="note-card__date">{formatDate(note.updated_at)}</span>
      </div>
    </button>
  );
}
