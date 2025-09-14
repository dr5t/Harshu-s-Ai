import React from 'react';
import { ModelIcon } from './IconComponents';

const TypingIndicator: React.FC = () => {
  return (
    <div className="my-4 flex items-end justify-start">
       <div className="flex-shrink-0">
         <ModelIcon className="w-8 h-8 p-1.5 rounded-full bg-slate-800 text-slate-400" />
       </div>
       <div className="px-4 py-3 rounded-2xl bg-slate-700 text-slate-300 rounded-bl-none ml-2">
         <p className="italic animate-pulse">Harshu's Ai is typing...</p>
       </div>
    </div>
  );
};

export default TypingIndicator;