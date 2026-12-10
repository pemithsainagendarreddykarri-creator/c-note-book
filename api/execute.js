/**
 * Vercel Serverless Function: /api/execute
 * Proxies C code execution requests to Judge0 CE so API keys remain server-side.
 */

const MAX_CODE_BYTES = 16384; // 16 KB source limit
const MAX_STDIN_BYTES = 4096; // 4 KB stdin limit

// Simple in-memory rate limit store (resets per cold start)
const rateStore = new Map();

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip) {
  const maxRequests = Number(process.env.RATE_LIMIT_MAX || 20);
  const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS || 60000);
  const now = Date.now();

  const entry = rateStore.get(ip);
  if (!entry || now > entry.resetAt) {
    rateStore.set(ip, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function toBase64(text) {
  return Buffer.from(text || '', 'utf8').toString('base64');
}

function fromBase64(encoded) {
  if (!encoded) return '';
  return Buffer.from(encoded, 'base64').toString('utf8');
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed. Use POST.' }));
    return;
  }

  const clientIp = getClientIp(req);
  const limit = checkRateLimit(clientIp);
  if (!limit.allowed) {
    res.statusCode = 429;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    res.end(
      JSON.stringify({
        error: `Too many runs in a short time. Please wait ${limit.retryAfterSec}s and try again.`,
      })
    );
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Invalid JSON request body.' }));
    return;
  }

  const sourceCode = typeof body.source_code === 'string' ? body.source_code : '';
  const stdin = typeof body.stdin === 'string' ? body.stdin : '';

  if (!sourceCode.trim()) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Please write some C code before running.' }));
    return;
  }

  if (Buffer.byteLength(sourceCode, 'utf8') > MAX_CODE_BYTES) {
    res.statusCode = 413;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: `Code exceeds the ${MAX_CODE_BYTES / 1024} KB size limit.`,
      })
    );
    return;
  }

  if (Buffer.byteLength(stdin, 'utf8') > MAX_STDIN_BYTES) {
    res.statusCode = 413;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: `Standard input exceeds the ${MAX_STDIN_BYTES / 1024} KB limit.`,
      })
    );
    return;
  }

  const baseUrl = (process.env.JUDGE0_API_URL || 'https://ce.judge0.com').replace(/\/+$/, '');
  const apiKey = process.env.JUDGE0_API_KEY || '';
  const apiHost = process.env.JUDGE0_API_HOST || '';
  const languageId = Number(process.env.JUDGE0_LANGUAGE_ID || 50);

  const headers = {
    'Content-Type': 'application/json',
  };

  if (apiKey && apiHost) {
    headers['X-RapidAPI-Key'] = apiKey;
    headers['X-RapidAPI-Host'] = apiHost;
  } else if (apiKey) {
    headers['X-Auth-Token'] = apiKey;
  }

  try {
    const judgeResponse = await fetch(
      `${baseUrl}/submissions?base64_encoded=true&wait=true`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          language_id: languageId,
          source_code: toBase64(sourceCode),
          stdin: toBase64(stdin),
          compiler_options: '-Wall -Wextra -O2',
          cpu_time_limit: 2,
          wall_time_limit: 5,
        }),
      }
    );

    if (!judgeResponse.ok) {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: `Sandbox compiler returned HTTP ${judgeResponse.status}. Please try again shortly.`,
        })
      );
      return;
    }

    const result = await judgeResponse.json();

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        status: result.status || null,
        stdout: fromBase64(result.stdout),
        stderr: fromBase64(result.stderr),
        compile_output: fromBase64(result.compile_output),
        message: fromBase64(result.message),
        time: result.time || null,
        memory: result.memory || null,
      })
    );
  } catch {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: 'Could not reach the C sandbox server. Check your network and try again.',
      })
    );
  }
}
