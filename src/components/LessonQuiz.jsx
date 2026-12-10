import { useEffect, useState } from 'react';
import { CheckIcon, CloseIcon, ResetIcon } from './Icons';

const LETTERS = ['A', 'B', 'C', 'D'];

/**
 * Interactive notebook check-sheet quiz for each chapter.
 * Grades answers locally, explains every choice, and saves the score.
 */
export default function LessonQuiz({
  lessonId,
  questions = [],
  savedScore,
  onSaveScore,
}) {
  const [selected, setSelected] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Reset current attempt UI when switching chapters
  useEffect(() => {
    setSelected({});
    setSubmitted(false);
  }, [lessonId]);

  if (!questions || questions.length === 0) return null;

  const answeredCount = Object.keys(selected).length;
  const allAnswered = answeredCount === questions.length;
  const currentScore = questions.reduce(
    (sum, q) => sum + (selected[q.id] === q.answerIndex ? 1 : 0),
    0
  );

  function handleSelect(questionId, optionIndex) {
    if (submitted) return;
    setSelected((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!allAnswered) return;
    setSubmitted(true);
    if (onSaveScore) {
      onSaveScore(lessonId, { score: currentScore, total: questions.length });
    }
  }

  function handleRetake() {
    setSelected({});
    setSubmitted(false);
  }

  return (
    <section aria-label="Chapter quiz" className="notebook-card">
      <div className="px-4 py-3 border-b border-ink bg-paper-alt flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-vermilion font-semibold">
            Self-Check Quiz
          </span>
          <h3 className="font-serif text-xl font-semibold">
            Test Your Understanding ({questions.length} Questions)
          </h3>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          {savedScore && (
            <span className="px-2 py-0.5 border border-ink bg-paper">
              Best: {savedScore.score}/{savedScore.total}
            </span>
          )}
          {submitted && (
            <span className="px-2 py-0.5 border border-vermilion text-vermilion font-semibold">
              Score: {currentScore}/{questions.length}
            </span>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-5">
        {questions.map((q, qIndex) => {
          const picked = selected[q.id];
          const isCorrect = picked === q.answerIndex;

          return (
            <fieldset
              key={q.id}
              className="border-b border-rule pb-4 last:border-b-0 last:pb-0 space-y-2.5"
            >
              <legend className="font-semibold text-sm sm:text-base text-ink">
                <span className="font-mono text-xs text-vermilion mr-2">
                  Q{qIndex + 1}.
                </span>
                {q.question}
              </legend>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isRightOpt = optIdx === q.answerIndex;

                  let styleClass =
                    'bg-paper border-rule hover:border-ink text-ink';
                  if (!submitted && isPicked) {
                    styleClass = 'bg-ink text-paper border-ink font-semibold';
                  } else if (submitted && isRightOpt) {
                    styleClass =
                      'bg-paper-alt border-ink text-ink font-semibold ring-1 ring-ink';
                  } else if (submitted && isPicked && !isRightOpt) {
                    styleClass =
                      'bg-[var(--red-pen-bg)] border-vermilion text-vermilion';
                  }

                  return (
                    <button
                      key={`${q.id}-${optIdx}`}
                      type="button"
                      disabled={submitted}
                      aria-pressed={isPicked}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`text-left px-3 py-2 border text-sm transition-colors flex items-start justify-between gap-2 ${styleClass}`}
                    >
                      <span>
                        <span className="font-mono text-xs mr-2 opacity-75">
                          {LETTERS[optIdx]}.
                        </span>
                        {opt}
                      </span>

                      {submitted && isRightOpt && (
                        <CheckIcon className="w-4 h-4 shrink-0 mt-0.5 text-ink" />
                      )}
                      {submitted && isPicked && !isRightOpt && (
                        <CloseIcon className="w-4 h-4 shrink-0 mt-0.5 text-vermilion" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <p
                  className={`text-xs border-l-2 pl-2.5 py-1 ${
                    isCorrect
                      ? 'border-ink text-ink-muted'
                      : 'border-vermilion text-ink'
                  }`}
                >
                  <strong className="font-mono uppercase mr-1.5">
                    {isCorrect ? 'Correct:' : 'Review:'}
                  </strong>
                  {q.explanation}
                </p>
              )}
            </fieldset>
          );
        })}

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs text-ink-muted">
            {answeredCount} of {questions.length} answered
          </span>

          {!submitted ? (
            <button
              type="submit"
              disabled={!allAnswered}
              className="notebook-btn px-4 py-1.5 bg-vermilion text-[#FAF7F2] text-xs font-semibold"
            >
              Check Quiz Answers
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRetake}
              className="notebook-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-paper-alt text-ink text-xs font-semibold"
            >
              <ResetIcon className="w-3.5 h-3.5" />
              <span>Retake Quiz</span>
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
