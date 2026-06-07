import React, { useEffect, useRef, useState } from 'react';
import { loadingManager } from '../api/loadingManager';
import GlobalLoader from '../components/GlobalLoader/GlobalLoader';

const SHOW_DELAY_MS = 200;

export function LoadingProvider({ children }) {
  const [visible, setVisible] = useState(false);
  const showTimerRef = useRef(null);
  const pendingRef = useRef(false);

  useEffect(() => {
    const clearShowTimer = () => {
      if (showTimerRef.current) {
        clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }
    };

    const unsubscribe = loadingManager.subscribe((isLoading) => {
      pendingRef.current = isLoading;

      if (isLoading) {
        if (!showTimerRef.current) {
          showTimerRef.current = setTimeout(() => {
            showTimerRef.current = null;
            if (pendingRef.current) setVisible(true);
          }, SHOW_DELAY_MS);
        }
        return;
      }

      clearShowTimer();
      setVisible(false);
    });

    return () => {
      clearShowTimer();
      unsubscribe();
    };
  }, []);

  return (
    <>
      {children}
      <GlobalLoader visible={visible} />
    </>
  );
}
