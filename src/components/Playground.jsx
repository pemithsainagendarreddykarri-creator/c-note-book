import { useMemo, useRef, useState } from 'react';
import CodeEditor from './CodeEditor';
import ErrorCard from './ErrorCard';
import { AlertPenIcon, PlayIcon, ResetIcon } from './Icons';
import { executeCProgram, MAX_CODE_BYTES } from '../services/executeCode';
import { classifyExecutionResult, EXECUTION_STATES } from '../utils/compilerParser';
import { buildExplainedErrors } from '../utils/errorExplainer';

export const DEFAULT_C_PROGRAM = `#include <stdio.h>

int main(void) {
    printf("Hello, World!\\n");
    return 0;
}
`;

export default function Playground({
  initialCode = DEFAULT_C_PROGRAM,
  initialStdin = '',
  figureLabel = 'Fig. 1.1',
  caption = 'Interactive C Sandbox (GCC via Judge0 CE)',
  theme = 'light',
}) {
  const [code, setCode] = useState(initialCode);
  const [stdin, setStdin] = useState(initialStdin);
  const [execState, setExecState] = useState(EXECUTION_STATES.IDLE);
  const [result, setResult] = useState(null);
  const [requestError, setRequestError] = useState('');
  const [jumpToRequest, setJumpToRequest] = useState(null);

  // Keep a ref to latest code/stdin so Ctrl+Enter inside Monaco always runs current values.
  const latestRef = useRef({ code, stdin });
  latestRef.current = { code, stdin };

  const codeBytes = useMemo(() => new TextEncoder().encode(code).length, [code]);
  const isOverLimit = codeBytes > MAX_CODE_BYTES;
  const isRunning = execState === EXECUTION_STATES.COMPILING;

  async function handleRun() {
    const currentCode = latestRef.current.code;
    const currentStdin = latestRef.current.stdin;
    const currentBytes = new TextEncoder().encode(currentCode).length;

    if (!currentCode.trim()) {
      setExecState(EXECUTION_STATES.NETWORK_ERROR);
      setRequestError('The editor is empty. Write a C program before clicking Run.');
      setResult(null);
      return;
    }

    if (currentBytes > MAX_CODE_BYTES) {
      setExecState(EXECUTION_STATES.NETWORK_ERROR);
      setRequestError(`Code size (${currentBytes} B) exceeds the ${MAX_CODE_BYTES} B limit.`);
      setResult(null);
      return;
    }

    setExecState(EXECUTION_STATES.COMPILING);
    setRequestError('');

    try {
      const raw = await executeCProgram({
        sourceCode: currentCode,
        stdin: currentStdin,
      });
      const classified = classifyExecutionResult(raw);
      setResult(classified);
      setExecState(classified.state);
    } catch (err) {
      setResult(null);
      setExecState(EXECUTION_STATES.NETWORK_ERROR);
      setRequestError(err.message || 'Failed to run program.');
    }
  }

  function handleReset() {
    setCode(initialCode);
    setStdin(initialStdin);
    setExecState(EXECUTION_STATES.IDLE);
    setResult(null);
    setRequestError('');
  }

  const diagnostics = result?.diagnostics || [];
  const explainedErrors = useMemo(
    () => buildExplainedErrors({ execState, result, requestError }),
    [execState, result, requestError]
  );

  function handleJumpToLine(line) {
    setJumpToRequest({ line, tick: Date.now() });
  }

  return (
    <section aria-label="C Code Playground" className="space-y-4">
      {/* Asymmetric Workbench: Editor left (7 cols), Input + Output + Errors right (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Code Editor Sheet */}
        <div className="lg:col-span-7 notebook-card">
          <div className="px-4 py-2.5 border-b border-ink bg-paper-alt flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider px-1.5 py-0.5 border border-ink bg-paper">
                {figureLabel}
              </span>
              <span className="font-mono text-xs text-ink-muted">main.c</span>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`font-mono text-xs ${
                  isOverLimit ? 'text-vermilion font-semibold' : 'text-ink-muted'
                }`}
                aria-live="polite"
              >
                {codeBytes.toLocaleString()} / {MAX_CODE_BYTES.toLocaleString()} B
              </span>

              <button
                type="button"
                onClick={handleReset}
                disabled={isRunning}
                className="notebook-btn inline-flex items-center gap-1.5 px-2.5 py-1 bg-paper text-ink text-xs font-semibold"
              >
                <ResetIcon className="w-3.5 h-3.5" />
                Reset
              </button>

              <button
                type="button"
                onClick={handleRun}
                disabled={isRunning || isOverLimit}
                className="notebook-btn inline-flex items-center gap-1.5 px-3.5 py-1 bg-vermilion text-[#FAF7F2] text-xs font-semibold tracking-wide"
              >
                <PlayIcon className="w-3.5 h-3.5" />
                {isRunning ? 'Compiling...' : 'Run C'}
              </button>
            </div>
          </div>

          <CodeEditor
            value={code}
            onChange={setCode}
            diagnostics={diagnostics}
            theme={theme}
            onRunShortcut={handleRun}
            jumpToRequest={jumpToRequest}
            height="360px"
          />

          <div className="px-4 py-2 border-t border-ink bg-paper-alt flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span>{caption}</span>
            <span className="font-mono">Shortcut: Ctrl + Enter</span>
          </div>
        </div>

        {/* Right: Stdin, Output Panel, and Red-Pen Error Panel */}
        <div className="lg:col-span-5 space-y-4">
          {/* Standard Input (stdin) for scanf */}
          <div className="notebook-card">
            <label
              htmlFor="playground-stdin"
              className="block px-3.5 py-2 border-b border-ink bg-paper-alt text-xs font-mono font-semibold uppercase tracking-wider"
            >
              Standard Input (stdin for scanf)
            </label>
            <textarea
              id="playground-stdin"
              rows={2}
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              placeholder="Optional input values, e.g. 42 or John 19"
              className="w-full p-3 bg-paper text-ink font-mono text-sm focus:outline-none focus:ring-2 focus:ring-vermilion/60 resize-y"
            />
          </div>

          {/* Output Panel */}
          <div className="notebook-card overflow-hidden">
            <div className="px-3.5 py-2 border-b border-ink bg-paper-alt flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider">
                Output Panel
              </span>
              <span className="font-mono text-xs text-ink-muted" aria-live="polite">
                {execState === EXECUTION_STATES.IDLE && 'Ready'}
                {execState === EXECUTION_STATES.COMPILING && 'Compiling & running...'}
                {execState === EXECUTION_STATES.SUCCESS &&
                  `Finished${result?.time ? ` in ${result.time}s` : ''}`}
                {execState === EXECUTION_STATES.EMPTY_OUTPUT && 'No output printed'}
                {execState === EXECUTION_STATES.COMPILE_ERROR && 'Build failed'}
                {execState === EXECUTION_STATES.RUNTIME_ERROR && 'Runtime crash'}
                {execState === EXECUTION_STATES.TIMEOUT && 'Timed out'}
                {execState === EXECUTION_STATES.NETWORK_ERROR && 'Request blocked'}
              </span>
            </div>

            <div className="bg-code-bg text-code-fg p-3.5 font-mono text-sm min-h-[128px] max-h-[240px] overflow-auto whitespace-pre-wrap">
              {isRunning && (
                <div className="flex items-center gap-2 text-code-fg/80">
                  <span className="inline-block w-2 h-2 bg-vermilion animate-pulse" />
                  <span>Compiling with GCC and running in sandbox...</span>
                </div>
              )}

              {!isRunning && execState === EXECUTION_STATES.IDLE && (
                <span className="text-code-fg/55">
                  Click &ldquo;Run C&rdquo; to compile and inspect program output.
                </span>
              )}

              {!isRunning && execState === EXECUTION_STATES.EMPTY_OUTPUT && (
                <span className="text-code-fg/70 italic">
                  Program compiled and exited normally, but printed nothing to stdout. Add a
                  printf(...) statement to see output here.
                </span>
              )}

              {!isRunning &&
                (execState === EXECUTION_STATES.SUCCESS ||
                  execState === EXECUTION_STATES.RUNTIME_ERROR ||
                  execState === EXECUTION_STATES.TIMEOUT) &&
                (result?.stdout ? (
                  <span>{result.stdout}</span>
                ) : (
                  <span className="text-code-fg/55 italic">
                    {execState === EXECUTION_STATES.SUCCESS
                      ? '(no stdout)'
                      : 'No standard output produced before termination.'}
                  </span>
                ))}

              {!isRunning &&
                (execState === EXECUTION_STATES.COMPILE_ERROR ||
                  execState === EXECUTION_STATES.NETWORK_ERROR) && (
                  <span className="text-code-fg/55 italic">
                    Program did not produce output. Check the error margin below.
                  </span>
                )}
            </div>
          </div>

          {/* Error Explainer Margin Panel (Teacher's Red-Pen Correction) */}
          {explainedErrors.length > 0 && !isRunning && (
            <section
              aria-label="Compiler and runtime error explanations"
              role="alert"
              className="border border-vermilion bg-[var(--red-pen-bg)] p-3.5 shadow-[3px_3px_0px_0px_#D9432B] space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-vermilion font-serif font-semibold text-base border-b border-vermilion/30 pb-1.5">
                <div className="flex items-center gap-2">
                  <AlertPenIcon className="w-4 h-4 shrink-0" />
                  <span>
                    {requestError
                      ? 'Execution Notice'
                      : execState === EXECUTION_STATES.SUCCESS ||
                          execState === EXECUTION_STATES.EMPTY_OUTPUT
                        ? 'Compiler Margin Notes (Warnings)'
                        : result?.title || 'Compiler / Runtime Diagnostics'}
                  </span>
                </div>
                <span className="font-mono text-xs">
                  {explainedErrors.length} {explainedErrors.length === 1 ? 'note' : 'notes'}
                </span>
              </div>

              <div className="space-y-3">
                {explainedErrors.map((item) => (
                  <ErrorCard
                    key={item.key}
                    item={item}
                    onJumpToLine={handleJumpToLine}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </section>
  );
}
