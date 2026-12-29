import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { analyze, handleAnalyze, validateResult } from './moderate.mjs';
import { handler as netlifyHandler } from '../netlify/functions/analyze.mjs';

const valid = { hateScore: 72, emotion: 'Anger', severity: 'HIGH', confidence: 0.83, explanation: 'Potentially threatening language.', isFlagged: true };

test('validates the provider response and keeps untrusted extra fields out', () => {
  assert.deepEqual(validateResult({ ...valid, injected: 'ignored' }), valid);
  for (const bad of [{ ...valid, hateScore: -1 }, { ...valid, confidence: 2 }, { ...valid, severity: 'CRITICAL' }, { ...valid, explanation: '' }, { ...valid, isFlagged: 'yes' }]) {
    assert.throws(() => validateResult(bad), /Invalid analysis response/);
  }
});

test('requires server key rather than returning a fabricated safe result', async () => {
  await assert.rejects(analyze('வணக்கம்', { apiKey: '' }), { status: 503 });
});

test('passes text as a separate user message and parses the result', async () => {
  const result = await analyze('வணக்கம்', { apiKey: 'test-key', fetchImpl: async (_url, request) => {
    const payload = JSON.parse(request.body);
    assert.equal(request.headers.Authorization, 'Bearer test-key');
    assert.equal(payload.messages[1].content, 'வணக்கம்');
    return { ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(valid) } }] }) };
  } });
  assert.deepEqual(result, valid);
});

test('rejects malformed provider output without a verdict', async () => {
  await assert.rejects(analyze('வணக்கம்', { apiKey: 'test-key', fetchImpl: async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: '{}' } }] }) }) }), /Invalid analysis response/);
});

test('HTTP endpoint rejects empty text and returns missing-key error without a verdict', async () => {
  const server = createServer((req, res) => { void handleAnalyze(req, res, { apiKey: '' }); });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const url = `http://127.0.0.1:${server.address().port}/api/analyze`;
    const post = text => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
    const empty = await post('');
    assert.equal(empty.status, 400);
    assert.match((await empty.json()).error, /Enter between/);
    const missingKey = await post('வணக்கம்');
    assert.equal(missingKey.status, 503);
    assert.equal((await missingKey.json()).error, 'Set OPENROUTER_API_KEY on the server to enable analysis.');
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

test('serverless adapters return clear errors without a configured key', async () => {
  const headers = {};
  const response = { writeHead(status, newHeaders) { this.status = status; Object.assign(headers, newHeaders); }, end(body) { this.body = body; } };
  await handleAnalyze({ method: 'POST', body: { text: 'வணக்கம்' } }, response, { apiKey: '' });
  assert.equal(response.status, 503);
  assert.match(JSON.parse(response.body).error, /OPENROUTER_API_KEY/);
  const netlify = await netlifyHandler({ httpMethod: 'POST', body: JSON.stringify({ text: '' }) });
  assert.equal(netlify.statusCode, 400);
  assert.match(JSON.parse(netlify.body).error, /Enter between/);
});
