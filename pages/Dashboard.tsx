import React from 'react';
import { Page, Severity, type FlaggedItem } from '../types';

const Dashboard: React.FC<{ items: FlaggedItem[]; onNavigate: (page: Page) => void }> = ({ items, onNavigate }) => {
  const pending = items.filter(item => item.status === 'PENDING');
  const stats = [
    ['Analyzed locally', items.length],
    ['Pending review', pending.length],
    ['Approved', items.filter(item => item.status === 'APPROVED').length],
    ['Rejected', items.filter(item => item.status === 'REJECTED').length],
  ] as const;
  return <div className="space-y-7">
    <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-2xl font-bold">Review workspace</h2><p className="text-gray-400 mt-1">Counts reflect analyses saved in this browser only.</p></div><button onClick={() => onNavigate(Page.MODERATION)} className="bg-[#32B8C6] text-[#102224] font-bold px-5 py-3 rounded-xl">Analyze content</button></div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{stats.map(([label, value]) => <div key={label} className="bg-[#181A1A] rounded-2xl border border-white/10 p-5"><h3 className="text-sm text-gray-400">{label}</h3><div className="text-3xl font-bold mt-2">{value}</div></div>)}</div>
    <section className="bg-[#181A1A] rounded-2xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-5"><h3 className="text-lg font-bold">Recent analyses</h3><button onClick={() => onNavigate(Page.MODERATION)} className="text-[#32B8C6] hover:underline">Open review queue</button></div>
      {!items.length ? <p className="text-gray-400">No analyses yet. Start with a Tamil or Tanglish message.</p> : <div className="space-y-3">{items.slice(0, 8).map(item => <div key={item.id} className="bg-[#1F2121] rounded-xl p-4 flex flex-wrap justify-between gap-3"><span className="break-words max-w-2xl">{item.text}</span><span className={item.severity === Severity.HIGH ? 'text-red-300' : 'text-[#32B8C6]'}>{item.severity} · {item.status}</span></div>)}</div>}
    </section>
  </div>;
};
export default Dashboard;
