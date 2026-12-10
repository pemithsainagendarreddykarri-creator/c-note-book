const STORAGE_KEY = 'c-notebook-completed-v1';
const QUIZ_STORAGE_KEY = 'c-notebook-quiz-scores-v1';

/**
 * Reads completed lesson IDs from localStorage safely.
 */
export function loadCompletedLessons() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Saves completed lesson IDs to localStorage safely.
 */
export function saveCompletedLessons(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Reads saved quiz scores map `{ [lessonId]: { score, total } }` from localStorage.
 */
export function loadQuizScores() {
  try {
    const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Saves quiz scores map to localStorage safely.
 */
export function saveQuizScores(scores) {
  try {
    localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
