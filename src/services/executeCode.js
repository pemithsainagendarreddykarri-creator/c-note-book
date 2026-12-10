export const MAX_CODE_BYTES = 16384; // 16 KB limit matching /api/execute

function encodeBase64(text = '') {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeBase64(encoded = '') {
  if (!encoded) return '';
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Fallback to the keyless public Judge0 CE sandbox ONLY when hosted on a static
 * origin (such as GitHub Pages) where no /api/execute serverless proxy exists.
 */
async function executeViaPublicJudge0({ sourceCode, stdin }) {
  const response = await fetch(
    'https://ce.judge0.com/submissions?base64_encoded=true&wait=true',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language_id: 50,
        source_code: encodeBase64(sourceCode),
        stdin: encodeBase64(stdin),
        compiler_options: '-Wall -Wextra -O2',
        cpu_time_limit: 2,
        wall_time_limit: 5,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Public sandbox returned HTTP ${response.status}. Please try again shortly.`);
  }

  const result = await response.json();
  return {
    status: result.status || null,
    stdout: decodeBase64(result.stdout),
    stderr: decodeBase64(result.stderr),
    compile_output: decodeBase64(result.compile_output),
    message: decodeBase64(result.message),
    time: result.time || null,
    memory: result.memory || null,
  };
}

/**
 * Sends C source code and optional stdin to the serverless proxy (/api/execute).
 * Uses VITE_EXECUTE_URL if configured, and falls back to public keyless Judge0 CE
 * when built for static hosting (GitHub Pages) where /api/execute is absent.
 */
export async function executeCProgram({ sourceCode, stdin = '' }) {
  const byteLength = new TextEncoder().encode(sourceCode).length;
  if (byteLength > MAX_CODE_BYTES) {
    throw new Error(
      `Code is ${byteLength} bytes, which exceeds the ${MAX_CODE_BYTES / 1024} KB limit.`
    );
  }

  const endpoint = import.meta.env.VITE_EXECUTE_URL || '/api/execute';
  const allowPublicFallback = import.meta.env.VITE_PUBLIC_JUDGE0_FALLBACK === 'true';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      source_code: sourceCode,
      stdin,
    }),
  });

  if (
    allowPublicFallback &&
    (response.status === 404 || response.status === 405)
  ) {
    return executeViaPublicJudge0({ sourceCode, stdin });
  }

  let data = {};
  try {
    data = await response.json();
  } catch {
    if (allowPublicFallback) {
      return executeViaPublicJudge0({ sourceCode, stdin });
    }
    throw new Error(`Server returned an unreadable response (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(data.error || `Execution failed with HTTP ${response.status}.`);
  }

  return data;
}
