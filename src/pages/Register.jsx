import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "collaborator",
  });
  const [busy, setBusy] = useState(false);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    if (form.password.length < 8) {
      toast.error("Password needs at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      await register(form);
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <div className="auth__card">
        <div className="brand brand--lg">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">Notes</span>
        </div>
        <h1 className="auth__title">Create your account</h1>
        <p className="auth__sub">
          Admins create workspaces and invite others. Collaborators join and write notes.
        </p>

        <form className="form" onSubmit={submit}>
          <label className="field">
            <span className="field__label">Username</span>
            <input
              className="input"
              value={form.username}
              onChange={(e) => update("username", e.target.value)}
              placeholder="Pick a username"
              minLength={3}
              required
            />
          </label>
          <label className="field">
            <span className="field__label">Email</span>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="field">
            <span className="field__label">Password</span>
            <input
              className="input"
              type="password"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
          </label>

          <div className="field">
            <span className="field__label">Role</span>
            <div className="segmented">
              <button
                type="button"
                className={`segmented__opt ${form.role === "collaborator" ? "is-active" : ""}`}
                onClick={() => update("role", "collaborator")}
              >
                Collaborator
              </button>
              <button
                type="button"
                className={`segmented__opt ${form.role === "admin" ? "is-active" : ""}`}
                onClick={() => update("role", "admin")}
              >
                Admin
              </button>
            </div>
          </div>

          <button className="btn btn--primary btn--block" disabled={busy}>
            {busy ? "Creating…" : "Create account"}
          </button>
        </form>

        <p className="auth__foot">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
