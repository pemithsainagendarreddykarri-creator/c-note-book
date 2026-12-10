import errorCatalog from '../content/errors.json';
import { EXECUTION_STATES } from './compilerParser';

const GENERIC_FALLBACK = {
  id: 'unknown-error',
  matched: false,
  title: 'Unrecognized Compiler or Runtime Message',
  explanation:
    'This message does not match one of the beginner checklist patterns yet, so read the exact line number and raw message shown below.',
  likelyCause:
    'A syntax typo, type mismatch, or runtime mistake near the highlighted line (or the line immediately above it).',
  fix: 'Check the highlighted line for typos, missing punctuation (`;`, `)`, `}`), or mismatched variable types, then run again.',
};

/**
 * Matches a compiler message or execution failure against errors.json.
 * Returns a structured explanation object, or a clean generic fallback.
 */
export function matchErrorExplanation(rawText = '') {
  if (!rawText || typeof rawText !== 'string') {
    return { ...GENERIC_FALLBACK, raw: '' };
  }

  for (const entry of errorCatalog) {
    for (const patternStr of entry.patterns) {
      const regex = new RegExp(patternStr, 'i');
      if (regex.test(rawText)) {
        return {
          ...entry,
          matched: true,
          raw: rawText,
        };
      }
    }
  }

  return {
    ...GENERIC_FALLBACK,
    raw: rawText,
  };
}

/**
 * Builds the list of error/warning items with "What does this mean?" explanations
 * for the Playground error margin panel.
 */
export function buildExplainedErrors({ execState, result, requestError }) {
  if (requestError) {
    return [
      {
        key: 'request-error',
        line: null,
        column: null,
        severity: 'notice',
        rawMessage: requestError,
        explanation: {
          id: 'request-notice',
          matched: true,
          title: 'Sandbox Request Notice',
          explanation: requestError,
          likelyCause: 'Temporary network issue, empty editor, rate limit, or code size over 16 KB.',
          fix: 'Wait a few seconds or trim the program size, then click Run C again.',
        },
      },
    ];
  }

  if (!result) return [];

  const items = [];
  const diagnostics = result.diagnostics || [];

  // Deduplicate identical diagnostic messages on the same line
  const seen = new Set();
  for (let i = 0; i < diagnostics.length; i += 1) {
    const diag = diagnostics[i];
    const dedupeKey = `${diag.line ?? 'x'}:${diag.message}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    items.push({
      key: `diag-${i}-${dedupeKey}`,
      line: diag.line,
      column: diag.column,
      severity: diag.severity,
      rawMessage: diag.message,
      explanation: matchErrorExplanation(`${diag.raw || ''} ${diag.message}`),
    });
  }

  // Handle runtime crash (e.g. SIGSEGV) or infinite loop timeout
  if (execState === EXECUTION_STATES.RUNTIME_ERROR) {
    const runtimeRaw = result.stderr || result.statusLabel || 'Runtime Error';
    items.push({
      key: 'runtime-error',
      line: null,
      column: null,
      severity: 'runtime',
      rawMessage: runtimeRaw,
      explanation: matchErrorExplanation(`${result.statusLabel || ''} ${runtimeRaw}`),
    });
  } else if (execState === EXECUTION_STATES.TIMEOUT) {
    const timeoutRaw = result.stderr || result.statusLabel || 'Time Limit Exceeded';
    items.push({
      key: 'timeout-error',
      line: null,
      column: null,
      severity: 'timeout',
      rawMessage: timeoutRaw,
      explanation: matchErrorExplanation(`Time Limit Exceeded ${timeoutRaw}`),
    });
  }

  // Fallback if compilation failed without structured line diagnostics
  if (items.length === 0 && execState === EXECUTION_STATES.COMPILE_ERROR && result.compileOutput) {
    items.push({
      key: 'raw-compile-error',
      line: null,
      column: null,
      severity: 'error',
      rawMessage: result.compileOutput.trim(),
      explanation: matchErrorExplanation(result.compileOutput),
    });
  }

  return items;
}
