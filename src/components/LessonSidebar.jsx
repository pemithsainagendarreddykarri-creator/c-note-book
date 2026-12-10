import { useState } from 'react';
import { CloseIcon, MenuIcon } from './Icons';
import StampBadge from './StampBadge';

/**
 * Ordered chapter index sidebar with mobile collapsible drawer and completion stamps.
 */
export default function LessonSidebar({
  lessons,
  activeLessonId,
  completedIds,
  onSelectLesson,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const completedCount = lessons.filter((l) => completedIds.includes(l.id)).length;

  const listContent = (
    <nav aria-label="C programming topics" className="space-y-1">
      <div className="px-3 py-2 border-b border-ink bg-paper-alt flex items-center justify-between">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider">
          Chapters
        </span>
        <span className="font-mono text-xs text-ink-muted">
          {completedCount}/{lessons.length}
        </span>
      </div>

      <ul className="divide-y divide-rule">
        {lessons.map((lesson) => {
          const isActive = lesson.id === activeLessonId;
          const isCompleted = completedIds.includes(lesson.id);

          return (
            <li key={lesson.id}>
              <button
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectLesson(lesson.id);
                  setMobileOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                  isActive
                    ? 'bg-ink text-paper font-semibold'
                    : 'bg-paper text-ink hover:bg-paper-alt'
                }`}
              >
                <div className="min-w-0 flex items-baseline gap-2">
                  <span
                    className={`font-mono text-xs ${
                      isActive ? 'text-paper/85' : 'text-ink-muted'
                    }`}
                  >
                    {lesson.number}
                  </span>
                  <span className="text-sm truncate">{lesson.title}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {lesson.status === 'stub' && !isCompleted && (
                    <span
                      className={`font-mono text-[10px] uppercase px-1 border ${
                        isActive
                          ? 'border-paper/40 text-paper/75'
                          : 'border-rule text-ink-muted'
                      }`}
                    >
                      Outline
                    </span>
                  )}
                  {isCompleted && <StampBadge label="Done" compact />}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  return (
    <>
      {/* Mobile Chapter Drawer Toggle */}
      <div className="lg:hidden mb-4">
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-lesson-drawer"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="notebook-btn w-full flex items-center justify-between px-3.5 py-2.5 bg-paper-alt text-ink text-sm font-semibold"
        >
          <span className="inline-flex items-center gap-2">
            {mobileOpen ? <CloseIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
            <span>
              Topics Index ({completedCount}/{lessons.length} completed)
            </span>
          </span>
          <span className="font-mono text-xs text-vermilion">
            {mobileOpen ? 'Close' : 'Browse'}
          </span>
        </button>

        {mobileOpen && (
          <div id="mobile-lesson-drawer" className="mt-2 notebook-card">
            {listContent}
          </div>
        )}
      </div>

      {/* Desktop Sticky Notebook Rail */}
      <aside className="hidden lg:block lg:col-span-3 sticky top-6 self-start notebook-card">
        {listContent}
      </aside>
    </>
  );
}
