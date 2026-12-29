import { analyze, requireText } from '../../server/moderate.mjs';

// Netlify function. The redirect maps the browser's same-origin API path here.
export async function handler(event) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed.' }) };
  if (Buffer.byteLength(event.body || '', 'utf8') > 24_000) {
    return { statusCode: 413, headers, body: JSON.stringify({ error: 'Request is too large.' }) };
  }
  try {
    const result = await analyze(requireText(JSON.parse(event.body || '')));
    return { statusCode: 200, headers, body: JSON.stringify(result) };
  } catch (error) {
    const statusCode = error instanceof SyntaxError ? 400 : error?.status || 502;
    const message = error instanceof SyntaxError ? 'Invalid JSON request.' : error?.status ? error.message : 'Analysis failed. No verdict was recorded.';
    return { statusCode, headers, body: JSON.stringify({ error: message }) };
  }
}
