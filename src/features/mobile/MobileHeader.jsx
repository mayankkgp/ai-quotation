import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import {
  Menu,
  Layers,
  Pencil,
  X,
  MessageSquare,
  FileSpreadsheet,
  User,
  Loader2
} from 'lucide-react';
import { MobileBottomSheet } from './MobileBottomSheet';

/**
 * MobileHeader Component
 * Slim sticky mobile app bar (48px) with safe-area top support,
 * comfortable bottom-sheet quote renaming, and compact Chat / Quotations switcher.
 */
export function MobileHeader({
  isNewChat,
  title,
  quoteId,
  onOpenDrawer,
  onUpdateTitle,
  activeTab,
  onTabChange,
  totalMatchesCount = 0,
  isProcessing = false,
  isSessionLoading = false,
  authState
}) {
  const [isRenameSheetOpen, setIsRenameSheetOpen] = useState(false);
  const [editValue, setEditValue] = useState(title || 'New Sourcing Query');
  const inputRef = useRef(null);

  useEffect(() => {
    setEditValue(title || 'New Sourcing Query');
    setIsRenameSheetOpen(false);
  }, [title, quoteId]);

  const handleOpenRename = () => {
    flushSync(() => {
      setEditValue(title || 'New Sourcing Query');
      setIsRenameSheetOpen(true);
    });
    if (inputRef.current) {
      inputRef.current.focus({ preventScroll: true });
      inputRef.current.select();
    }
  };

  const handleSaveTitle = (e) => {
    e?.preventDefault();
    if (editValue && editValue.trim()) {
      onUpdateTitle?.(editValue.trim());
    }
    setIsRenameSheetOpen(false);
  };

  const isLoggedIn = authState?.isLoggedIn;
  const userInitials = authState?.user?.initials || 'NM';

  return (
    <>
      <header className="sticky top-0 pt-[env(safe-area-inset-top)] bg-white/95 backdrop-blur-md border-b border-neutral-200/80 z-30 select-none shrink-0">
        {/* Compact Primary Top App Bar Row (48px height) */}
        <div className="h-12 px-1.5 flex items-center justify-between gap-1">
          {/* Left: Hamburger Drawer Trigger (44x44px hit target) */}
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open navigation menu"
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-neutral-700 active:bg-neutral-100 transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" strokeWidth={1.75} />
          </button>

          {/* Center: Brand (Home) or Tappable Quote Title (Active Session) */}
          <div className="flex-1 min-w-0 flex items-center justify-center">
            {isNewChat ? (
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 rounded-lg bg-neutral-900 text-white flex items-center justify-center shrink-0">
                  <Layers className="w-3.5 h-3.5" strokeWidth={1.75} />
                </div>
                <span className="text-[15px] font-semibold text-neutral-900 tracking-tight truncate">
                  Fabrito New
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleOpenRename}
                className="min-h-[40px] max-w-full px-2 rounded-lg flex items-center gap-1.5 text-neutral-900 active:bg-neutral-100 transition-colors cursor-pointer"
                title="Tap to rename quotation"
              >
                <span className="text-[14px] font-semibold tracking-tight truncate">
                  {title || 'New Sourcing Query'}
                </span>
                <Pencil className="w-3 h-3 text-neutral-400 shrink-0" strokeWidth={1.75} />
              </button>
            )}
          </div>

          {/* Right: Avatar (Home) or balancing spacer (Active Session) */}
          {isNewChat ? (
            <button
              type="button"
              onClick={onOpenDrawer}
              aria-label="Account and history"
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center active:bg-neutral-100 transition-colors cursor-pointer shrink-0"
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold ${
                  isLoggedIn
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-200 text-neutral-600'
                }`}
              >
                {isLoggedIn ? userInitials : <User className="w-3.5 h-3.5" />}
              </div>
            </button>
          ) : (
            <div className="w-[44px] shrink-0" aria-hidden="true" />
          )}
        </div>

        {/* Slim Segmented Switcher for Active Sourcing Session (Chat vs Quotations) */}
        {!isNewChat && (
          <div className="px-3 pb-2">
            <div
              role="tablist"
              aria-label="Workspace view"
              className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-neutral-100 border border-neutral-200/60"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'chat'}
                onClick={() => onTabChange('chat')}
                className={`h-8 rounded-[10px] text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'chat'
                    ? 'bg-white text-neutral-900 font-semibold shadow-2xs'
                    : 'text-neutral-600 active:text-neutral-900'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                <span>Chat</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'quotes'}
                onClick={() => onTabChange('quotes')}
                className={`h-8 rounded-[10px] text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'quotes'
                    ? 'bg-white text-neutral-900 font-semibold shadow-2xs'
                    : 'text-neutral-600 active:text-neutral-900'
                }`}
              >
                {isProcessing || isSessionLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-neutral-500 shrink-0" />
                ) : (
                  <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                )}
                <span>Quotations</span>
                {!isProcessing && !isSessionLoading && totalMatchesCount > 0 && (
                  <span className="text-[11px] font-mono tabular-nums text-neutral-500">
                    ({totalMatchesCount})
                  </span>
                )}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Comfortable Keyboard-Safe Bottom Sheet for Renaming Active Quotation */}
      <MobileBottomSheet
        isOpen={isRenameSheetOpen}
        onClose={() => setIsRenameSheetOpen(false)}
        overlayKey="rename_active_quote"
        ariaLabel="Rename quotation"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-neutral-900 tracking-tight">
            Rename Quotation
          </h3>
          <button
            type="button"
            onClick={() => setIsRenameSheetOpen(false)}
            aria-label="Close"
            className="min-w-[40px] min-h-[40px] -mr-2 rounded-xl flex items-center justify-center text-neutral-500 active:bg-neutral-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSaveTitle} className="space-y-3">
          <input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            enterKeyHint="done"
            placeholder="Enter quotation title..."
            className="w-full h-11 px-3.5 text-base text-neutral-900 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
          />

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setIsRenameSheetOpen(false)}
              className="h-11 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-700 active:bg-neutral-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!editValue || !editValue.trim()}
              className="h-11 rounded-xl bg-neutral-900 text-sm font-semibold text-white active:bg-neutral-800 disabled:opacity-40 cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      </MobileBottomSheet>
    </>
  );
}
