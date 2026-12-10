import { useEffect, useRef, useState } from 'react';
import { readAskMaxHistory, writeAskMaxHistory } from './ask-max-history.utils';
import { ASK_MAX_HISTORY_KEY, ASK_MAX_HISTORY_LIMIT } from './ask-max.constants';
import type { AskMaxTurnType } from './ask-max.type';

/**
 * Keeps a bounded transcript in this browser and restores it after hydration.
 */
export const useAskMaxHistory = () => {
  const [history, setHistory] = useState<AskMaxTurnType[]>([]);
  const storageWriteFailed = useRef(false);

  useEffect(() => {
    setHistory(readAskMaxHistory() ?? []);

    const syncHistory = (event: StorageEvent) => {
      if (
        !storageWriteFailed.current &&
        (event.key === ASK_MAX_HISTORY_KEY || event.key === null)
      ) {
        setHistory(readAskMaxHistory() ?? []);
      }
    };

    window.addEventListener('storage', syncHistory);
    return () => window.removeEventListener('storage', syncHistory);
  }, []);

  const appendTurn = (turn: AskMaxTurnType) => {
    const latestHistory = storageWriteFailed.current ? history : (readAskMaxHistory() ?? history);
    const nextHistory = [...latestHistory, turn].slice(-ASK_MAX_HISTORY_LIMIT);
    setHistory(nextHistory);
    storageWriteFailed.current = !writeAskMaxHistory(nextHistory);
  };

  const clearHistory = () => {
    setHistory([]);
    storageWriteFailed.current = !writeAskMaxHistory([]);
  };

  return { appendTurn, clearHistory, history };
};
