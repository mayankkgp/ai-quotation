import React, { useState, useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import { isTouchPrimaryDevice } from './mobileHooks';

const EXAMPLE_PROMPTS = [
  '100% Cotton for summer dresses, 5000m',
  'Heavy denim for winter jackets',
  'Stretch nylon activewear leggings'
];

/**
 * MobileHomePage Component
 * Top-aligned, browser-friendly mobile home screen:
 * - 16px (text-base) textarea prevents iOS Safari auto-zoom on focus
 * - Native Return newline on touch keyboards (hardware Enter submits)
 * - Horizontal snap-scroll Stock / NOOS / MTO strip keeps TRY AN EXAMPLE above the fold
 * - Natural document flow lets mobile browsers collapse address bar on scroll
 */
export function MobileHomePage({ onSendMessage }) {
  const [inputText, setInputText] = useState('');
  const textareaRef = useRef(null);

  const handleTextChange = (e) => {
    const val = e.target.value;
    setInputText(val);
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      if (val) {
        textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
      }
    }
  };

  const handleKeyDown = (e) => {
    // Only intercept Enter to submit on non-touch devices with hardware keyboards
    if (e.key === 'Enter' && !e.shiftKey && !isTouchPrimaryDevice()) {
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
    <main className="flex-1 bg-white">
      <div className="w-full max-w-[640px] mx-auto px-4 pt-6 sm:pt-12 pb-[max(2rem,env(safe-area-inset-bottom))] flex flex-col items-center">
        {/* Sparkle Icon Badge */}
        <div className="w-10 h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center shadow-xs select-none">
          <svg
            className="w-5 h-5 text-white"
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

        {/* Headline */}
        <h1 className="text-[22px] sm:text-2xl font-semibold text-neutral-900 tracking-tight text-center mt-3.5 text-balance leading-snug">
          What fabric are you looking for?
        </h1>

        {/* Subheading */}
        <p className="text-[13px] text-neutral-500 text-center mt-1.5 leading-relaxed max-w-sm">
          Describe it in your own words. I’ll find matching Stock and NOOS fabrics and build your quotation.
        </p>

        {/* Main Prompt Input Box - Strict 16px (text-base) to prevent iOS Safari auto-zoom */}
        <div className="relative w-full mt-5 rounded-2xl border border-neutral-200 bg-white shadow-xs focus-within:border-neutral-400 focus-within:shadow-sm transition-all">
          <textarea
            ref={textareaRef}
            rows={2}
            value={inputText}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            enterKeyHint="enter"
            data-text-input="true"
            placeholder="Describe the fabric you need..."
            className="w-full bg-transparent resize-none outline-none text-neutral-900 placeholder:text-neutral-400 text-base leading-snug py-3 pl-3.5 pr-13 block"
          />

          <button
            type="button"
            disabled={!hasContent}
            onClick={() => handleSubmit()}
            aria-label="Submit fabric description"
            className={`absolute right-2.5 bottom-2.5 w-9 h-9 rounded-full flex items-center justify-center transition-all select-none ${
              hasContent
                ? 'bg-neutral-900 text-white active:scale-95 shadow-xs cursor-pointer'
                : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
            }`}
          >
            <ArrowUp className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Fabric Sourcing Categories Explainer (Stock, NOOS, MTO)
            Compact horizontal snap-scroll row on phones so Examples stay above the fold */}
        <div className="w-full mt-4">
          <div className="flex sm:grid sm:grid-cols-3 gap-2 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scroll-pl-4 scroll-pr-4 sm:scroll-pl-0 sm:scroll-pr-0 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-0.5">
            <div className="min-w-[205px] sm:min-w-0 shrink-0 snap-start bg-[#edf7ee] rounded-xl px-3 py-2.5 text-left">
              <div className="text-xs font-semibold text-neutral-900 tracking-tight">
                Stock
              </div>
              <div className="text-[11px] text-neutral-500 mt-0.5 leading-snug">
                Readily available · ships in 2–4 days
              </div>
            </div>

            <div className="min-w-[215px] sm:min-w-0 shrink-0 snap-start bg-[#f0f3ff] rounded-xl px-3 py-2.5 text-left">
              <div className="text-xs font-semibold text-neutral-900 tracking-tight">
                NOOS (Never out of stock)
              </div>
              <div className="text-[11px] text-neutral-500 mt-0.5 leading-snug">
                Re-order anytime · ships in 2–4 days
              </div>
            </div>

            <div className="min-w-[210px] sm:min-w-0 shrink-0 snap-start bg-[#fef6ea] rounded-xl px-3 py-2.5 text-left">
              <div className="text-xs font-semibold text-neutral-900 tracking-tight">
                MTO (Made to order)
              </div>
              <div className="text-[11px] text-neutral-500 mt-0.5 leading-snug">
                Developed to your spec · 3–5 weeks
              </div>
            </div>
          </div>
        </div>

        {/* Try An Example Section */}
        <div className="w-full mt-5">
          <div className="text-[11px] font-medium tracking-wider text-neutral-400 uppercase mb-2 text-left select-none">
            TRY AN EXAMPLE
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
            {EXAMPLE_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSubmit(prompt)}
                className="min-h-[44px] px-3.5 py-2.5 rounded-xl border border-neutral-200/90 bg-white text-left text-[13px] text-neutral-700 active:bg-neutral-50 active:border-neutral-300 active:scale-[0.99] transition-all cursor-pointer leading-snug flex items-center select-none"
              >
                <span>{prompt}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
