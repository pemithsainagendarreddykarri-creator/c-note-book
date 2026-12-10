export const MAX_CODE_BYTES = 16384; // 16 KB limit matching /api/execute

/**
 * Sends C source code and optional stdin to the serverless proxy (/api/execute).
 * Never communicates with Judge0 directly from the browser.
 */
export async function executeCProgram({ sourceCode, stdin = '' }) {
  const byteLength = new TextEncoder().encode(sourceCode).length;
  if (byteLength > MAX_CODE_BYTES) {
    throw new Error(`Code is ${byteLength} bytes, which exceeds the ${MAX_CODE_BYTES / 1024} KB limit.`);
  }

  const response = await fetch('/api/execute', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      source_code: sourceCode,
      stdin,
    }),
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    throw new Error(`Server returned an unreadable response (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(data.error || `Execution failed with HTTP ${response.status}.`);
  }

  return data;
}
