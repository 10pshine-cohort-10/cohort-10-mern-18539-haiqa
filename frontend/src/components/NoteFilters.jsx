import { NOTE_COLORS } from '../utils/noteColors';

const selectClass =
  'h-10 rounded-lg border border-line bg-paper/95 px-3 text-sm text-ink focus:border-sage-400 focus:ring-2 focus:ring-sage-200 focus:outline-none';

export default function NoteFilters({ sort, period, color, onSortChange, onPeriodChange, onColorChange }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm font-medium text-ink-muted">
        Sort by
        <select value={sort} onChange={(e) => onSortChange(e.target.value)} className={selectClass}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="title">Title (A to Z)</option>
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm font-medium text-ink-muted">
        Edited
        <select value={period} onChange={(e) => onPeriodChange(e.target.value)} className={selectClass}>
          <option value="all">Any time</option>
          <option value="week">In the last 7 days</option>
          <option value="month">In the last 30 days</option>
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm font-medium text-ink-muted">
        Colour
        <select value={color} onChange={(e) => onColorChange(e.target.value)} className={selectClass}>
          <option value="all">All colours</option>
          {NOTE_COLORS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
