import { useEffect, useRef, useState } from 'react';
import LessonQuiz from './LessonQuiz';
import Playground from './Playground';
import StampBadge from './StampBadge';
import {
  AlertPenIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  PlayIcon,
} from './Icons';

/**
 * Asymmetric textbook lesson layout:
 * - Wide left column: concept prose, numbered examples, embedded Try-it Playground,
 *   Common Mistakes broken-code exercise, and Previous/Next navigation.
 * - Narrow right margin: handwritten-style margin notes & hints.
 */
export default function LessonView({
  lesson,
  prevLesson,
  nextLesson,
  isCompleted,
  quizScore,
  onSaveQuizScore,
  onToggleComplete,
  onSelectLesson,
  theme,
}) {
  const firstExample = lesson.examples?.[0];
  const [activeSnippet, setActiveSnippet] = useState({
    key: firstExample?.id || 'default',
    figure: firstExample?.figure || `Fig. ${Number(lesson.number)}.1`,
    caption: firstExample?.title || lesson.title,
    code: firstExample?.code || '',
    stdin: firstExample?.stdin || '',
  });
  const [editorTick, setEditorTick] = useState(0);
  const [openHints, setOpenHints] = useState({});
  const playgroundRef = useRef(null);

  // Reset Try-it editor to the lesson's first example whenever the lesson changes.
  useEffect(() => {
    const ex = lesson.examples?.[0];
    setActiveSnippet({
      key: ex?.id || 'default',
      figure: ex?.figure || `Fig. ${Number(lesson.number)}.1`,
      caption: ex?.title || lesson.title,
      code: ex?.code || '',
      stdin: ex?.stdin || '',
    });
    setEditorTick((t) => t + 1);
    setOpenHints({});
  }, [lesson]);

  function toggleHint(id) {
    setOpenHints((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function loadIntoPlayground({ key, figure, caption, code, stdin = '' }) {
    setActiveSnippet({ key, figure, caption, code, stdin });
    setEditorTick((t) => t + 1);
    playgroundRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div key={lesson.id} className="animate-page-turn space-y-8">
      {/* Chapter Header */}
      <header className="border-b border-ink pb-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs uppercase tracking-widest text-vermilion font-semibold">
              Chapter {lesson.number} · {lesson.title}
            </span>
            {lesson.status === 'stub' && (
              <span className="font-mono text-[11px] uppercase px-1.5 py-0.5 border border-rule bg-paper-alt text-ink-muted">
                Structured Outline
              </span>
            )}
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-1">
            {lesson.fullTitle}
          </h2>
          <p className="text-ink-muted text-sm sm:text-base mt-1 max-w-2xl">
            {lesson.summary}
          </p>
          <div className="h-[2px] w-20 bg-vermilion mt-3 animate-write-rule" />
        </div>

        <div className="flex items-center gap-3">
          {isCompleted && <StampBadge label="Completed" />}
          <button
            type="button"
            onClick={() => onToggleComplete(lesson.id)}
            className={`notebook-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold ${
              isCompleted
                ? 'bg-paper-alt text-ink'
                : 'bg-ink text-paper'
            }`}
          >
            <CheckIcon className="w-3.5 h-3.5" />
            <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
          </button>
        </div>
      </header>

      {/* Asymmetric Concept Prose (left) + Handwritten Margin Notes (right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-5">
          {lesson.concepts.map((section) => (
            <section key={section.heading} className="space-y-1.5">
              <h3 className="font-serif text-xl font-semibold text-ink">
                {section.heading}
              </h3>
              <p className="text-base text-ink/90 leading-relaxed">{section.body}</p>
            </section>
          ))}
        </div>

        {/* Right Margin Notes */}
        <aside aria-label="Margin notes" className="xl:col-span-4 space-y-3">
          {lesson.marginNotes?.map((note) => (
            <div
              key={note.label}
              className="border-l-2 border-vermilion bg-paper-alt/80 px-3.5 py-2.5 border-y border-r border-rule"
            >
              <div className="font-mono text-[11px] uppercase tracking-widest text-vermilion font-semibold">
                {note.label}
              </div>
              <p className="font-serif italic text-sm text-ink mt-1 leading-snug">
                {note.text}
              </p>
            </div>
          ))}
        </aside>
      </div>

      {/* Worked Examples (2-3 examples with code + expected output) */}
      <section aria-label="Code examples" className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <h3 className="font-serif text-xl font-semibold">Worked Examples</h3>
          <span className="font-mono text-xs text-ink-muted">
            Click &ldquo;Try in Editor&rdquo; to load and modify
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lesson.examples.map((ex) => {
            const isActive = activeSnippet.key === ex.id;
            return (
              <article
                key={ex.id}
                className={`notebook-card flex flex-col justify-between ${
                  isActive ? 'ring-2 ring-vermilion' : ''
                }`}
              >
                <div>
                  <div className="px-3.5 py-2 border-b border-ink bg-paper-alt flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-xs font-semibold px-1.5 py-0.5 border border-ink bg-paper shrink-0">
                        {ex.figure}
                      </span>
                      <h4 className="font-semibold text-sm truncate">{ex.title}</h4>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        loadIntoPlayground({
                          key: ex.id,
                          figure: ex.figure,
                          caption: ex.title,
                          code: ex.code,
                          stdin: ex.stdin || '',
                        })
                      }
                      className="notebook-btn inline-flex items-center gap-1 px-2.5 py-1 bg-vermilion text-[#FAF7F2] text-xs font-semibold shrink-0"
                    >
                      <PlayIcon className="w-3 h-3" />
                      <span>Try in Editor</span>
                    </button>
                  </div>

                  <p className="px-3.5 py-2 text-xs text-ink-muted border-b border-rule">
                    {ex.description}
                  </p>

                  <pre className="bg-code-bg text-code-fg p-3 font-mono text-xs overflow-x-auto leading-relaxed">
                    <code>{ex.code}</code>
                  </pre>
                </div>

                <div className="px-3.5 py-2 bg-paper-alt border-t border-ink">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Expected Output{ex.stdin ? ` (stdin: ${ex.stdin})` : ''}
                  </div>
                  <pre className="font-mono text-xs text-ink mt-1 whitespace-pre-wrap">
                    {ex.expectedOutput}
                  </pre>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Embedded "Try It" Interactive Playground */}
      <section ref={playgroundRef} aria-label="Try it playground" className="space-y-3 pt-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-2">
          <h3 className="font-serif text-xl font-semibold">
            Try It Yourself — {activeSnippet.figure}: {activeSnippet.caption}
          </h3>
          <span className="font-mono text-xs text-ink-muted">
            Edit the code to experiment or break it on purpose
          </span>
        </div>

        <Playground
          key={`${lesson.id}-${activeSnippet.key}-${editorTick}`}
          initialCode={activeSnippet.code}
          initialStdin={activeSnippet.stdin}
          figureLabel={activeSnippet.figure}
          caption={`Chapter ${lesson.number} · ${activeSnippet.caption}`}
          theme={theme}
        />
      </section>

      {/* Common Mistakes (Broken Code Student Can Fix) */}
      {lesson.commonMistake && (
        <section
          aria-label="Common mistakes"
          className="border border-vermilion bg-[var(--red-pen-bg)] p-4 sm:p-5 shadow-[3px_3px_0px_0px_#D9432B]"
        >
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-7 space-y-2.5">
              <div className="flex items-center gap-2 text-vermilion font-mono text-xs font-semibold uppercase tracking-widest">
                <AlertPenIcon className="w-4 h-4 shrink-0" />
                <span>Common Mistake · Fix the Bug</span>
              </div>
              <h3 className="font-serif text-lg sm:text-xl font-semibold text-ink">
                {lesson.commonMistake.title}
              </h3>
              <p className="text-sm text-ink leading-relaxed">
                {lesson.commonMistake.note}
              </p>

              <pre className="bg-code-bg text-code-fg p-3 font-mono text-xs overflow-x-auto border border-ink">
                <code>{lesson.commonMistake.brokenCode}</code>
              </pre>

              <button
                type="button"
                onClick={() =>
                  loadIntoPlayground({
                    key: `${lesson.id}-mistake`,
                    figure: `Bug ${lesson.number}.1`,
                    caption: lesson.commonMistake.title,
                    code: lesson.commonMistake.brokenCode,
                    stdin: lesson.commonMistake.stdin || '',
                  })
                }
                className="notebook-btn inline-flex items-center gap-1.5 px-3 py-1.5 bg-paper text-ink text-xs font-semibold"
              >
                <PlayIcon className="w-3.5 h-3.5 text-vermilion" />
                <span>Load Broken Code into Editor</span>
              </button>
            </div>

            <aside className="xl:col-span-5 border-l-2 border-vermilion pl-3.5 py-1 bg-paper/75 border-y border-r border-vermilion/30">
              <div className="font-mono text-[11px] uppercase tracking-widest text-vermilion font-semibold">
                Margin Hint
              </div>
              <p className="font-serif italic text-sm text-ink mt-1 leading-snug">
                {lesson.commonMistake.hint}
              </p>
            </aside>
          </div>
        </section>
      )}

      {/* Practice Questions (Loadable into Editor) */}
      {lesson.practiceQuestions?.length > 0 && (
        <section aria-label="Practice questions" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-2">
            <h3 className="font-serif text-xl font-semibold">Practice Exercises</h3>
            <span className="font-mono text-xs text-ink-muted">
              Load an exercise into the editor and match the expected output
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lesson.practiceQuestions.map((pq) => {
              const hintVisible = Boolean(openHints[pq.id]);
              return (
                <article
                  key={pq.id}
                  className="notebook-card flex flex-col justify-between bg-paper"
                >
                  <div>
                    <div className="px-3.5 py-2 border-b border-ink bg-paper-alt flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-xs font-semibold px-1.5 py-0.5 border border-ink bg-paper shrink-0">
                          {pq.label}
                        </span>
                        <h4 className="font-semibold text-sm truncate">{pq.title}</h4>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          loadIntoPlayground({
                            key: pq.id,
                            figure: pq.label,
                            caption: pq.title,
                            code: pq.starterCode,
                            stdin: pq.stdin || '',
                          })
                        }
                        className="notebook-btn inline-flex items-center gap-1 px-2.5 py-1 bg-vermilion text-[#FAF7F2] text-xs font-semibold shrink-0"
                      >
                        <PlayIcon className="w-3 h-3" />
                        <span>Solve in Editor</span>
                      </button>
                    </div>

                    <p className="px-3.5 py-3 text-sm text-ink leading-snug">
                      {pq.prompt}
                    </p>
                  </div>

                  <div className="px-3.5 py-2.5 bg-paper-alt border-t border-ink space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                        Target Output{pq.stdin ? ` (stdin: ${pq.stdin})` : ''}
                      </span>
                      {pq.hint && (
                        <button
                          type="button"
                          onClick={() => toggleHint(pq.id)}
                          aria-expanded={hintVisible}
                          className="font-mono text-[11px] underline text-vermilion font-semibold"
                        >
                          {hintVisible ? 'Hide Hint' : 'Show Hint'}
                        </button>
                      )}
                    </div>

                    <pre className="font-mono text-xs text-ink bg-paper border border-rule p-2 whitespace-pre-wrap">
                      {pq.expectedOutput}
                    </pre>

                    {hintVisible && pq.hint && (
                      <p className="font-serif italic text-xs text-ink border-l-2 border-vermilion pl-2.5 py-0.5">
                        Hint: {pq.hint}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Chapter Quiz */}
      <LessonQuiz
        lessonId={lesson.id}
        questions={lesson.quiz}
        savedScore={quizScore}
        onSaveScore={onSaveQuizScore}
      />

      {/* Previous / Next Chapter Pagination */}
      <nav
        aria-label="Lesson pagination"
        className="pt-4 border-t border-ink flex flex-wrap items-center justify-between gap-3"
      >
        {prevLesson ? (
          <button
            type="button"
            onClick={() => onSelectLesson(prevLesson.id)}
            className="notebook-btn inline-flex items-center gap-2 px-3.5 py-2 bg-paper text-ink text-sm font-semibold"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>
              Previous: {prevLesson.number}. {prevLesson.title}
            </span>
          </button>
        ) : (
          <div />
        )}

        {nextLesson ? (
          <button
            type="button"
            onClick={() => onSelectLesson(nextLesson.id)}
            className="notebook-btn inline-flex items-center gap-2 px-4 py-2 bg-vermilion text-[#FAF7F2] text-sm font-semibold"
          >
            <span>
              Next: {nextLesson.number}. {nextLesson.title}
            </span>
            <ArrowRightIcon className="w-4 h-4" />
          </button>
        ) : (
          <StampBadge label="End of Syllabus" />
        )}
      </nav>
    </div>
  );
}
