import intro from './01-intro.json';
import variables from './02-variables.json';
import inputOutput from './03-input-output.json';
import operators from './04-operators.json';
import ifElse from './05-if-else.json';
import loops from './06-loops.json';
import arrays from './07-arrays.json';
import strings from './08-strings.json';
import functions from './09-functions.json';

// Ordered lesson sequence matching the syllabus sidebar
export const LESSONS = [
  intro,
  variables,
  inputOutput,
  operators,
  ifElse,
  loops,
  arrays,
  strings,
  functions,
];

export function getLessonById(id) {
  return LESSONS.find((lesson) => lesson.id === id) || LESSONS[0];
}
