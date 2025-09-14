import React from 'react';
import { ModelIcon } from './IconComponents';

const LoadingIndicator: React.FC = () => {
  return (
    <div className="my-4 flex items-end justify-start">
       <div className="flex-shrink-0">
         <ModelIcon className="w-8 h-8 p-1.5 rounded-full bg-slate-800 text-slate-400" />
       </div>
       <div className="px-4 py-3 rounded-2xl bg-slate-700 text-slate-200 rounded-bl-none ml-2 flex items-center space-x-2">
         <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
         <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
         <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse"></div>
       </div>
    </div>
  );
};

export default LoadingIndicator;