import { ArrowRightIcon } from './Icons';
import StampBadge from './StampBadge';

/**
 * Engineer's Notebook cover page with Start Learning CTA and numbered syllabus index.
 */
export default function HomePage({
  lessons,
  completedIds,
  quizScores = {},
  onStartLearning,
  onSelectLesson,
  onOpenPlayground,
}) {
  const completedCount = lessons.filter((l) => completedIds.includes(l.id)).length;
  const nextIncomplete = lessons.find((l) => !completedIds.includes(l.id)) || lessons[0];

  return (
    <div className="space-y-8 animate-page-turn">
      {/* Asymmetric Notebook Cover Plate + Margin Note */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start border-b border-ink pb-8">
        <div className="lg:col-span-8 space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-vermilion font-semibold">
            First-Year C Programming Workbook
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            Learn C by writing code, breaking it, and reading the red-pen notes.
          </h2>
          <p className="text-base sm:text-lg text-ink-muted max-w-2xl leading-relaxed">
            Built for beginners on slow connections and mobile phones. Read short concept
            explanations, run every figure in an isolated GCC sandbox, and see plain-language
            explanations whenever a compiler error or crash appears.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onStartLearning(nextIncomplete.id)}
              className="notebook-btn inline-flex items-center gap-2 px-5 py-2.5 bg-vermilion text-[#FAF7F2] text-sm font-semibold tracking-wide"
            >
              <span>
                {completedCount > 0 ? `Continue: ${nextIncomplete.title}` : 'Start Learning'}
              </span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenPlayground}
              className="notebook-btn inline-flex items-center gap-2 px-4 py-2.5 bg-paper text-ink text-sm font-semibold"
            >
              <span>Open C Playground</span>
            </button>
          </div>
        </div>

        <aside className="lg:col-span-4 notebook-card p-4 bg-paper-alt space-y-3">
          <div className="flex items-center justify-between border-b border-rule pb-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider">
              Study Ledger
            </span>
            <span className="font-mono text-xs text-vermilion font-semibold">
              {completedCount} / {lessons.length} Done
            </span>
          </div>
          <p className="font-serif italic text-sm text-ink leading-snug">
            &ldquo;Do not memorize syntax blindly—run each example, delete a semicolon or
            change a format specifier, and read the margin card.&rdquo;
          </p>
          <div className="font-mono text-xs text-ink-muted pt-1 border-t border-rule">
            Progress saves automatically in this browser.
          </div>
        </aside>
      </section>

      {/* Numbered Syllabus Topic List */}
      <section aria-label="Course syllabus topics" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-serif text-2xl font-semibold">
            Syllabus Index (01 &ndash; 09)
          </h3>
          <span className="font-mono text-xs text-ink-muted">
            Select any chapter to read and run examples
          </span>
        </div>

        <ol className="notebook-card divide-y divide-rule">
          {lessons.map((lesson) => {
            const isCompleted = completedIds.includes(lesson.id);
            const qScore = quizScores[lesson.id];

            return (
              <li key={lesson.id}>
                <button
                  type="button"
                  onClick={() => onSelectLesson(lesson.id)}
                  className="w-full text-left px-4 py-3.5 bg-paper hover:bg-paper-alt transition-colors flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                >
                  <div className="flex items-baseline gap-3.5 min-w-0">
                    <span className="font-mono text-sm font-semibold text-vermilion shrink-0">
                      {lesson.number}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-serif text-lg font-semibold text-ink">
                          {lesson.title}
                        </span>
                        <span className="text-xs text-ink-muted">
                          &mdash; {lesson.fullTitle}
                        </span>
                      </div>
                      <p className="text-sm text-ink-muted mt-0.5 line-clamp-2">
                        {lesson.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 ml-auto">
                    {qScore && (
                      <span className="font-mono text-[11px] px-2 py-0.5 border border-rule bg-paper-alt text-ink">
                        Quiz {qScore.score}/{qScore.total}
                      </span>
                    )}
                    {lesson.status === 'stub' && !isCompleted && (
                      <span className="font-mono text-[11px] uppercase px-2 py-0.5 border border-rule text-ink-muted">
                        Outline
                      </span>
                    )}
                    {isCompleted && <StampBadge label="Completed" compact />}
                    <span className="font-mono text-xs font-semibold text-ink inline-flex items-center gap-1">
                      Open <ArrowRightIcon className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
