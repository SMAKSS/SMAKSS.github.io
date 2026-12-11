/**
 * The bounded Workers AI input accepted by the feature's model adapter.
 */
export type AskMaxModelInputType = {
  messages: { role: 'system' | 'user'; content: string }[];
  max_completion_tokens: number;
  chat_template_kwargs: { enable_thinking: false };
  response_format: { type: 'json_object' };
};

/**
 * Request and Worker bindings needed to answer one question.
 */
export type AskMaxRequestInputType = {
  request: Request;
  reserve: () => Promise<number>;
  runModel: (
    model: '@cf/google/gemma-4-26b-a4b-it',
    input: AskMaxModelInputType,
  ) => Promise<unknown>;
};

/**
 * Inputs for replying to a general request for links without a model call.
 */
export type AskMaxLinkRequestType = {
  question: string;
  language: 'en' | 'fa';
  previousSources: unknown;
};

/**
 * A public item that can be included as evidence and returned as a citation.
 */
export type AskMaxSourceType = {
  id: string;
  title: string;
  url: string;
  summary: string;
  collection?: 'npm' | 'hackernoon' | 'hashnode';
};

/**
 * A question and site language used to assemble the bounded model context.
 */
export type AskMaxContextInputType = {
  question: string;
  language: 'English' | 'Persian';
};
