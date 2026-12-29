import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Severity, type FlaggedItem } from '../types';

const Analytics: React.FC<{ items: FlaggedItem[] }> = ({ items }) => {
  const data = [Severity.LOW, Severity.MEDIUM, Severity.HIGH].map(name => ({ name, count: items.filter(item => item.severity === name).length }));
  const exportCsv = () => {
    const cell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
    const rows = [['id', 'timestamp', 'text', 'severity', 'hateScore', 'emotion', 'confidence', 'suggestedFlag', 'decision'], ...items.map(item => [item.id, item.timestamp, item.text, item.severity, item.result.hateScore, item.result.emotion, item.result.confidence, item.result.isFlagged, item.status])];
    const blob = new Blob([rows.map(row => row.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'tamilguard-review-export.csv'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <div className="space-y-7">
    <div className="flex flex-wrap justify-between gap-4 items-center"><div><h2 className="text-2xl font-bold">Local insights</h2><p className="text-gray-400 mt-1">Based on {items.length} saved analyses in this browser. These are not model accuracy measures.</p></div><button onClick={exportCsv} disabled={!items.length} className="px-5 py-3 rounded-xl bg-[#32B8C6] text-[#102224] font-bold disabled:opacity-50">Export CSV</button></div>
    <section className="bg-[#181A1A] p-6 rounded-2xl border border-white/10"><h3 className="font-bold mb-6">Severity distribution</h3>{items.length ? <div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid stroke="#333" vertical={false} /><XAxis dataKey="name" stroke="#aaa" /><YAxis allowDecimals={false} stroke="#aaa" /><Tooltip contentStyle={{ background: '#1F2121', borderColor: '#444' }} /><Bar dataKey="count" fill="#32B8C6" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div> : <p className="text-gray-400">No data to chart yet.</p>}</section>
    <section className="bg-[#181A1A] p-6 rounded-2xl border border-white/10"><h3 className="font-bold mb-4">Review decisions</h3><div className="flex flex-wrap gap-4 text-gray-300"><span>Pending: {items.filter(item => item.status === 'PENDING').length}</span><span>Approved: {items.filter(item => item.status === 'APPROVED').length}</span><span>Rejected: {items.filter(item => item.status === 'REJECTED').length}</span></div></section>
  </div>;
};
export default Analytics;
