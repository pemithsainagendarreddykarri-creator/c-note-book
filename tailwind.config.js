/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: ['class', '[data-theme="night"]'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--bg-paper)',
        'paper-alt': 'var(--bg-paper-alt)',
        ink: 'var(--text-ink)',
        'ink-muted': 'var(--text-muted)',
        vermilion: 'var(--accent-vermilion)',
        'code-bg': 'var(--code-bg)',
        'code-fg': 'var(--code-fg)',
        rule: 'var(--border-rule)',
      },
      fontFamily: {
        serif: ['Newsreader', 'Georgia', 'serif'],
        sans: ['"Source Sans 3"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        notebook: '3px 3px 0px 0px var(--shadow-ink)',
        'notebook-sm': '2px 2px 0px 0px var(--shadow-ink)',
      },
    },
  },
  plugins: [],
};
