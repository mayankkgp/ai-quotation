import { useState, useEffect, useRef } from 'react';

/**
 * Returns true on primary touch devices (phones/tablets without hardware keyboard),
 * used to avoid hijacking the mobile Return key on multi-line textareas.
 */
export function isTouchPrimaryDevice() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

/**
 * Tracks the height of the mobile software keyboard via window.visualViewport
 * so fixed bottom sheets stay visible above the keyboard on iOS Safari and Android Chrome.
 */
export function useVisualViewportInset(isActive = true) {
  const [keyboardInset, setKeyboardInset] = useState(0);

  useEffect(() => {
    if (!isActive || typeof window === 'undefined' || !window.visualViewport) {
      setKeyboardInset(0);
      return;
    }

    const vv = window.visualViewport;

    const updateInset = () => {
      const occluded = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      // Ignore tiny browser toolbar fluctuations (< 40px)
      setKeyboardInset(occluded > 40 ? Math.round(occluded) : 0);
    };

    updateInset();
    vv.addEventListener('resize', updateInset);
    vv.addEventListener('scroll', updateInset);

    return () => {
      vv.removeEventListener('resize', updateInset);
      vv.removeEventListener('scroll', updateInset);
    };
  }, [isActive]);

  return keyboardInset;
}

let bodyLockCount = 0;
let savedBodyOverflow = '';

/**
 * Prevents background document scroll chaining when one or more mobile drawers/sheets are open.
 * Reference-counted so nested overlays (e.g. a sheet opened inside the drawer) keep scroll locked
 * until every overlay closes.
 */
export function useBodyScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked || typeof document === 'undefined') return;

    if (bodyLockCount === 0) {
      savedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    bodyLockCount += 1;

    return () => {
      bodyLockCount = Math.max(0, bodyLockCount - 1);
      if (bodyLockCount === 0) {
        document.body.style.overflow = savedBodyOverflow;
      }
    };
  }, [isLocked]);
}

const overlayStack = [];
let reusableOverlayToken = null;
let overlaySeq = 0;

/**
 * Integrates a mobile overlay (drawer, sheet, or sub-view) with the browser Back button
 * and edge-swipe back gesture so pressing Back closes strictly the topmost overlay.
 */
export function useHistoryOverlay(isOpen, onClose, overlayKey) {
  const pushedRef = useRef(false);
  const closedByPopRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;

    closedByPopRef.current = false;
    overlaySeq += 1;
    const stateToken = `fabrito_mobile_${overlayKey}_${overlaySeq}`;

    try {
      if (reusableOverlayToken && window.history.state?.__fabritoOverlay === reusableOverlayToken) {
        reusableOverlayToken = null;
        window.history.replaceState(
          { ...(window.history.state || {}), __fabritoOverlay: stateToken },
          ''
        );
      } else {
        window.history.pushState(
          { ...(window.history.state || {}), __fabritoOverlay: stateToken },
          ''
        );
      }
      pushedRef.current = true;
      overlayStack.push(stateToken);
    } catch {
      pushedRef.current = false;
    }

    const handlePopState = () => {
      if (!pushedRef.current) return;
      const isTopmost = overlayStack[overlayStack.length - 1] === stateToken;
      const wasPoppedFromHistory = window.history.state?.__fabritoOverlay !== stateToken;
      if (isTopmost && wasPoppedFromHistory) {
        overlayStack.pop();
        pushedRef.current = false;
        closedByPopRef.current = true;
        onCloseRef.current?.();
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      const idx = overlayStack.lastIndexOf(stateToken);
      if (idx !== -1) {
        overlayStack.splice(idx, 1);
      }
      // If closed via UI tap/swipe/escape (not popstate), allow an immediately-mounted
      // replacement sheet to reuse this history entry; otherwise clean it up via history.back().
      if (pushedRef.current && !closedByPopRef.current) {
        pushedRef.current = false;
        reusableOverlayToken = stateToken;
        Promise.resolve().then(() => {
          if (reusableOverlayToken === stateToken) {
            reusableOverlayToken = null;
            if (window.history.state?.__fabritoOverlay === stateToken) {
              try {
                window.history.back();
              } catch {
                // Ignore history restrictions in sandboxed iframes
              }
            }
          }
        });
      }
    };
  }, [isOpen, overlayKey]);
}
