# Notes — frontend

A light-themed React interface for the Collaborative Notes API: sign in, manage
workspaces, write and tag notes, invite collaborators, browse version history, and
search in plain language.

Built with Vite + React + React Router. Plain CSS, no UI framework.

## Run it

You need the backend running first (default `http://localhost:8000`).

```bash
npm install
cp .env.example .env      # optional — only if your API isn't on localhost:8000
npm run dev               # opens http://localhost:5173
```

Point it at a different backend by setting `VITE_API_BASE_URL` in `.env`.

## What's included

- Register / sign in (JWT stored in the browser, session restored on refresh)
- Role-aware UI — only admins see "New workspace" and "Invite"
- Workspaces list + detail
- Notes: create, edit, delete, with a chip-based tag editor
- Tag filtering (match any tag, or all) on both workspace and all-notes views
- Version history for each note
- Natural-language search with example queries

## Project structure

```
src/
├── main.jsx              # entry: providers + router
├── App.jsx              # routes (public vs protected)
├── index.css            # design system + all styles
├── api/
│   └── client.js        # every API endpoint in one typed wrapper
├── context/
│   ├── AuthContext.jsx  # login/register/logout, current user, token
│   └── ToastContext.jsx # lightweight notifications
├── components/
│   ├── Navbar.jsx  ProtectedRoute.jsx
│   ├── NoteCard.jsx  NoteEditor.jsx   # note tile + create/edit/history modal
│   ├── TagInput.jsx  TagFilter.jsx    # chip entry + filter bar
│   └── Modal.jsx
└── pages/
    ├── Login.jsx  Register.jsx
    ├── Workspaces.jsx  WorkspaceDetail.jsx
    ├── AllNotes.jsx  Search.jsx
```

## How it talks to the backend

`src/api/client.js` is the single place that knows about the API. Notable detail:
login uses a URL-encoded form (`username` = your email) because the backend expects
an OAuth2 password form — everything else is JSON with a `Bearer` token attached
automatically.

## Note on CORS

If the browser blocks requests, enable CORS on the backend. In `app/main.py`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```
