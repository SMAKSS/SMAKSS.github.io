/**
 * A public source link returned with an answer.
 */
export type AskMaxCitationType = {
  title: string;
  url: string;
};

/**
 * Visitor-facing result of one submitted question.
 */
export type AskMaxResultType =
  | { status: 'answered'; answer: string; citations: AskMaxCitationType[] }
  | { status: 'noAnswer' | 'limit' | 'invalid' | 'unavailable' };
