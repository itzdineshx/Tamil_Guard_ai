
import React, { useEffect, useState } from 'react';
import { Page, type FlaggedItem } from './types';
import Dashboard from './pages/Dashboard';
import Moderation from './pages/Moderation';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

const Analytics = React.lazy(() => import('./pages/Analytics'));

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.innerWidth >= 768);
  const [items, setItems] = useState<FlaggedItem[]>(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem('tamilguard-reviews-v1') || '[]');
      return Array.isArray(value) ? value.filter((item): item is FlaggedItem =>
        item !== null && typeof item === 'object' && typeof item.id === 'string' &&
        typeof item.text === 'string' && typeof item.timestamp === 'string' &&
        ['PENDING', 'APPROVED', 'REJECTED'].includes(item.status) &&
        item.result && typeof item.result === 'object') : [];
    } catch { return []; }
  });
  useEffect(() => {
    try { localStorage.setItem('tamilguard-reviews-v1', JSON.stringify(items)); } catch { /* storage unavailable */ }
  }, [items]);
  const addItem = (item: FlaggedItem) => setItems(previous => [item, ...previous]);
  const decide = (id: string, status: FlaggedItem['status']) =>
    setItems(previous => previous.map(item => item.id === id ? { ...item, status } : item));

  const renderPage = () => {
    switch (currentPage) {
      case Page.DASHBOARD:
        return <Dashboard items={items} onNavigate={setCurrentPage} />;
      case Page.MODERATION:
        return <Moderation items={items} onAdd={addItem} onDecide={decide} />;
      case Page.ANALYTICS:
        return <React.Suspense fallback={<p className="text-gray-400">Loading analytics…</p>}><Analytics items={items} /></React.Suspense>;
      default:
        return <Dashboard items={items} onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#1F2121] text-[#F5F5F5]">
      <Sidebar 
        currentPage={currentPage} 
        onPageChange={setCurrentPage} 
        isOpen={isSidebarOpen} 
      />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Header 
          currentPage={currentPage} 
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
        />
        <main className="flex-1 p-6 lg:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;
