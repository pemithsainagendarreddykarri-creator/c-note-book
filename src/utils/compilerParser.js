/**
 * Parses GCC compiler diagnostics and classifies Judge0 CE execution results
 * into clean Phase 1 UI states.
 */

export const EXECUTION_STATES = {
  IDLE: 'idle',
  COMPILING: 'compiling',
  SUCCESS: 'success',
  COMPILE_ERROR: 'compile_error',
  RUNTIME_ERROR: 'runtime_error',
  TIMEOUT: 'timeout',
  EMPTY_OUTPUT: 'empty_output',
  NETWORK_ERROR: 'network_error',
};

/**
 * Extracts individual line-based diagnostics from GCC compile_output.
 * Example GCC line:
 *   main.c:4:18: error: expected ';' before 'return'
 */
export function parseCompilerDiagnostics(compileOutput = '') {
  if (!compileOutput || typeof compileOutput !== 'string') {
    return [];
  }

  const lines = compileOutput.split(/\r?\n/);
  const diagnostics = [];
  const pattern = /^[^:\s]+\.c:(\d+):(\d+):\s*(fatal error|error|warning|note):\s*(.+)$/i;

  for (const rawLine of lines) {
    const match = rawLine.match(pattern);
    if (match) {
      const severity = match[3].toLowerCase();
      // Skip secondary "note:" lines from becoming standalone error markers,
      // but keep errors, fatal errors, and warnings.
      if (severity === 'note') continue;

      diagnostics.push({
        line: Number(match[1]),
        column: Number(match[2]),
        severity: severity.includes('error') ? 'error' : 'warning',
        message: match[4].trim(),
        raw: rawLine.trim(),
      });
    }
  }

  // Fallback: if GCC emitted an error without :col: (rare linker or preprocessor line)
  if (diagnostics.length === 0 && compileOutput.trim()) {
    const lineOnlyMatch = compileOutput.match(/:(\d+):\s*(?:error|warning):\s*(.+)/i);
    diagnostics.push({
      line: lineOnlyMatch ? Number(lineOnlyMatch[1]) : null,
      column: 1,
      severity: 'error',
      message: lineOnlyMatch ? lineOnlyMatch[2].trim() : compileOutput.trim().split('\n')[0],
      raw: compileOutput.trim(),
    });
  }

  return diagnostics;
}

/**
 * Maps Judge0 status IDs & outputs to one of the playground execution states.
 * Judge0 CE status IDs:
 *   3 = Accepted
 *   5 = Time Limit Exceeded
 *   6 = Compilation Error
 *   7..12 = Runtime Errors (SIGSEGV=11, SIGFPE=8, SIGABRT=6, NZEC=11/12, etc.)
 *   13 = Internal Error
 *   14 = Exec Format Error
 */
export function classifyExecutionResult(result) {
  const statusId = result?.status?.id;
  const statusDesc = result?.status?.description || '';
  const stdout = result?.stdout || '';
  const stderr = result?.stderr || '';
  const compileOutput = result?.compile_output || '';
  const message = result?.message || '';
  const diagnostics = parseCompilerDiagnostics(compileOutput);

  if (statusId === 6) {
    return {
      state: EXECUTION_STATES.COMPILE_ERROR,
      title: 'Compilation Error',
      statusLabel: statusDesc || 'Compilation Error',
      stdout,
      stderr,
      compileOutput,
      diagnostics,
      time: result?.time,
      memory: result?.memory,
    };
  }

  if (statusId === 5) {
    return {
      state: EXECUTION_STATES.TIMEOUT,
      title: 'Time Limit Exceeded (Possible Infinite Loop)',
      statusLabel: statusDesc || 'Time Limit Exceeded',
      stdout,
      stderr: stderr || 'Program stopped after exceeding the 2-second CPU limit.',
      compileOutput,
      diagnostics,
      time: result?.time,
      memory: result?.memory,
    };
  }

  if (statusId >= 7 && statusId <= 14) {
    return {
      state: EXECUTION_STATES.RUNTIME_ERROR,
      title: statusDesc || 'Runtime Error',
      statusLabel: statusDesc || 'Runtime Error',
      stdout,
      stderr: stderr || message || statusDesc || 'Program crashed during execution.',
      compileOutput,
      diagnostics,
      time: result?.time,
      memory: result?.memory,
    };
  }

  if (statusId === 3) {
    if (!stdout && !stderr) {
      return {
        state: EXECUTION_STATES.EMPTY_OUTPUT,
        title: 'Program Finished (No Output)',
        statusLabel: 'Accepted (0 bytes printed)',
        stdout: '',
        stderr: '',
        compileOutput,
        diagnostics,
        time: result?.time,
        memory: result?.memory,
      };
    }

    return {
      state: EXECUTION_STATES.SUCCESS,
      title: 'Program Output',
      statusLabel: 'Compiled & Ran',
      stdout,
      stderr,
      compileOutput,
      diagnostics,
      time: result?.time,
      memory: result?.memory,
    };
  }

  return {
    state: EXECUTION_STATES.RUNTIME_ERROR,
    title: statusDesc || 'Execution Notice',
    statusLabel: statusDesc || 'Unknown Status',
    stdout,
    stderr: stderr || message || compileOutput || 'Unexpected response from sandbox.',
    compileOutput,
    diagnostics,
    time: result?.time,
    memory: result?.memory,
  };
}
