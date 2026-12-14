import { useState, useEffect } from 'react';

const MOBILE_MEDIA_QUERY = '(max-width: 1023px)';

/**
 * Reactive viewport hook that returns true below the desktop 1024px threshold.
 * Ensures desktop (>= 1024px) renders the existing desktop layout untouched.
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia(MOBILE_MEDIA_QUERY);

    const handleChange = (event) => {
      setIsMobile(event.matches);
    };

    // Sync once on mount in case viewport changed before hydration
    setIsMobile(mediaQuery.matches);

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  return isMobile;
}
