import { useState } from "react";

// Chip-style tag entry. Type a tag and press Enter or comma to add it.
export default function TagInput({ tags, onChange, placeholder = "Add a tag…" }) {
  const [draft, setDraft] = useState("");

  function commit(value) {
    const cleaned = value.trim().toLowerCase();
    if (cleaned && !tags.includes(cleaned)) {
      onChange([...tags, cleaned]);
    }
    setDraft("");
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit(draft);
    } else if (e.key === "Backspace" && !draft && tags.length) {
      onChange(tags.slice(0, -1));
    }
  }

  function remove(tag) {
    onChange(tags.filter((t) => t !== tag));
  }

  return (
    <div className="taginput">
      {tags.map((tag) => (
        <span key={tag} className="tag tag--removable">
          {tag}
          <button
            type="button"
            className="tag__x"
            aria-label={`Remove ${tag}`}
            onClick={() => remove(tag)}
          >
            ×
          </button>
        </span>
      ))}
      <input
        className="taginput__field"
        value={draft}
        placeholder={tags.length ? "" : placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => draft && commit(draft)}
      />
    </div>
  );
}
