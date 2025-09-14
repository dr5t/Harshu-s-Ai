import React from 'react';
import { GeminiIcon, TrashIcon } from './IconComponents';

interface HeaderProps {
  onClearChat: () => void;
}

const Header: React.FC<HeaderProps> = ({ onClearChat }) => {
  return (
    <header className="flex items-center justify-between p-4 bg-slate-900/80 backdrop-blur-sm border-b border-slate-700/50 shadow-lg sticky top-0 z-10">
      <div className="flex items-center">
        <GeminiIcon className="w-8 h-8 mr-3 text-indigo-400" />
        <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
          Harshu's Ai
        </h1>
      </div>
      <button
        onClick={onClearChat}
        className="flex items-center px-3 py-2 text-sm font-medium text-slate-300 bg-slate-800/50 border border-slate-700 rounded-lg hover:bg-slate-700/70 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
        aria-label="Clear chat history"
      >
        <TrashIcon className="w-4 h-4 mr-2" />
        Clear Chat
      </button>
    </header>
  );
};

export default Header;