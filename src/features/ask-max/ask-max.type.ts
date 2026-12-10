/**
 * A public source link returned with an answer.
 */
export type AskMaxCitationType = {
  title: string;
  url: string;
};

/**
 * A successful answer and the public source links that support it.
 */
export type AskMaxAnswerType = {
  status: 'answered';
  answer: string;
  citations: AskMaxCitationType[];
};

/**
 * Visitor-facing result of one submitted question.
 */
export type AskMaxResultType =
  AskMaxAnswerType | { status: 'noAnswer' | 'limit' | 'invalid' | 'unavailable' };

/**
 * State shown in the Ask about Max reply's live region.
 */
export type AskMaxReplyPropsType = {
  pending: boolean;
  result: AskMaxResultType | null;
};

/**
 * A submitted question identified independently of its text.
 */
export type AskMaxQuestionType = { id: string; question: string };

/**
 * A completed question and reply stored in the visitor’s browser.
 */
export type AskMaxTurnType = AskMaxQuestionType & { result: AskMaxResultType };

/**
 * Optional citations for an answer’s expandable details.
 */
export type AskMaxDetailsPropsType = { citations?: AskMaxCitationType[] };

/**
 * A question and its live or completed reply in the transcript.
 */
export type AskMaxExchangePropsType = { question: string; result: AskMaxResultType | null };

/**
 * Conversation panel state and its local history action.
 */
export type AskMaxThreadPropsType = {
  expanded: boolean;
  history: AskMaxTurnType[];
  pendingQuestion: AskMaxQuestionType | null;
  onClearHistory: () => void;
};
