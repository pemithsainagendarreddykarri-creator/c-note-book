import { AlertPenIcon } from './Icons';

/**
 * Renders a single compiler/runtime error alongside a teacher's red-pen
 * "What does this mean?" margin card.
 */
export default function ErrorCard({ item, onJumpToLine }) {
  const { line, column, severity, rawMessage, explanation } = item;

  const locationLabel = line
    ? `Line ${line}${column ? `:${column}` : ''}`
    : severity === 'timeout'
      ? 'Execution Timeout'
      : severity === 'runtime'
        ? 'Runtime'
        : 'Compiler';

  return (
    <article className="border border-vermilion bg-paper p-3.5 shadow-[2px_2px_0px_0px_#D9432B]">
      {/* Raw GCC / Runtime Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2.5 border-b border-vermilion/30">
        <div className="flex items-center gap-2">
          <AlertPenIcon className="w-4 h-4 text-vermilion shrink-0" />
          <span className="font-mono text-xs font-semibold uppercase tracking-wide text-vermilion">
            {locationLabel} · {severity}
          </span>
        </div>

        {line && onJumpToLine && (
          <button
            type="button"
            onClick={() => onJumpToLine(line)}
            className="font-mono text-[11px] px-2 py-0.5 border border-vermilion text-vermilion hover:bg-vermilion hover:text-[#FAF7F2] transition-colors"
          >
            Jump to line {line}
          </button>
        )}
      </div>

      {/* Raw compiler/runtime message */}
      <pre className="font-mono text-xs text-ink bg-paper-alt border border-rule p-2 whitespace-pre-wrap break-words mb-3">
        {rawMessage}
      </pre>

      {/* "What does this mean?" Teacher Margin Note */}
      <div className="border-l-2 border-vermilion pl-3 space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-widest text-vermilion font-semibold">
            What does this mean?
          </span>
          <span className="font-serif font-semibold text-sm text-ink">
            {explanation.title}
          </span>
        </div>

        <p className="text-sm text-ink leading-snug">{explanation.explanation}</p>

        <div className="text-xs text-ink-muted space-y-1 pt-1">
          <p>
            <strong className="text-ink font-semibold">Likely cause:</strong>{' '}
            {explanation.likelyCause}
          </p>
          <p>
            <strong className="text-ink font-semibold">How to fix:</strong>{' '}
            {explanation.fix}
          </p>
        </div>

        {!explanation.matched && (
          <p className="font-mono text-[11px] text-ink-muted italic pt-0.5">
            Tip: Look carefully at the line highlighted in red and the line immediately above it.
          </p>
        )}
      </div>
    </article>
  );
}
