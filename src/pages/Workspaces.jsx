import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Modal from "../components/Modal";

export default function Workspaces() {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [workspaces, setWorkspaces] = useState(null);
  const [creating, setCreating] = useState(false);

  async function load() {
    try {
      setWorkspaces(await api.listWorkspaces());
    } catch (err) {
      toast.error(err.message);
      setWorkspaces([]);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <h1 className="page-title">Workspaces</h1>
          <p className="page-sub">Shared spaces you're part of.</p>
        </div>
        {isAdmin && (
          <button className="btn btn--primary" onClick={() => setCreating(true)}>
            New workspace
          </button>
        )}
      </div>

      {workspaces === null ? (
        <p className="muted">Loading…</p>
      ) : workspaces.length === 0 ? (
        <EmptyState isAdmin={isAdmin} onCreate={() => setCreating(true)} />
      ) : (
        <div className="grid">
          {workspaces.map((ws) => {
            const owner = ws.owner_id === user.id;
            return (
              <button
                key={ws.id}
                className="ws-card"
                onClick={() => navigate(`/workspaces/${ws.id}`)}
              >
                <div className="ws-card__row">
                  <h3 className="ws-card__name">{ws.name}</h3>
                  {owner && <span className="pill">Owner</span>}
                </div>
                <p className="ws-card__desc">
                  {ws.description || "No description"}
                </p>
                <div className="ws-card__meta">
                  {ws.member_ids?.length || 1}{" "}
                  {(ws.member_ids?.length || 1) === 1 ? "member" : "members"}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {creating && (
        <CreateWorkspace
          onClose={() => setCreating(false)}
          onCreated={(ws) => {
            setCreating(false);
            setWorkspaces((list) => [...(list || []), ws]);
            navigate(`/workspaces/${ws.id}`);
          }}
        />
      )}
    </div>
  );
}

function EmptyState({ isAdmin, onCreate }) {
  return (
    <div className="empty">
      <h3 className="empty__title">No workspaces yet</h3>
      {isAdmin ? (
        <>
          <p className="empty__text">Create one and invite people to collaborate.</p>
          <button className="btn btn--primary" onClick={onCreate}>
            Create your first workspace
          </button>
        </>
      ) : (
        <p className="empty__text">
          Ask an admin to invite you to a workspace, then it'll show up here.
        </p>
      )}
    </div>
  );
}

function CreateWorkspace({ onClose, onCreated }) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!name.trim()) {
      toast.error("Give the workspace a name.");
      return;
    }
    setBusy(true);
    try {
      const ws = await api.createWorkspace({ name: name.trim(), description });
      toast.success("Workspace created");
      onCreated(ws);
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal
      title="New workspace"
      onClose={onClose}
      footer={
        <>
          <div className="spacer" />
          <button className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button className="btn btn--primary" onClick={submit} disabled={busy}>
            {busy ? "Creating…" : "Create"}
          </button>
        </>
      }
    >
      <div className="form">
        <label className="field">
          <span className="field__label">Name</span>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Team Wiki"
            autoFocus
          />
        </label>
        <label className="field">
          <span className="field__label">Description (optional)</span>
          <input
            className="input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What's this space for?"
          />
        </label>
      </div>
    </Modal>
  );
}
