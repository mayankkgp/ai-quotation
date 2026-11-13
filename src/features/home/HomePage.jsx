import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

const EXAMPLE_PROMPTS = [
  '100% Cotton for summer dresses, 5000m',
  'Heavy denim for winter jackets',
  'Stretch nylon activewear leggings'
];

/**
 * HomePage Component
 * Rendered when a user clicks 'New Chat' or starts a fresh fabric sourcing query.
 * Matches the Google AI Studio design mockup with centered card layout, sparkle badge,
 * spacious input box with bottom-right submit arrow, and 'TRY AN EXAMPLE' prompt cards.
 */
export function HomePage({ onSendMessage }) {
  const [inputText, setInputText] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  const handleTextChange = (e) => {
    const val = e.target.value;
    setInputText(val);
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      if (val) {
        textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = (textToSubmit) => {
    const text = typeof textToSubmit === 'string' ? textToSubmit : inputText;
    if (!text || !text.trim()) return;
    onSendMessage(text.trim());
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const hasContent = inputText.trim().length > 0;

  return (
    <div className="flex-1 min-w-0 h-full overflow-y-auto bg-white flex flex-col items-center justify-center p-6 sm:p-10 select-none">
      <div className="w-full max-w-[700px] flex flex-col items-center -mt-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Sparkle Icon Badge */}
        <div className="w-10 h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center shadow-xs">
          <svg
            className="w-5 h-5 text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* 4-point sparkle */}
            <path d="M12 3c0 4.5-2.5 7-7 7 4.5 0 7 2.5 7 7 0-4.5 2.5-7 7-7-4.5 0-7-2.5-7-7z" />
            {/* small plus at top right */}
            <path d="M19 3.5v3.5" />
            <path d="M20.75 5.25h-3.5" />
            {/* small dot at bottom left */}
            <circle cx="5.5" cy="18.5" r="0.75" fill="currentColor" />
          </svg>
        </div>

        {/* Headline - Refined font weight consistent with workspace headers */}
        <h1 className="text-2xl sm:text-[26px] font-semibold text-neutral-900 tracking-tight text-center mt-4">
          What fabric are you looking for?
        </h1>

        {/* Subheading - Single line on desktop */}
        <p className="text-sm text-neutral-500 text-center mt-1.5 whitespace-normal sm:whitespace-nowrap leading-normal">
          Describe it in your own words. I’ll find matching Stock and NOOS fabrics and build your quotation.
        </p>

        {/* Main Prompt Input Box - Pure 2-line height, button positioned without extra vertical row */}
        <div className="relative w-full mt-6 rounded-2xl border border-neutral-200 bg-white shadow-xs hover:border-neutral-300 focus-within:border-neutral-400 focus-within:shadow-sm transition-all">
          <textarea
            ref={textareaRef}
            rows={2}
            value={inputText}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            data-text-input="true"
            data-cta="true"
            placeholder="Describe the fabric you need..."
            className="w-full bg-transparent resize-none outline-none text-neutral-900 placeholder:text-neutral-400 text-sm leading-snug py-3 pl-4 pr-12 block"
          />

          <button
            type="button"
            data-cta="true"
            disabled={!hasContent}
            onClick={() => handleSubmit()}
            aria-label="Submit fabric description"
            title={hasContent ? 'Send' : 'Enter a description'}
            className={`absolute right-3 bottom-2.5 w-7 h-7 rounded-full flex items-center justify-center transition-all ${
              hasContent
                ? 'bg-neutral-900 text-white hover:bg-neutral-800 shadow-xs cursor-pointer'
                : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
            }`}
          >
            <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Fabric Sourcing Categories Explainer (Stock, NOOS, MTO) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full mt-4">
          <div className="bg-[#edf7ee] rounded-xl p-3 text-left">
            <div className="text-xs font-semibold text-neutral-900 tracking-tight">
              Stock
            </div>
            <div className="text-[11px] text-neutral-500 mt-1 leading-snug">
              Readily available · ships in 2–4 days
            </div>
          </div>

          <div className="bg-[#f0f3ff] rounded-xl p-3 text-left">
            <div className="text-xs font-semibold text-neutral-900 tracking-tight">
              NOOS (Never out of stock)
            </div>
            <div className="text-[11px] text-neutral-500 mt-1 leading-snug">
              Re-order anytime · ships in 2–4 days
            </div>
          </div>

          <div className="bg-[#fef6ea] rounded-xl p-3 text-left">
            <div className="text-xs font-semibold text-neutral-900 tracking-tight">
              MTO (Made to order)
            </div>
            <div className="text-[11px] text-neutral-500 mt-1 leading-snug">
              Developed to your spec · 3–5 weeks
            </div>
          </div>
        </div>

        {/* Try An Example Section - Compact padding */}
        <div className="w-full mt-5">
          <div className="text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-2.5 text-left">
            TRY AN EXAMPLE
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
            {EXAMPLE_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                data-cta="true"
                onClick={() => handleSubmit(prompt)}
                className="px-3.5 py-2.5 rounded-xl border border-neutral-200/90 bg-white text-left text-xs text-neutral-600 hover:text-neutral-900 hover:border-neutral-300 hover:bg-neutral-50/50 hover:shadow-2xs transition-all cursor-pointer leading-snug"
              >
                <span>{prompt}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
