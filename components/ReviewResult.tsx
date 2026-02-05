import React from 'react';
import ReactMarkdown from 'react-markdown';
import { LoadingState } from '../types';

interface ReviewResultProps {
  content: string;
  status: LoadingState;
}

export const ReviewResult: React.FC<ReviewResultProps> = ({ content, status }) => {
  if (status === LoadingState.IDLE) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center border-2 border-dashed border-slate-700 rounded-lg bg-slate-800/30">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 opacity-50">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
          <polyline points="10 9 9 9 8 9"></polyline>
        </svg>
        <p className="text-lg font-medium">Ready for Review</p>
        <p className="text-sm mt-2">Submit your code and a specific request to get a Senior Maintainer's analysis.</p>
      </div>
    );
  }

  if (status === LoadingState.LOADING) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 space-y-4">
        <div className="relative w-16 h-16">
          <div className="absolute top-0 left-0 w-full h-full border-4 border-slate-700 rounded-full"></div>
          <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <p className="text-indigo-400 font-mono animate-pulse">Analyzing dependencies and context...</p>
      </div>
    );
  }

  if (status === LoadingState.ERROR) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-red-400 p-8 text-center border border-red-900/50 bg-red-900/10 rounded-lg">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-4">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <p className="text-lg font-bold">Review Failed</p>
        <p className="text-sm mt-2">{content}</p>
      </div>
    );
  }

  return (
    <div className="prose prose-invert prose-slate max-w-none p-6 bg-slate-800 rounded-lg border border-slate-700 shadow-xl overflow-y-auto custom-scrollbar h-full">
      <ReactMarkdown
        components={{
          code({node, inline, className, children, ...props}: any) {
            const match = /language-(\w+)/.exec(className || '');
            return !inline ? (
              <div className="relative group">
                <div className="absolute right-2 top-2 text-xs text-slate-400 font-mono bg-slate-700 px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  {match ? match[1] : 'code'}
                </div>
                <pre className="bg-slate-900 p-4 rounded-md overflow-x-auto border border-slate-700/50 my-4 text-sm leading-relaxed">
                  <code className={className} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            ) : (
              <code className="bg-slate-700 px-1.5 py-0.5 rounded text-sm font-mono text-indigo-200" {...props}>
                {children}
              </code>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};