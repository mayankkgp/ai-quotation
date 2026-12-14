import React, { useState, useEffect, useMemo, useRef } from 'react';
import { flushSync } from 'react-dom';
import {
  X,
  Layers,
  Plus,
  Globe,
  Pin,
  PinOff,
  MoreVertical,
  Pencil,
  Trash2,
  User,
  LogOut,
  LogIn,
  ShieldCheck
} from 'lucide-react';
import { updateAuthState, mergeGuestSession } from '../../services/storageService';
import { useBodyScrollLock, useHistoryOverlay } from './mobileHooks';
import { MobileBottomSheet } from './MobileBottomSheet';

function formatDate(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length === 3) {
    const monthIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (!isNaN(day) && monthIdx >= 0 && monthIdx < 12) {
      return `${String(day).padStart(2, '0')} ${months[monthIdx]}`;
    }
  }
  const date = new Date(dateStr);
  if (!isNaN(date.getTime())) {
    const day = String(date.getDate()).padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${day} ${months[date.getMonth()]}`;
  }
  return dateStr;
}

/**
 * MobileDrawer Component
 * Browser-friendly slide-over navigation drawer with:
 * - Touch swipe-left-to-dismiss gesture with live drag feedback
 * - Browser back-button dismissal via History API & background scroll lock
 * - Native <a> link for Fabrito Website
 * - Swipeable bottom sheets for Pin / Rename / Delete actions
 */
export function MobileDrawer({
  isOpen,
  onClose,
  historyItems,
  activeQuoteId,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
  onTogglePinChat,
  onNewChat,
  authState,
  onAuthChange
}) {
  const [actionSheetItem, setActionSheetItem] = useState(null);
  const [renameTargetItem, setRenameTargetItem] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const renameInputRef = useRef(null);
  const touchStartRef = useRef(null);

  useBodyScrollLock(isOpen);
  useHistoryOverlay(isOpen, onClose, 'nav_drawer');

  useEffect(() => {
    if (!isOpen) {
      setActionSheetItem(null);
      setRenameTargetItem(null);
      setDragX(0);
      setIsDragging(false);
      touchStartRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !actionSheetItem && !renameTargetItem) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, actionSheetItem, renameTargetItem, onClose]);


  const sortedHistoryItems = useMemo(() => {
    return [...(historyItems || [])].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return 0;
    });
  }, [historyItems]);

  const handleLogin = async () => {
    await mergeGuestSession();
    const newAuth = {
      isLoggedIn: true,
      user: {
        name: 'Narain Mayank',
        initials: 'NM',
        email: 'narainmayank@gmail.com'
      }
    };
    await updateAuthState(newAuth);
    onAuthChange?.(newAuth);
  };

  const handleLogout = async () => {
    const newAuth = { isLoggedIn: false, user: null };
    await updateAuthState(newAuth);
    onAuthChange?.(newAuth);
  };

  const handleStartRename = (item) => {
    flushSync(() => {
      setActionSheetItem(null);
      setEditTitle(item.title || '');
      setRenameTargetItem(item);
    });
    if (renameInputRef.current) {
      renameInputRef.current.focus({ preventScroll: true });
      renameInputRef.current.select();
    }
  };

  const handleSaveRename = (e) => {
    e?.preventDefault();
    if (renameTargetItem && editTitle && editTitle.trim()) {
      onRenameChat?.(renameTargetItem.id, editTitle.trim());
    }
    setRenameTargetItem(null);
  };

  const handlePinAction = (item) => {
    setActionSheetItem(null);
    onTogglePinChat?.(item.id);
  };

  const handleDeleteAction = (item) => {
    setActionSheetItem(null);
    onDeleteChat?.(item.id);
  };

  // Swipe-left-to-dismiss handlers on the drawer panel
  const handleDrawerTouchStart = (e) => {
    if (e.touches.length !== 1 || actionSheetItem || renameTargetItem) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      lockedAxis: null
    };
  };

  const handleDrawerTouchMove = (e) => {
    const start = touchStartRef.current;
    if (!start) return;
    const dx = e.touches[0].clientX - start.x;
    const dy = e.touches[0].clientY - start.y;

    if (!start.lockedAxis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      start.lockedAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }

    if (start.lockedAxis === 'x' && dx < 0) {
      setIsDragging(true);
      setDragX(dx);
    }
  };

  const handleDrawerTouchEnd = () => {
    if (isDragging && dragX < -72) {
      onClose?.();
    }
    setIsDragging(false);
    setDragX(0);
    touchStartRef.current = null;
  };

  if (!isOpen) return null;

  const isLoggedIn = authState?.isLoggedIn;
  const user = authState?.user;

  return (
    <div className="fixed inset-0 z-50 flex select-none" role="dialog" aria-modal="true" aria-label="Navigation menu">
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{ opacity: Math.max(0.15, 1 + dragX / 280) }}
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-150"
      />

      {/* Slide-over Drawer Panel with Swipe-Left Dismissal */}
      <aside
        onTouchStart={handleDrawerTouchStart}
        onTouchMove={handleDrawerTouchMove}
        onTouchEnd={handleDrawerTouchEnd}
        style={{
          transform: `translateX(${dragX}px)`,
          transition: isDragging ? 'none' : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)'
        }}
        className="relative z-10 w-[84vw] max-w-[320px] h-full bg-neutral-100 border-r border-neutral-200 shadow-2xl flex flex-col pt-[env(safe-area-inset-top)]"
      >
        {/* Drawer Header */}
        <div className="h-12 px-3 flex items-center justify-between border-b border-neutral-200/80 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-neutral-900 text-white flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-neutral-900 truncate tracking-tight">
                Fabrito New
              </div>
              <div className="text-[9.5px] text-neutral-500 font-medium tracking-tight uppercase truncate">
                AI Sourcing Assistant
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="min-w-[44px] min-h-[44px] -mr-1.5 rounded-xl flex items-center justify-center text-neutral-600 active:bg-neutral-200/80 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Primary Action CTAs */}
        <div className="px-3 py-2.5 space-y-1.5 border-b border-neutral-200/60 shrink-0">
          <button
            type="button"
            onClick={() => {
              onNewChat?.();
              onClose();
            }}
            className="w-full min-h-[44px] px-3 rounded-xl bg-neutral-900 text-white active:bg-neutral-800 text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span>New Chat</span>
          </button>

          <a
            href="https://fabrito.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-neutral-200/90 text-neutral-700 active:bg-neutral-50 text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer"
          >
            <Globe className="w-4 h-4 text-neutral-500 shrink-0" strokeWidth={1.75} />
            <span>Fabrito Website</span>
          </a>
        </div>

        {/* Unified Recent Quotes List with Overscroll Containment */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-2.5">
          <div className="px-1 pb-2 text-[10px] font-semibold text-neutral-500 uppercase tracking-wider">
            Recent Quotes
          </div>

          {sortedHistoryItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-neutral-400">
              No chat history yet
            </div>
          ) : (
            <div className="space-y-1">
              {sortedHistoryItems.map((item, idx) => {
                const isActive = item.id === activeQuoteId;

                return (
                  <div
                    key={item.id || idx}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      onSelectChat?.(item.id);
                      onClose();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectChat?.(item.id);
                        onClose();
                      }
                    }}
                    className={`w-full rounded-xl p-2.5 border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-white border-neutral-900/80 text-neutral-900 shadow-2xs'
                        : 'bg-transparent border-transparent text-neutral-700 active:bg-neutral-200/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {item.isPinned && (
                            <Pin className="w-3 h-3 text-neutral-600 fill-neutral-600/30 shrink-0" />
                          )}
                          <span
                            className={`text-[13px] truncate ${
                              isActive ? 'font-semibold text-neutral-900' : 'font-medium text-neutral-800'
                            }`}
                          >
                            {item.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 mt-1 text-[11px] text-neutral-500">
                          <span className={isActive ? 'text-neutral-700' : 'text-neutral-500'}>
                            {item.matchCount}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-neutral-400">
                            {formatDate(item.timestamp)}
                          </span>
                        </div>
                      </div>

                      {/* Always-visible 40px touch kebab CTA */}
                      <button
                        type="button"
                        aria-label="Options"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActionSheetItem(item);
                        }}
                        className="min-w-[40px] min-h-[40px] -mr-1.5 rounded-lg flex items-center justify-center text-neutral-400 active:text-neutral-900 active:bg-neutral-200/70 transition-colors cursor-pointer shrink-0"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Account Footer */}
        <div className="shrink-0 px-3 py-3 border-t border-neutral-200 bg-neutral-100 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                  isLoggedIn ? 'bg-neutral-900 text-white' : 'bg-neutral-200 text-neutral-600'
                }`}
              >
                {isLoggedIn ? (user?.initials || 'NM') : <User className="w-4 h-4" />}
              </div>

              {isLoggedIn ? (
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-neutral-900 truncate flex items-center gap-1">
                    <span>{user?.name}</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-neutral-700 shrink-0" />
                  </div>
                  <div className="text-[11px] text-neutral-500 truncate select-text">
                    {user?.email}
                  </div>
                </div>
              ) : (
                <div className="text-xs font-medium text-neutral-600 truncate">
                  Guest Session
                </div>
              )}
            </div>

            {isLoggedIn ? (
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[40px] px-3 rounded-lg bg-neutral-200/80 text-neutral-800 active:bg-neutral-300 text-xs font-medium flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLogin}
                className="min-h-[40px] px-3 rounded-lg bg-neutral-900 text-white active:bg-neutral-800 text-xs font-medium flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Swipeable Bottom Action Sheet for Pin / Rename / Delete */}
      <MobileBottomSheet
        isOpen={Boolean(actionSheetItem)}
        onClose={() => setActionSheetItem(null)}
        overlayKey="chat_actions"
        ariaLabel="Quotation actions"
        zIndexClass="z-[60]"
      >
        {actionSheetItem && (
          <>
            <div className="px-2 pb-2.5 mb-1.5 border-b border-neutral-100 text-xs font-semibold text-neutral-900 truncate">
              {actionSheetItem.title}
            </div>

            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handlePinAction(actionSheetItem)}
                className="w-full min-h-[46px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-neutral-800 active:bg-neutral-100 transition-colors cursor-pointer"
              >
                {actionSheetItem.isPinned ? (
                  <>
                    <PinOff className="w-4 h-4 text-neutral-500 shrink-0" />
                    <span>Unpin</span>
                  </>
                ) : (
                  <>
                    <Pin className="w-4 h-4 text-neutral-500 shrink-0" />
                    <span>Pin</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleStartRename(actionSheetItem)}
                className="w-full min-h-[46px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-neutral-800 active:bg-neutral-100 transition-colors cursor-pointer"
              >
                <Pencil className="w-4 h-4 text-neutral-500 shrink-0" />
                <span>Rename</span>
              </button>

              <div className="h-px bg-neutral-100 my-1" />

              <button
                type="button"
                onClick={() => handleDeleteAction(actionSheetItem)}
                className="w-full min-h-[46px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium text-red-600 active:bg-red-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4 text-red-500 shrink-0" />
                <span>Delete</span>
              </button>
            </div>
          </>
        )}
      </MobileBottomSheet>

      {/* Keyboard-Safe Bottom Sheet for Renaming a History Item */}
      <MobileBottomSheet
        isOpen={Boolean(renameTargetItem)}
        onClose={() => setRenameTargetItem(null)}
        overlayKey="rename_history_item"
        ariaLabel="Rename item"
        zIndexClass="z-[60]"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-neutral-900 tracking-tight">
            Rename Quotation
          </h3>
          <button
            type="button"
            onClick={() => setRenameTargetItem(null)}
            aria-label="Close"
            className="min-w-[40px] min-h-[40px] -mr-2 rounded-xl flex items-center justify-center text-neutral-500 active:bg-neutral-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSaveRename} className="space-y-3">
          <input
            ref={renameInputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            enterKeyHint="done"
            placeholder="Enter name..."
            className="w-full h-11 px-3.5 text-base text-neutral-900 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
          />

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setRenameTargetItem(null)}
              className="h-11 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-700 active:bg-neutral-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!editTitle || !editTitle.trim()}
              className="h-11 rounded-xl bg-neutral-900 text-sm font-semibold text-white active:bg-neutral-800 disabled:opacity-40 cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      </MobileBottomSheet>
    </div>
  );
}
