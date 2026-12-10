# C Notebook

An interactive, mobile-first C programming notebook where beginners read concise lessons, run real C programs in a sandboxed Judge0 CE compiler, and see plain-language **"What does this mean?"** explanations beside every error.

## Features
- **Interactive C Playground:** Lazy-loaded Monaco Editor with C syntax highlighting, `stdin` input for `scanf`, byte size limit (`16 KB`), loading states, and red-pen line highlights.
- **Error Explainer (`/src/content/errors.json`):** Maps common GCC compiler errors, warnings, segmentation faults, and infinite-loop timeouts to plain-language explanations, likely causes, and fixes.
- **Structured Lessons (`/src/content/lessons/`):** 9 ordered topics (`Intro`, `Variables`, `Input/Output`, `Operators`, `if-else`, `Loops`, `Arrays`, `Strings`, `Functions`) with worked examples, an embedded "Try it" editor, fix-the-bug Common Mistakes, and `localStorage` completion stamps.
- **Serverless Sandbox Proxy (`/api/execute.js`):** Keeps `JUDGE0_API_KEY` and `JUDGE0_API_URL` strictly server-side with basic per-IP rate limiting.

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Defaults work out of the box against the public `https://ce.judge0.com` instance. To use RapidAPI or a self-hosted Judge0 CE server, set:
   - `JUDGE0_API_URL` (e.g. `https://judge0-ce.p.rapidapi.com`)
   - `JUDGE0_API_KEY` (your RapidAPI or Judge0 auth key)
   - `JUDGE0_API_HOST` (only for RapidAPI, e.g. `judge0-ce.p.rapidapi.com`)

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`. Vite automatically mounts `/api/execute` locally using `api/execute.js`.

4. **Production build**
   ```bash
   npm run build
   ```

---

## How to Add a Lesson

1. Create a new JSON file in `src/content/lessons/`, e.g. `10-pointers.json`, using this structure:
   ```json
   {
     "id": "pointers",
     "number": "10",
     "title": "Pointers",
     "fullTitle": "Understanding Memory Addresses & Pointers",
     "status": "complete",
     "summary": "Short one-line chapter description.",
     "concepts": [
       { "heading": "Concept Title", "body": "Simple beginner explanation." }
     ],
     "marginNotes": [
       { "label": "Notebook Tip", "text": "Short handwritten-style callout." }
     ],
     "examples": [
       {
         "id": "ptr-ex-1",
         "figure": "Fig. 10.1",
         "title": "Example Title",
         "description": "What this example demonstrates.",
         "code": "#include <stdio.h>\n\nint main(void) {\n    return 0;\n}",
         "stdin": "",
         "expectedOutput": ""
       }
     ],
     "commonMistake": {
       "title": "Common Mistake Title",
       "note": "Explanation of the broken code.",
       "brokenCode": "#include <stdio.h>\nint main(void) { return 0; }",
       "stdin": "",
       "hint": "One-sentence hint to fix it."
     },
     "practiceQuestions": [
       {
         "id": "ptr-pq-1",
         "label": "Exercise 10.1",
         "title": "Exercise Title",
         "prompt": "What the student should implement.",
         "starterCode": "#include <stdio.h>\nint main(void) { return 0; }",
         "stdin": "",
         "expectedOutput": "",
         "hint": "Optional hint."
       }
     ],
     "quiz": [
       {
         "id": "ptr-q-1",
         "question": "Multiple-choice question?",
         "options": ["Option A", "Option B", "Option C", "Option D"],
         "answerIndex": 0,
         "explanation": "Why Option A is correct."
       }
     ]
   }
   ```
2. Import and append it to the `LESSONS` array in `src/content/lessons/index.js`.

---

## How to Add an Error Explanation

Open `src/content/errors.json` and add an entry (order matters—place more specific patterns before general ones):

```json
{
  "id": "division-by-zero",
  "title": "Division by Zero",
  "patterns": [
    "division by zero",
    "floating point exception"
  ],
  "explanation": "Your program tried to divide a number by 0, which is mathematically undefined.",
  "likelyCause": "A denominator variable was initialized to 0 or became 0 before `/` or `%`.",
  "fix": "Check that the divisor is not 0 with an `if (divisor != 0)` guard before dividing."
}
```

Each entry in `patterns` is matched case-insensitively as a regular expression against GCC compiler output and runtime messages.

---

## Deployment

### Option A: Deploy on Vercel (Recommended — zero-config with `/api/execute.js`)
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. In the [Vercel Dashboard](https://vercel.com/new), import the repository (Framework Preset: **Vite**).
3. Under **Environment Variables**, add:
   - `JUDGE0_API_URL` (`https://ce.judge0.com` or your RapidAPI URL)
   - `JUDGE0_API_KEY` (if required)
   - `JUDGE0_API_HOST` (if using RapidAPI)
   - `RATE_LIMIT_MAX` (e.g. `20`) and `RATE_LIMIT_WINDOW_MS` (e.g. `60000`)
4. Click **Deploy**. Vercel builds the Vite frontend and automatically deploys `api/execute.js` as a serverless function at `/api/execute`.

Or deploy directly via CLI:
```bash
npm i -g vercel
vercel --prod
```

### Option B: Deploy on Netlify
1. Wrap `api/execute.js` in a Netlify Function at `netlify/functions/execute.js` (translating `event.httpMethod`, `event.body`, and `event.headers` to return `{ statusCode, headers, body }`), and add a `netlify.toml` redirect from `/api/execute` to `/.netlify/functions/execute`.
2. Connect the repository in Netlify with build command `npm run build` and publish directory `dist`.
3. Add the same `JUDGE0_*` environment variables in Netlify Site Settings.

### Option C: Static Hosting on GitHub Pages
Because GitHub Pages serves static files without Node serverless routes, build with your repository base path (`VITE_BASE_PATH=/c-note-book/`), optionally point `VITE_EXECUTE_URL` to a Vercel-hosted `/api/execute` endpoint (or set `VITE_PUBLIC_JUDGE0_FALLBACK=true` for the keyless `ce.judge0.com` sandbox), and publish `dist/` to the `gh-pages` branch.
