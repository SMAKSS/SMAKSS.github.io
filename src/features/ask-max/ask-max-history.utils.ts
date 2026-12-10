import { ASK_MAX_HISTORY_KEY, ASK_MAX_HISTORY_LIMIT } from './ask-max.constants';
import type { AskMaxCitationType, AskMaxResultType, AskMaxTurnType } from './ask-max.type';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isCitation = (value: unknown): value is AskMaxCitationType =>
  isRecord(value) &&
  typeof value.title === 'string' &&
  typeof value.url === 'string' &&
  value.url.startsWith('https://') &&
  URL.canParse(value.url);

const isResult = (value: unknown): value is AskMaxResultType => {
  if (!isRecord(value)) {
    return false;
  }

  switch (value.status) {
    case 'answered':
      return (
        typeof value.answer === 'string' &&
        Array.isArray(value.citations) &&
        value.citations.every(isCitation)
      );
    case 'noAnswer':
    case 'limit':
    case 'invalid':
    case 'unavailable':
      return true;
    default:
      return false;
  }
};

const isTurn = (value: unknown): value is AskMaxTurnType =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.question === 'string' &&
  isResult(value.result);

/**
 * Reads completed exchanges, returning null if browser storage cannot be read.
 */
export const readAskMaxHistory = (): AskMaxTurnType[] | null => {
  try {
    const savedHistory = localStorage.getItem(ASK_MAX_HISTORY_KEY);
    const parsedHistory: unknown = savedHistory === null ? [] : JSON.parse(savedHistory);
    return Array.isArray(parsedHistory)
      ? parsedHistory.slice(-ASK_MAX_HISTORY_LIMIT).filter(isTurn)
      : [];
  } catch {
    return null;
  }
};

/**
 * Saves completed exchanges locally when browser storage is available.
 */
export const writeAskMaxHistory = (history: AskMaxTurnType[]): boolean => {
  try {
    if (history.length === 0) {
      localStorage.removeItem(ASK_MAX_HISTORY_KEY);
    } else {
      localStorage.setItem(ASK_MAX_HISTORY_KEY, JSON.stringify(history));
    }
    return true;
  } catch {
    return false;
  }
};
