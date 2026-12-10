import { lazy, Suspense, useEffect, useRef } from 'react';

// Lazy-load Monaco Editor so mobile first-paint stays fast on slow networks.
const LazyMonacoEditor = lazy(() => import('@monaco-editor/react'));

function EditorFallback({ value, onChange, label }) {
  return (
    <div className="flex flex-col h-full min-h-[280px] bg-code-bg text-code-fg">
      <div className="px-3 py-1.5 text-xs font-mono border-b border-white/15 text-code-fg/75 flex items-center justify-between">
        <span>Loading C editor... (basic editor ready below)</span>
      </div>
      <textarea
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        className="flex-1 w-full p-3 bg-code-bg text-code-fg font-mono text-sm leading-relaxed resize-none focus:outline-none"
      />
    </div>
  );
}

/**
 * C code editor backed by lazy-loaded Monaco Editor.
 * Highlights faulty lines from compiler diagnostics using red-pen decorations.
 */
export default function CodeEditor({
  value,
  onChange,
  diagnostics = [],
  theme = 'light',
  label = 'C source code editor',
  height = '340px',
  onRunShortcut,
  jumpToRequest = null,
}) {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const decorationsRef = useRef([]);

  function handleBeforeMount(monaco) {
    monaco.editor.defineTheme('notebook-ink', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '9B9488', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'F07B67' },
        { token: 'string', foreground: 'C9D8A2' },
        { token: 'number', foreground: 'E6BE7A' },
        { token: 'type', foreground: '9BC4D4' },
      ],
      colors: {
        'editor.background': '#1A1A1A',
        'editor.foreground': '#F4EFE6',
        'editorLineNumber.foreground': '#7A7368',
        'editorLineNumber.activeForeground': '#F4EFE6',
        'editor.lineHighlightBackground': '#252320',
        'editorCursor.foreground': '#D9432B',
        'editor.selectionBackground': '#3D3730',
        'editorGutter.background': '#151412',
      },
    });

    monaco.editor.defineTheme('notebook-night', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '8C857A', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'F28B79' },
        { token: 'string', foreground: 'C9D8A2' },
        { token: 'number', foreground: 'E6BE7A' },
      ],
      colors: {
        'editor.background': '#0F0E0D',
        'editor.foreground': '#F4EFE6',
        'editorLineNumber.foreground': '#69635A',
        'editorLineNumber.activeForeground': '#F4EFE6',
        'editor.lineHighlightBackground': '#1A1816',
        'editorCursor.foreground': '#E85D47',
        'editor.selectionBackground': '#332E28',
        'editorGutter.background': '#0B0A09',
      },
    });
  }

  function handleEditorMount(editor, monaco) {
    editorRef.current = editor;
    monacoRef.current = monaco;

    if (onRunShortcut) {
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
        onRunShortcut();
      });
    }
  }

  // Apply red-pen line & squiggle decorations whenever compiler diagnostics update.
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;

    const model = editor.getModel();
    if (!model) return;

    const lineCount = model.getLineCount();
    const newDecorations = diagnostics
      .filter((d) => Number.isInteger(d.line) && d.line >= 1 && d.line <= lineCount)
      .map((d) => {
        const lineLength = model.getLineLength(d.line);
        const startCol = Math.min(Math.max(1, d.column || 1), Math.max(1, lineLength));
        const endCol = Math.max(startCol + 1, lineLength + 1);

        return [
          {
            range: new monaco.Range(d.line, 1, d.line, 1),
            options: {
              isWholeLine: true,
              className: 'monaco-red-pen-line',
              glyphMarginClassName: 'monaco-red-pen-glyph',
              glyphMarginHoverMessage: { value: `Line ${d.line}: ${d.message}` },
            },
          },
          {
            range: new monaco.Range(d.line, startCol, d.line, endCol),
            options: {
              inlineClassName: 'monaco-red-pen-squiggle',
              hoverMessage: { value: d.message },
            },
          },
        ];
      })
      .flat();

    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations);
  }, [diagnostics, value]);

  // Scroll & focus the editor when the student clicks "Jump to line" on an error card.
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !jumpToRequest?.line) return;
    editor.revealLineInCenter(jumpToRequest.line);
    editor.setPosition({ lineNumber: jumpToRequest.line, column: 1 });
    editor.focus();
  }, [jumpToRequest]);

  return (
    <div className="w-full overflow-hidden bg-code-bg" style={{ minHeight: height }}>
      <Suspense fallback={<EditorFallback value={value} onChange={onChange} label={label} />}>
        <LazyMonacoEditor
          height={height}
          defaultLanguage="c"
          language="c"
          value={value}
          onChange={(nextValue) => onChange(nextValue ?? '')}
          beforeMount={handleBeforeMount}
          onMount={handleEditorMount}
          theme={theme === 'night' ? 'notebook-night' : 'notebook-ink'}
          options={{
            fontFamily: '"JetBrains Mono", ui-monospace, monospace',
            fontSize: 14,
            lineHeight: 22,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            glyphMargin: true,
            lineNumbersMinChars: 3,
            padding: { top: 12, bottom: 12 },
            tabSize: 4,
            automaticLayout: true,
            ariaLabel: label,
          }}
        />
      </Suspense>
    </div>
  );
}
