import React from 'react';

const STARTER_PROMPTS = [
  '100% Cotton for summer dresses, 5000m',
  'Heavy denim for winter jackets',
  'Stretch nylon activewear leggings'
];

/**
 * Empty Chat State Placeholder for New Chat
 */
export function EmptyChatState({ onSelectPrompt }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto my-auto select-none">
      <div className="w-10 h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center shadow-xs mb-3">
        <svg
          className="w-4 h-4 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3c0 4.5-2.5 7-7 7 4.5 0 7 2.5 7 7 0-4.5 2.5-7 7-7-4.5 0-7-2.5-7-7z" />
          <path d="M19 3.5v3.5" />
          <path d="M20.75 5.25h-3.5" />
          <circle cx="5.5" cy="18.5" r="0.75" fill="currentColor" />
        </svg>
      </div>

      <h2 className="text-base font-semibold text-neutral-900 tracking-tight">
        What fabric are you looking for?
      </h2>
      <p className="text-xs text-neutral-500 mt-1 max-w-xs leading-relaxed">
        Describe it in your own words. I’ll find matching Stock and NOOS fabrics and build your quotation.
      </p>

      {/* Starter Prompt Cards */}
      <div className="w-full mt-4 flex flex-col gap-2">
        {STARTER_PROMPTS.map((prompt, index) => (
          <button
            key={index}
            type="button"
            data-cta="true"
            onClick={() => onSelectPrompt && onSelectPrompt(prompt)}
            className="border border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50 text-xs text-neutral-700 px-3 py-2 rounded-xl text-left transition-all cursor-pointer shadow-2xs leading-relaxed"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}

