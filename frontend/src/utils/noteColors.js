// Full class names are written out so Tailwind can find them when it builds the CSS.
export const NOTE_COLORS = [
  { value: 'green', label: 'Green', stripe: 'bg-sage-500', swatch: 'bg-sage-400', tint: 'bg-sage-50/90' },
  { value: 'blue', label: 'Blue', stripe: 'bg-sky-500', swatch: 'bg-sky-400', tint: 'bg-sky-50/90' },
  { value: 'yellow', label: 'Yellow', stripe: 'bg-amber-400', swatch: 'bg-amber-300', tint: 'bg-amber-50/90' },
  { value: 'pink', label: 'Pink', stripe: 'bg-rose-400', swatch: 'bg-rose-300', tint: 'bg-rose-50/90' },
  { value: 'purple', label: 'Purple', stripe: 'bg-violet-500', swatch: 'bg-violet-400', tint: 'bg-violet-50/90' },
  { value: 'grey', label: 'Grey', stripe: 'bg-stone-400', swatch: 'bg-stone-300', tint: 'bg-stone-100/90' },
];

export function noteColor(value) {
  return NOTE_COLORS.find((color) => color.value === value) ?? NOTE_COLORS[0];
}
