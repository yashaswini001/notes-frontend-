import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import NoteCard from "../components/NoteCard";
import NoteEditor from "../components/NoteEditor";
import TagFilter from "../components/TagFilter";
import Modal from "../components/Modal";

export default function WorkspaceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [workspace, setWorkspace] = useState(null);
  const [notes, setNotes] = useState(null);
  const [tags, setTags] = useState([]);
  const [matchAll, setMatchAll] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [activeNote, setActiveNote] = useState(null);
  const [inviteOpen, setInviteOpen] = useState(false);

  const isOwner = workspace && workspace.owner_id === user.id;

  // Resolve the workspace from the list (the API scopes it to the member).
  useEffect(() => {
    let active = true;
    api
      .listWorkspaces()
      .then((list) => {
        if (!active) return;
        const ws = list.find((w) => w.id === id);
        if (!ws) {
          toast.error("Workspace not found or you're not a member.");
          navigate("/");
          return;
        }
        setWorkspace(ws);
      })
      .catch((err) => toast.error(err.message));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadNotes = useCallback(async () => {
    try {
      const data = await api.listWorkspaceNotes(id, { tags, matchAll });
      setNotes(data);
    } catch (err) {
      toast.error(err.message);
      setNotes([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, tags, matchAll]);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  function openNew() {
    setActiveNote(null);
    setEditorOpen(true);
  }
  function openNote(note) {
    setActiveNote(note);
    setEditorOpen(true);
  }

  return (
    <div className="container">
      <button className="link-btn link-btn--back" onClick={() => navigate("/")}>
        ← All workspaces
      </button>

      <div className="page-head">
        <div>
          <h1 className="page-title">{workspace?.name || "Workspace"}</h1>
          <p className="page-sub">
            {workspace?.description || "Shared notes for everyone in this space."}
          </p>
        </div>
        <div className="btn-row">
          {isOwner && (
            <button className="btn btn--ghost" onClick={() => setInviteOpen(true)}>
              Invite
            </button>
          )}
          <button className="btn btn--primary" onClick={openNew}>
            New note
          </button>
        </div>
      </div>

      <TagFilter
        tags={tags}
        onChange={setTags}
        matchAll={matchAll}
        onMatchAllChange={setMatchAll}
      />

      {notes === null ? (
        <p className="muted">Loading notes…</p>
      ) : notes.length === 0 ? (
        <div className="empty">
          <h3 className="empty__title">
            {tags.length ? "No notes match those tags" : "No notes here yet"}
          </h3>
          <p className="empty__text">
            {tags.length
              ? "Try removing a tag or turning off match-all."
              : "Write the first one — everyone in this workspace will see it."}
          </p>
          {!tags.length && (
            <button className="btn btn--primary" onClick={openNew}>
              New note
            </button>
          )}
        </div>
      ) : (
        <div className="grid">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} onOpen={openNote} />
          ))}
        </div>
      )}

      {editorOpen && (
        <NoteEditor
          workspaceId={id}
          note={activeNote}
          onClose={() => setEditorOpen(false)}
          onSaved={() => {
            setEditorOpen(false);
            loadNotes();
          }}
          onDeleted={() => {
            setEditorOpen(false);
            loadNotes();
          }}
        />
      )}

      {inviteOpen && (
        <InviteModal
          workspaceId={id}
          onClose={() => setInviteOpen(false)}
          onInvited={() => setInviteOpen(false)}
        />
      )}
    </div>
  );
}

function InviteModal({ workspaceId, onClose, onInvited }) {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email.trim()) return;
    setBusy(true);
    try {
      const invited = await api.invite(workspaceId, email.trim());
      toast.success(`${invited.username} added to the workspace`);
      onInvited();
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal
      title="Invite a collaborator"
      onClose={onClose}
      footer={
        <>
          <div className="spacer" />
          <button className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button className="btn btn--primary" onClick={submit} disabled={busy}>
            {busy ? "Inviting…" : "Send invite"}
          </button>
        </>
      }
    >
      <div className="form">
        <label className="field">
          <span className="field__label">Their email</span>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teammate@example.com"
            autoFocus
          />
          <span className="field__hint">
            They need a registered account. They'll get access to every note here.
          </span>
        </label>
      </div>
    </Modal>
  );
}
