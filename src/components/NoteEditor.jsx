import { useState } from "react";
import Modal from "./Modal";
import TagInput from "./TagInput";
import { api } from "../api/client";
import { useToast } from "../context/ToastContext";

// Handles creating a new note, editing an existing one, viewing its version
// history, and deleting it. `note` is null when creating.
export default function NoteEditor({ workspaceId, note, onClose, onSaved, onDeleted }) {
  const toast = useToast();
  const isEdit = Boolean(note);

  const [title, setTitle] = useState(note?.title || "");
  const [body, setBody] = useState(note?.body || "");
  const [tags, setTags] = useState(note?.tags || []);
  const [saving, setSaving] = useState(false);
  const [versions, setVersions] = useState(null);
  const [showVersions, setShowVersions] = useState(false);

  async function save() {
    if (!title.trim()) {
      toast.error("Give the note a title first.");
      return;
    }
    setSaving(true);
    try {
      const saved = isEdit
        ? await api.updateNote(note.id, { title: title.trim(), body, tags })
        : await api.createNote(workspaceId, { title: title.trim(), body, tags });
      toast.success(isEdit ? "Note updated" : "Note created");
      onSaved(saved);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm("Delete this note? This can't be undone.")) return;
    setSaving(true);
    try {
      await api.deleteNote(note.id);
      toast.success("Note deleted");
      onDeleted(note.id);
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  }

  async function loadVersions() {
    setShowVersions(true);
    if (versions) return;
    try {
      const data = await api.getVersions(note.id);
      setVersions(data.versions || []);
    } catch (err) {
      toast.error(err.message);
      setVersions([]);
    }
  }

  const footer = (
    <>
      {isEdit && (
        <button className="btn btn--danger-ghost" onClick={remove} disabled={saving}>
          Delete
        </button>
      )}
      <div className="spacer" />
      <button className="btn btn--ghost" onClick={onClose} disabled={saving}>
        Cancel
      </button>
      <button className="btn btn--primary" onClick={save} disabled={saving}>
        {saving ? "Saving…" : isEdit ? "Save changes" : "Create note"}
      </button>
    </>
  );

  return (
    <Modal title={isEdit ? "Edit note" : "New note"} onClose={onClose} footer={footer}>
      {showVersions ? (
        <VersionHistory
          versions={versions}
          onBack={() => setShowVersions(false)}
        />
      ) : (
        <div className="form">
          <label className="field">
            <span className="field__label">Title</span>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What's this note about?"
              autoFocus
            />
          </label>

          <label className="field">
            <span className="field__label">Body</span>
            <textarea
              className="input textarea"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write in plain text or markdown…"
              rows={9}
            />
          </label>

          <div className="field">
            <span className="field__label">Tags</span>
            <TagInput tags={tags} onChange={setTags} />
          </div>

          {isEdit && (
            <button className="link-btn" onClick={loadVersions}>
              View edit history{note.version_count ? ` (${note.version_count})` : ""}
            </button>
          )}
        </div>
      )}
    </Modal>
  );
}

function VersionHistory({ versions, onBack }) {
  return (
    <div className="versions">
      <button className="link-btn" onClick={onBack}>
        ← Back to note
      </button>
      {versions === null && <p className="muted">Loading history…</p>}
      {versions?.length === 0 && (
        <p className="muted">No previous versions — this note hasn't been edited yet.</p>
      )}
      {versions?.map((v, i) => (
        <div key={i} className="version">
          <div className="version__head">
            <span className="version__label">Version {versions.length - i}</span>
            <span className="version__date">
              {new Date(v.edited_at).toLocaleString()}
            </span>
          </div>
          <div className="version__title">{v.title}</div>
          {v.body && <p className="version__body">{v.body}</p>}
          <div className="tag-row">
            {v.tags?.map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
