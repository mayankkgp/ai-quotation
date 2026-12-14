import React, { useState, useRef, useEffect } from 'react';
import {
  useVisualViewportInset,
  useBodyScrollLock,
  useHistoryOverlay
} from './mobileHooks';

/**
 * MobileBottomSheet Component
 * Reusable native-feeling bottom sheet with:
 * - Real touch swipe-down-to-dismiss gesture on the drag handle & header
 * - Keyboard-safe positioning via visualViewport
 * - Background scroll lock & overscroll containment
 * - Browser back-button / edge-swipe dismissal via History API
 */
export function MobileBottomSheet({
  isOpen,
  onClose,
  overlayKey = 'sheet',
  ariaLabel = 'Dialog',
  zIndexClass = 'z-50',
  children
}) {
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const touchStartYRef = useRef(null);

  const keyboardInset = useVisualViewportInset(isOpen);
  useBodyScrollLock(isOpen);
  useHistoryOverlay(isOpen, onClose, overlayKey);

  useEffect(() => {
    if (!isOpen) {
      setDragY(0);
      setIsDragging(false);
      touchStartYRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    touchStartYRef.current = e.touches[0].clientY;
    setIsDragging(true);
  };

  const handleTouchMove = (e) => {
    if (touchStartYRef.current === null) return;
    const deltaY = e.touches[0].clientY - touchStartYRef.current;
    if (deltaY > 0) {
      setDragY(deltaY);
    } else {
      setDragY(0);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (dragY > 72) {
      onClose?.();
    }
    setDragY(0);
    touchStartYRef.current = null;
  };

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex flex-col justify-end select-none`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onClick={onClose}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-150"
        style={{ opacity: Math.max(0.15, 1 - dragY / 280) }}
      />

      {/* Keyboard-Safe Draggable Sheet */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: `translateY(${dragY}px)`,
          marginBottom: keyboardInset > 0 ? `${keyboardInset}px` : undefined,
          transition: isDragging ? 'none' : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1), margin-bottom 150ms ease-out'
        }}
        className="relative z-10 bg-white rounded-t-3xl shadow-2xl max-h-[85dvh] flex flex-col overflow-hidden"
      >
        {/* Interactive Drag Handle Zone */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="pt-3 pb-2 flex items-center justify-center shrink-0 cursor-grab active:cursor-grabbing touch-none"
        >
          <div className="w-10 h-1 bg-neutral-300 rounded-full" />
        </div>

        {/* Scrollable Sheet Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>
  );
}
