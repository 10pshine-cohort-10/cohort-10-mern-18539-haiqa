export default function SearchBar({ value, onChange }) {
  return (
    <div className="relative">
      <input
        type="search"
        placeholder="Search notes..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search notes"
        className="w-full rounded border border-stone-300 bg-white p-2 pr-16"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute top-1/2 right-2 -translate-y-1/2 text-sm text-stone-500 hover:text-stone-800"
        >
          Clear
        </button>
      )}
    </div>
  );
}
