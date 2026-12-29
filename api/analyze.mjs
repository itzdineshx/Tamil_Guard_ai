import { handleAnalyze } from '../server/moderate.mjs';

// Vercel Node function. Configure OPENROUTER_API_KEY in project environment variables.
export default function handler(req, res) {
  return handleAnalyze(req, res);
}
