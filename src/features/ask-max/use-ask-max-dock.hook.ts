import { useEffect, useRef } from 'react';

/**
 * Keeps the composer above the mobile keyboard when the visual viewport shrinks.
 */
export const useAskMaxDock = () => {
  const dockRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const dock = dockRef.current;
    const viewport = window.visualViewport;
    if (dock === null || !viewport) {
      return;
    }

    const updateOffset = () => {
      const offset =
        viewport.scale === 1
          ? Math.max(
              0,
              document.documentElement.clientHeight - viewport.height - viewport.offsetTop,
            )
          : 0;
      dock.style.setProperty('--ask-max-keyboard-offset', `${String(offset)}px`);
    };

    updateOffset();
    viewport.addEventListener('resize', updateOffset);
    viewport.addEventListener('scroll', updateOffset);
    return () => {
      viewport.removeEventListener('resize', updateOffset);
      viewport.removeEventListener('scroll', updateOffset);
    };
  }, []);

  return dockRef;
};
