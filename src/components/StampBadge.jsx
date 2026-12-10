/**
 * Rubber-stamp style badge for completed notebook chapters.
 */
export default function StampBadge({ label = 'Completed', compact = false }) {
  return (
    <span
      className={`inline-block font-mono uppercase tracking-widest border-2 border-vermilion text-vermilion font-bold -rotate-2 select-none ${
        compact ? 'text-[10px] px-1.5 py-0.5 leading-none' : 'text-xs px-2.5 py-0.5'
      }`}
    >
      {label}
    </span>
  );
}
