import TagInput from "./TagInput";

// A reusable filter bar: enter tags, toggle any/all matching.
export default function TagFilter({ tags, onChange, matchAll, onMatchAllChange }) {
  return (
    <div className="filterbar">
      <span className="filterbar__label">Filter by tags</span>
      <div className="filterbar__input">
        <TagInput tags={tags} onChange={onChange} placeholder="e.g. kafka, infra" />
      </div>
      <label className="checkbox">
        <input
          type="checkbox"
          checked={matchAll}
          onChange={(e) => onMatchAllChange(e.target.checked)}
        />
        <span>Match all tags</span>
      </label>
      {tags.length > 0 && (
        <button className="link-btn" onClick={() => onChange([])}>
          Clear
        </button>
      )}
    </div>
  );
}
