import React, { useState, useRef, useEffect } from 'react';
import {
  Loader2,
  CornerDownLeft,
  Undo2,
  Flag,
  ChevronRight,
  Layers
} from 'lucide-react';
import { BracketTagParser } from '../chat/BracketTagParser';
import { ChatSkeleton } from '../chat/ChatSkeleton';
import { isTouchPrimaryDevice } from './mobileHooks';

/**
 * MobileChatView Component
 * Document-scrollable conversation thread with sticky bottom input bar:
 * - Natural browser scroll allows Safari/Chrome address bar to collapse
 * - Strict 16px (text-base) textarea prevents iOS Safari auto-zoom
 * - Native Return newline on touch keyboards (hardware Enter submits)
 * - Selectable messages & inline Quotation shortcut card
 */
export function MobileChatView({
  messages,
  isSending,
  isProcessing,
  isSessionLoading = false,
  currentLoadingPhrase,
  onSendMessage,
  onRestore,
  restoredCheckpointId,
  onOpenQuotes,
  quoteSummary
}) {
  const [inputText, setInputText] = useState('');
  const textareaRef = useRef(null);
  const bottomRef = useRef(null);
  const composerRef = useRef(null);

  const isActivelyLoading = isSending || isProcessing;
  const totalMatches = quoteSummary?.total || 0;

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      if (!bottomRef.current) return;
      const composerHeight = composerRef.current?.getBoundingClientRect().height || 80;
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const visibleBottom = viewportHeight - composerHeight - 12;
      const bottomEdge = bottomRef.current.getBoundingClientRect().bottom;

      if (bottomEdge > visibleBottom) {
        window.scrollBy({
          top: Math.ceil(bottomEdge - visibleBottom),
          behavior: 'smooth'
        });
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [messages.length, isSending, isProcessing, currentLoadingPhrase, totalMatches]);

  const handleChange = (e) => {
    const val = e.target.value;
    setInputText(val);
    e.target.style.height = 'auto';
    if (val) {
      e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
    }
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!inputText.trim() || isActivelyLoading || isSessionLoading) return;
    onSendMessage(inputText.trim());
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !isTouchPrimaryDevice()) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const hasText = inputText.trim().length > 0;

  const summaryParts = [];
  if (quoteSummary?.stockCount > 0) summaryParts.push(`${quoteSummary.stockCount} Stock`);
  if (quoteSummary?.noosCount > 0) summaryParts.push(`${quoteSummary.noosCount} NOOS`);
  if (quoteSummary?.mtoCount > 0) summaryParts.push(`${quoteSummary.mtoCount} MTO`);

  return (
    <section className="flex-1 flex flex-col bg-white">
      {/* Document-Scrollable Message Thread */}
      {isSessionLoading ? (
        <div className="flex-1">
          <ChatSkeleton />
        </div>
      ) : (
        <div className="flex-1 px-3.5 py-3 space-y-3">
          {messages.map((msg, index) => {
            const isLastMessage = index === messages.length - 1;
            const isRestoreMsg =
              msg?.userInput?.toLowerCase().trim() === 'restore checkpoint' ||
              msg?.id?.startsWith('msg_restore_');
            const isRestored = msg.id === restoredCheckpointId;
            const canShowRestore = !isLastMessage && !isRestoreMsg;

            return (
              <div key={msg.id || msg.chatId || index} className="space-y-2.5">
                {/* User Message Row */}
                {msg.userInput && (
                  <div className="flex flex-col items-end gap-1">
                    <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-neutral-100 border border-neutral-200/60 px-3.5 py-2.5 text-[14px] text-neutral-900 leading-relaxed select-text">
                      {msg.userInput}
                    </div>

                    {/* Touch-accessible Restore Checkpoint affordance */}
                    {isRestored ? (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-neutral-600 select-none">
                        <Flag className="w-3 h-3 fill-neutral-700 text-neutral-700" />
                        <span>Restored checkpoint</span>
                      </div>
                    ) : canShowRestore ? (
                      <button
                        type="button"
                        disabled={isActivelyLoading}
                        onClick={() => onRestore?.(msg)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-neutral-500 active:text-neutral-900 active:bg-neutral-100 disabled:opacity-40 transition-colors cursor-pointer select-none"
                      >
                        <Undo2 className="w-3 h-3" strokeWidth={2} />
                        <span>Restore checkpoint</span>
                      </button>
                    ) : null}
                  </div>
                )}

                {/* System Reply Row */}
                {msg.systemReply && (
                  <div
                    className={`w-full px-0.5 pt-0.5 pb-3 text-[14px] text-neutral-800 leading-relaxed select-text ${
                      isLastMessage ? '' : 'border-b border-neutral-100'
                    }`}
                  >
                    <BracketTagParser text={msg.systemReply} />
                  </div>
                )}
              </div>
            );
          })}

          {/* Inline Quotation Ready Shortcut Card */}
          {!isActivelyLoading && messages.length > 0 && totalMatches > 0 && (
            <button
              type="button"
              onClick={onOpenQuotes}
              className="w-full p-3 rounded-2xl bg-neutral-50 border border-neutral-200/90 active:bg-neutral-100 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-neutral-900 tracking-tight truncate tabular-nums">
                    View {totalMatches} fabric {totalMatches === 1 ? 'match' : 'matches'}
                  </div>
                  {summaryParts.length > 0 && (
                    <div className="text-[11px] text-neutral-500 truncate mt-0.5 tabular-nums">
                      {summaryParts.join(' · ')}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 text-xs font-semibold text-neutral-900 shrink-0">
                <span>Quotes</span>
                <ChevronRight className="w-4 h-4 text-neutral-500" />
              </div>
            </button>
          )}

          {/* Active Loading / Phrase Rotation Row */}
          {isActivelyLoading && (
            <div className="w-full py-2 flex items-center gap-2 text-[13px] text-neutral-500 select-none">
              <Loader2 className="w-4 h-4 animate-spin text-neutral-500 shrink-0" />
              <span
                key={currentLoadingPhrase || 'mobile-loading-phrase'}
                className="italic text-neutral-500 transition-opacity duration-300"
              >
                {currentLoadingPhrase || 'Analyzing fabric specifications & generating quotation...'}
              </span>
            </div>
          )}

          <div
            ref={bottomRef}
            className="h-2 scroll-mb-[calc(6rem+env(safe-area-inset-bottom))]"
          />
        </div>
      )}

      {/* Sticky Bottom Chat Input Bar (16px text-base prevents iOS auto-zoom) */}
      <div
        ref={composerRef}
        className="sticky bottom-0 z-20 shrink-0 border-t border-neutral-200/80 bg-white/95 backdrop-blur-md px-3 pt-2 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        <form
          onSubmit={handleSubmit}
          className="relative flex items-end bg-neutral-50 border border-neutral-200 rounded-2xl px-3.5 py-2 focus-within:bg-white focus-within:border-neutral-400 transition-colors"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            enterKeyHint="enter"
            disabled={isActivelyLoading || isSessionLoading}
            data-text-input="true"
            placeholder="Describe your requirement"
            className="w-full resize-none bg-transparent text-base leading-snug text-neutral-900 placeholder:text-neutral-400 focus:outline-none disabled:opacity-50 min-h-[24px] max-h-[120px] pr-10 py-0.5"
          />

          <button
            type="submit"
            disabled={!hasText || isActivelyLoading || isSessionLoading}
            aria-label="Send requirement"
            className={`absolute right-2 bottom-1.5 w-9 h-9 rounded-xl flex items-center justify-center transition-colors select-none ${
              hasText && !isActivelyLoading && !isSessionLoading
                ? 'text-[#ca3028] active:bg-red-50 cursor-pointer'
                : 'text-neutral-300 cursor-not-allowed'
            }`}
          >
            <CornerDownLeft className="w-4 h-4" strokeWidth={2} />
          </button>
        </form>
      </div>
    </section>
  );
}
