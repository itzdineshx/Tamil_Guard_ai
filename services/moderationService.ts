import type { ModerationResult } from '../types';

export async function analyzeTamilContent(text: string, signal?: AbortSignal): Promise<ModerationResult> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
    signal,
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
      ? body.error : `Analysis failed (${response.status}).`;
    throw new Error(message);
  }
  return body as ModerationResult;
}
