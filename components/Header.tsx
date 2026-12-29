
import React from 'react';
import { Page } from '../types';

interface HeaderProps {
  currentPage: Page;
  onToggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentPage, onToggleSidebar }) => {
  return (
    <header className="h-16 border-b border-white/5 bg-[#1F2121]/50 backdrop-blur-sm flex items-center justify-between px-4 lg:px-8 z-10">
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
          className="p-2 hover:bg-white/5 rounded-lg text-gray-400"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold capitalize text-white">
          {currentPage.toLowerCase().replace('_', ' ')}
        </h1>
      </div>

      <span className="text-xs text-gray-400 hidden sm:inline">AI assisted · human reviewed</span>
    </header>
  );
};

export default Header;
