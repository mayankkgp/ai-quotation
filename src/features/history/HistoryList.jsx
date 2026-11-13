import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Trash2, MoreVertical, Pin, PinOff, Pencil, Check, X } from 'lucide-react';

function formatDate(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length === 3) {
    const monthIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (!isNaN(day) && monthIdx >= 0 && monthIdx < 12) {
      const formattedDay = String(day).padStart(2, '0');
      return `${formattedDay} ${months[monthIdx]}`;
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
 * List of historical fabric sourcing chats with subtle CTA dropdown for pin, rename, and delete
 */
export function HistoryList({
  isExpanded,
  historyItems,
  activeQuoteId,
  activeChatId,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
  onTogglePinChat
}) {
  const currentActiveQuoteId = activeQuoteId || activeChatId;
  const [dropdownMenu, setDropdownMenu] = useState(null); // { quoteId, x, y, item } | null
  const [editingChatId, setEditingChatId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const dropdownMenuRef = useRef(null);
  const renameInputRef = useRef(null);

  // Close dropdown menu and reset edit mode if sidebar collapses
  useEffect(() => {
    if (!isExpanded) {
      setDropdownMenu(null);
      setEditingChatId(null);
    }
  }, [isExpanded]);

  // Focus and select rename input when entering edit mode
  useEffect(() => {
    if (editingChatId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [editingChatId]);

  // Auto-save on outside click when editing
  useEffect(() => {
    if (!editingChatId) return;

    const handleOutsideClick = (e) => {
      if (renameInputRef.current && !renameInputRef.current.contains(e.target)) {
        if (editTitle && editTitle.trim()) {
          if (onRenameChat) {
            onRenameChat(editingChatId, editTitle.trim());
          }
        }
        setEditingChatId(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [editingChatId, editTitle, onRenameChat]);

  // Global listeners to close dropdown menu on click outside, scroll, or Escape key
  useEffect(() => {
    if (!dropdownMenu) return;

    const handleMouseDown = (e) => {
      if (dropdownMenuRef.current && !dropdownMenuRef.current.contains(e.target)) {
        setDropdownMenu(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDropdownMenu(null);
      }
    };

    const handleScroll = () => {
      setDropdownMenu(null);
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [dropdownMenu]);

  // Sort items so pinned chats appear at top of the unified list
  const sortedHistoryItems = useMemo(() => {
    return [...historyItems].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return 0;
    });
  }, [historyItems]);

  const handleCtaClick = (e, item) => {
    e.stopPropagation();
    e.preventDefault();

    if (dropdownMenu?.quoteId === item.id) {
      setDropdownMenu(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 125;
    const menuHeight = 110;
    let x = rect.right - menuWidth;
    if (x < 8) x = 8;
    let y = rect.bottom + 4;
    if (y + menuHeight > window.innerHeight) {
      y = rect.top - menuHeight - 4;
    }

    setDropdownMenu({
      quoteId: item.id,
      x,
      y,
      item
    });
  };

  const handleContextMenu = (e, item) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isExpanded) return;

    const menuWidth = 125;
    const menuHeight = 110;
    const x = Math.min(e.clientX, window.innerWidth - menuWidth - 8);
    const y = Math.min(e.clientY, window.innerHeight - menuHeight - 8);

    setDropdownMenu({
      quoteId: item.id,
      x,
      y,
      item
    });
  };

  const handleTogglePin = (e, quoteId) => {
    e.stopPropagation();
    e.preventDefault();
    setDropdownMenu(null);
    if (onTogglePinChat) {
      onTogglePinChat(quoteId);
    }
  };

  const handleStartRename = (e, item) => {
    e.stopPropagation();
    e.preventDefault();
    setDropdownMenu(null);
    setEditTitle(item.title || '');
    setEditingChatId(item.id);
  };

  const handleSaveRename = (quoteId) => {
    if (editTitle && editTitle.trim()) {
      if (onRenameChat) {
        onRenameChat(quoteId, editTitle.trim());
      }
    }
    setEditingChatId(null);
  };

  const handleDeleteClick = (e, quoteId) => {
    e.stopPropagation();
    e.preventDefault();
    setDropdownMenu(null);
    if (onDeleteChat) {
      onDeleteChat(quoteId);
    }
  };

  const renderChatItem = (item, idx) => {
    const isActive = item.id === currentActiveQuoteId;
    const isMenuTarget = dropdownMenu?.quoteId === item.id;
    const isEditing = editingChatId === item.id;

    return (
      <div
        key={item.id || idx}
        id={`history-chat-item-${item.id}`}
        data-cta="true"
        role="button"
        tabIndex={0}
        onClick={(e) => {
          if (isEditing) return;
          e.stopPropagation();
          setDropdownMenu(null);
          if (item.id) onSelectChat(item.id);
        }}
        onKeyDown={(e) => {
          if (isEditing) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setDropdownMenu(null);
            if (item.id) onSelectChat(item.id);
          }
        }}
        onContextMenu={(e) => handleContextMenu(e, item)}
        className={`w-full text-left p-2 rounded-md transition-colors group relative border cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-neutral-400 ${
          isActive
            ? 'bg-white border-neutral-900/80 text-neutral-900 shadow-2xs font-medium'
            : isMenuTarget
            ? 'bg-neutral-200/70 border-neutral-300 text-neutral-900'
            : 'border-transparent text-neutral-600 hover:bg-neutral-200/50 hover:text-neutral-900'
        }`}
      >
        {isEditing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleSaveRename(item.id);
            }}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 w-full py-0.5"
          >
            <input
              ref={renameInputRef}
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Escape') {
                  setEditingChatId(null);
                }
              }}
              className="flex-1 min-w-0 text-xs py-0.5 px-1.5 bg-white border border-neutral-300 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900 text-neutral-900"
              placeholder="Chat name"
            />
            <button
              type="submit"
              data-cta="true"
              title="Save (Enter)"
              className="w-5 h-5 flex items-center justify-center rounded hover:bg-neutral-200 text-emerald-700 cursor-pointer shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-cta="true"
              title="Cancel (Esc)"
              onClick={(e) => {
                e.stopPropagation();
                setEditingChatId(null);
              }}
              className="w-5 h-5 flex items-center justify-center rounded hover:bg-neutral-200 text-neutral-500 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <>
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                {item.isPinned && (
                  <Pin
                    className="w-3 h-3 text-neutral-600 fill-neutral-600/30 shrink-0"
                    title="Pinned"
                  />
                )}
                <span
                  className={`font-medium text-xs truncate ${
                    isActive ? 'text-neutral-900 font-semibold' : 'text-neutral-700 group-hover:text-neutral-900'
                  }`}
                >
                  {item.title}
                </span>
              </div>

              {/* Subtle CTA Button that opens the dropdown */}
              <button
                type="button"
                id={`btn-chat-options-${item.id}`}
                data-cta="true"
                aria-label="Options"
                title="Options"
                onClick={(e) => handleCtaClick(e, item)}
                className={`w-5 h-5 rounded flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  isMenuTarget
                    ? 'opacity-100 bg-neutral-200 text-neutral-900'
                    : 'opacity-0 group-hover:opacity-100 focus:opacity-100 text-neutral-400 hover:text-neutral-800 hover:bg-neutral-200/70'
                }`}
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center justify-between mt-1 text-[10px] text-neutral-500">
              <span
                className={`text-[10px] tracking-tight ${
                  isActive ? 'text-neutral-800' : 'text-neutral-500'
                }`}
              >
                {item.matchCount}
              </span>

              <span className="text-neutral-400 text-[10px]">
                {formatDate(item.timestamp)}
              </span>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div
      className={`flex-1 overflow-y-auto overflow-x-hidden py-1.5 px-2.5 transition-opacity duration-200 ${
        isExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="w-[224px] min-w-[224px] space-y-0.5">
        <div className="px-1.5 pb-1 text-[10px] font-semibold text-neutral-500 uppercase tracking-wider flex items-center justify-between whitespace-nowrap">
          <span>Recent Quotes</span>
        </div>

        {sortedHistoryItems.length === 0 ? (
          <div className="p-3 text-center text-xs text-neutral-400 whitespace-nowrap">
            No chat history yet
          </div>
        ) : (
          sortedHistoryItems.map(renderChatItem)
        )}
      </div>

      {/* Floating Dropdown Menu for Pin / Rename / Delete */}
      {dropdownMenu && (
        <div
          ref={dropdownMenuRef}
          id="dropdown-menu-actions"
          data-cta="true"
          style={{ top: `${dropdownMenu.y}px`, left: `${dropdownMenu.x}px` }}
          className="fixed z-50 bg-white border border-neutral-200/90 rounded-lg shadow-xl py-1 px-1 min-w-[125px] text-xs font-medium text-neutral-700 animate-in fade-in zoom-in-95 duration-100 select-none"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Pin / Unpin CTA */}
          <button
            type="button"
            id={`btn-pin-${dropdownMenu.quoteId}`}
            data-cta="true"
            onClick={(e) => handleTogglePin(e, dropdownMenu.quoteId)}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 rounded-md transition-colors text-left cursor-pointer font-medium"
          >
            {dropdownMenu.item?.isPinned ? (
              <>
                <PinOff className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                <span>Unpin</span>
              </>
            ) : (
              <>
                <Pin className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                <span>Pin</span>
              </>
            )}
          </button>

          {/* Rename CTA */}
          <button
            type="button"
            id={`btn-rename-${dropdownMenu.quoteId}`}
            data-cta="true"
            onClick={(e) => handleStartRename(e, dropdownMenu.item)}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 rounded-md transition-colors text-left cursor-pointer font-medium"
          >
            <Pencil className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
            <span>Rename</span>
          </button>

          <div className="h-px bg-neutral-100 my-1" />

          {/* Delete CTA */}
          <button
            type="button"
            id={`btn-delete-${dropdownMenu.quoteId}`}
            data-cta="true"
            onClick={(e) => handleDeleteClick(e, dropdownMenu.quoteId)}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 hover:text-red-700 rounded-md transition-colors text-left cursor-pointer font-medium"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-500 shrink-0" />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}
