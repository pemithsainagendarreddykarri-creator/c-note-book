import { useEffect, useState } from 'react';
import HomePage from './components/HomePage';
import LessonSidebar from './components/LessonSidebar';
import LessonView from './components/LessonView';
import Playground from './components/Playground';
import { MoonIcon, SunIcon } from './components/Icons';
import { getLessonById, LESSONS } from './content/lessons';
import {
  loadCompletedLessons,
  loadQuizScores,
  saveCompletedLessons,
  saveQuizScores,
} from './utils/progressStorage';

function parseHashRoute() {
  const hash = window.location.hash || '#/';
  if (hash.startsWith('#/lessons/')) {
    const id = hash.replace('#/lessons/', '').trim();
    return { view: 'lesson', lessonId: getLessonById(id).id };
  }
  if (hash === '#/playground') {
    return { view: 'playground', lessonId: LESSONS[0].id };
  }
  return { view: 'home', lessonId: LESSONS[0].id };
}

export default function App() {
  const [route, setRoute] = useState(parseHashRoute);
  const [completedIds, setCompletedIds] = useState(loadCompletedLessons);
  const [quizScores, setQuizScores] = useState(loadQuizScores);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('c-notebook-theme') === 'night' ? 'night' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    function handleHashChange() {
      setRoute(parseHashRoute());
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('c-notebook-theme', theme);
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
  }, [theme]);

  useEffect(() => {
    saveCompletedLessons(completedIds);
  }, [completedIds]);

  useEffect(() => {
    saveQuizScores(quizScores);
  }, [quizScores]);

  function navigateTo(hash) {
    window.location.hash = hash;
    setRoute(parseHashRoute());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectLesson(id) {
    navigateTo(`#/lessons/${id}`);
  }

  function handleToggleComplete(id) {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleSaveQuizScore(lessonId, result) {
    setQuizScores((prev) => {
      const existing = prev[lessonId];
      const nextBest =
        !existing || result.score >= existing.score ? result : existing;
      return { ...prev, [lessonId]: nextBest };
    });
  }

  const activeIndex = LESSONS.findIndex((l) => l.id === route.lessonId);
  const activeLesson = LESSONS[activeIndex] || LESSONS[0];
  const prevLesson = activeIndex > 0 ? LESSONS[activeIndex - 1] : null;
  const nextLesson =
    activeIndex >= 0 && activeIndex < LESSONS.length - 1
      ? LESSONS[activeIndex + 1]
      : null;

  return (
    <div className="min-h-screen notebook-paper text-ink flex flex-col">
      {/* Keyboard Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-1.5 focus:bg-vermilion focus:text-[#FAF7F2] focus:font-mono focus:text-xs"
      >
        Skip to content
      </a>

      {/* Top Notebook Header */}
      <header className="border-b border-ink bg-paper/95">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('#/');
              }}
              className="font-serif text-xl sm:text-2xl font-bold tracking-tight hover:text-vermilion transition-colors"
            >
              C Notebook
            </a>
            <span className="hidden md:inline font-mono text-xs uppercase tracking-widest text-ink-muted border-l border-rule pl-3">
              Learn &amp; Run C
            </span>
          </div>

          <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigateTo('#/')}
              aria-current={route.view === 'home' ? 'page' : undefined}
              className={`px-2.5 py-1 text-xs font-mono font-semibold border transition-colors ${
                route.view === 'home'
                  ? 'border-ink bg-ink text-paper'
                  : 'border-transparent hover:border-rule text-ink'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleSelectLesson(activeLesson.id)}
              aria-current={route.view === 'lesson' ? 'page' : undefined}
              className={`px-2.5 py-1 text-xs font-mono font-semibold border transition-colors ${
                route.view === 'lesson'
                  ? 'border-ink bg-ink text-paper'
                  : 'border-transparent hover:border-rule text-ink'
              }`}
            >
              Lessons
            </button>
            <button
              type="button"
              onClick={() => navigateTo('#/playground')}
              aria-current={route.view === 'playground' ? 'page' : undefined}
              className={`px-2.5 py-1 text-xs font-mono font-semibold border transition-colors ${
                route.view === 'playground'
                  ? 'border-ink bg-ink text-paper'
                  : 'border-transparent hover:border-rule text-ink'
              }`}
            >
              Playground
            </button>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'night' : 'light'))}
              aria-label={
                theme === 'light' ? 'Switch to Night Study mode' : 'Switch to Paper mode'
              }
              className="notebook-btn inline-flex items-center gap-1.5 px-2.5 py-1 bg-paper-alt text-ink text-xs font-mono font-medium"
            >
              {theme === 'light' ? (
                <>
                  <MoonIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Night Study</span>
                </>
              ) : (
                <>
                  <SunIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Paper Mode</span>
                </>
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="main-content"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8"
      >
        {route.view === 'home' && (
          <HomePage
            lessons={LESSONS}
            completedIds={completedIds}
            quizScores={quizScores}
            onStartLearning={handleSelectLesson}
            onSelectLesson={handleSelectLesson}
            onOpenPlayground={() => navigateTo('#/playground')}
          />
        )}

        {route.view === 'lesson' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <LessonSidebar
              lessons={LESSONS}
              activeLessonId={activeLesson.id}
              completedIds={completedIds}
              onSelectLesson={handleSelectLesson}
            />
            <div className="lg:col-span-9 min-w-0">
              <LessonView
                lesson={activeLesson}
                prevLesson={prevLesson}
                nextLesson={nextLesson}
                isCompleted={completedIds.includes(activeLesson.id)}
                quizScore={quizScores[activeLesson.id]}
                onSaveQuizScore={handleSaveQuizScore}
                onToggleComplete={handleToggleComplete}
                onSelectLesson={handleSelectLesson}
                theme={theme}
              />
            </div>
          </div>
        )}

        {route.view === 'playground' && (
          <div className="space-y-6 animate-page-turn">
            <div className="border-b border-ink pb-4">
              <p className="font-mono text-xs uppercase tracking-widest text-vermilion font-semibold">
                Standalone Workbench
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">
                Compile &amp; Run C Programs
              </h2>
              <p className="text-ink-muted mt-1 max-w-2xl text-sm sm:text-base">
                Experiment freely with C programs, supply{' '}
                <code className="font-mono text-xs px-1 py-0.5 bg-paper-alt border border-rule">
                  scanf
                </code>{' '}
                values in Standard Input, and inspect plain-language error cards beside any
                compiler or runtime mistake.
              </p>
              <div className="h-[2px] w-24 bg-vermilion mt-3 animate-write-rule" />
            </div>

            <Playground theme={theme} />
          </div>
        )}
      </main>
    </div>
  );
}
