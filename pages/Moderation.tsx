import React, { useRef, useState } from 'react';
import { analyzeTamilContent } from '../services/moderationService';
import { Severity, type FlaggedItem, type ModerationResult } from '../types';

interface Props {
  items: FlaggedItem[];
  onAdd: (item: FlaggedItem) => void;
  onDecide: (id: string, status: FlaggedItem['status']) => void;
}

const Moderation: React.FC<Props> = ({ items, onAdd, onDecide }) => {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<ModerationResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);

  const handleAnalyze = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!inputText.trim() || loading) return;
    const id = ++requestId.current;
    const submitted = inputText.trim();
    setLoading(true); setError(''); setResult(null);
    try {
      const analysis = await analyzeTamilContent(submitted);
      if (id !== requestId.current) return;
      setResult(analysis);
      onAdd({ id: crypto.randomUUID(), text: submitted, timestamp: new Date().toISOString(), severity: analysis.severity, status: 'PENDING', result: analysis });
    } catch (cause) {
      if (id === requestId.current) setError(cause instanceof Error ? cause.message : 'Analysis failed.');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const current = items.find(item => result && item.result === result);
  const pending = items.filter(item => item.status === 'PENDING');
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold">Content review</h2>
        <p className="text-gray-400 mt-1">Analyze a Tamil or Tanglish message, then record a human decision. AI suggestions are not final decisions.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleAnalyze} className="bg-[#181A1A] p-6 rounded-3xl border border-white/10 space-y-5">
          <label htmlFor="review-text" className="block font-semibold">Message to review</label>
          <textarea id="review-text" maxLength={5000} required className="w-full h-56 bg-[#1F2121] border border-white/10 rounded-2xl p-5 text-white focus:outline-none focus:ring-2 focus:ring-[#32B8C6] resize-y" placeholder="இங்கே தமிழ் உரையை உள்ளிடவும்..." value={inputText} onChange={event => { setInputText(event.target.value); setResult(null); setError(''); }} />
          <div className="flex justify-between text-xs text-gray-400"><span>Text is sent to OpenRouter for analysis.</span><span>{inputText.length}/5000</span></div>
          <button disabled={loading || !inputText.trim()} className="w-full py-3 bg-[#32B8C6] hover:bg-[#2CA8B5] disabled:opacity-50 rounded-xl text-[#102224] font-bold">{loading ? 'Analyzing…' : 'Analyze message'}</button>
          {error && <p role="alert" className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">{error}</p>}
        </form>
        <section aria-live="polite" className="bg-[#181A1A] p-6 rounded-3xl border border-white/10">
          {!result ? <div className="h-full min-h-64 flex items-center justify-center text-center text-gray-400">{loading ? 'Waiting for provider response…' : 'The analysis will appear here after a successful request.'}</div> : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-bold">AI suggestion</h3>
                <span className={`px-3 py-1 rounded-lg border text-sm font-bold ${result.severity === Severity.HIGH ? 'text-red-300 border-red-500/30' : result.severity === Severity.MEDIUM ? 'text-yellow-300 border-yellow-500/30' : 'text-green-300 border-green-500/30'}`}>{result.severity}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#1F2121]"><div className="text-sm text-gray-400">Hate score</div><div className="text-2xl font-bold">{result.hateScore}%</div></div>
                <div className="p-4 rounded-xl bg-[#1F2121]"><div className="text-sm text-gray-400">Emotion</div><div className="text-xl font-bold break-words">{result.emotion}</div></div>
              </div>
              <p className="text-gray-300 leading-relaxed">{result.explanation}</p>
              <p className="text-sm text-gray-400">Confidence estimate: {Math.round(result.confidence * 100)}% · {result.isFlagged ? 'Suggested for review' : 'No flag suggested'}</p>
              {current && <div className="flex flex-wrap items-center gap-3">
                <button onClick={() => onDecide(current.id, 'APPROVED')} className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700">Approve content</button>
                <button onClick={() => onDecide(current.id, 'REJECTED')} className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700">Reject content</button>
                <span className="text-sm text-gray-400">Decision: {current.status.toLowerCase()}</span>
              </div>}
            </div>
          )}
        </section>
      </div>
      <section className="bg-[#181A1A] p-6 rounded-3xl border border-white/10">
        <h3 className="text-lg font-bold mb-4">Pending human review ({pending.length})</h3>
        {pending.length === 0 ? <p className="text-gray-400">No pending messages. Analyze content to create a review item.</p> : <div className="space-y-3">
          {pending.map(item => <div key={item.id} className="flex flex-wrap gap-4 items-center justify-between rounded-xl bg-[#1F2121] p-4">
            <div className="min-w-0 flex-1"><p className="break-words">{item.text}</p><p className="text-xs text-gray-400 mt-1">{item.severity} · {new Date(item.timestamp).toLocaleString()}</p></div>
            <div className="flex gap-2"><button onClick={() => onDecide(item.id, 'APPROVED')} className="px-3 py-2 bg-green-700 rounded-lg">Approve</button><button onClick={() => onDecide(item.id, 'REJECTED')} className="px-3 py-2 bg-red-700 rounded-lg">Reject</button></div>
          </div>)}
        </div>}
      </section>
    </div>
  );
};

export default Moderation;
