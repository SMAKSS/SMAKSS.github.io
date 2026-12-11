import { buildAskMaxContext } from './ask-max-context.server';
import { getAskMaxLinkReply } from './ask-max-link-reply.server';
import { findAskMaxInlineLinks } from './ask-max-links.utils';
import type { AskMaxRequestInputType, AskMaxSourceType } from './ask-max-server.type';
import { ASK_MAX_QUESTION_LIMIT } from './ask-max.constants';
import type { AskMaxResultType } from './ask-max.type';

// cspell:words Kazemi SMAKSS kwargs
const MAX_BODY_BYTES = 3_000;
const MAX_COMPLETION_TOKENS = 250;
const MODEL = '@cf/google/gemma-4-26b-a4b-it';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/**
 * Reads only a bounded amount of request data, including on chunked uploads.
 */
const readBody = async (request: Request): Promise<unknown> => {
  if (request.body === null) {
    return null;
  }

  const decoder = new TextDecoder('utf-8', { fatal: true });
  let length = 0;
  let body = '';

  try {
    await request.body.pipeTo(
      new WritableStream<Uint8Array>({
        write(chunk) {
          length += chunk.byteLength;
          if (length > MAX_BODY_BYTES) {
            throw new RangeError('Ask about Max request exceeds the body limit.');
          }
          body += decoder.decode(chunk, { stream: true });
        },
      }),
    );

    return JSON.parse(body + decoder.decode()) as unknown;
  } catch {
    return null;
  }
};

/**
 * Resolves the model's citation references against the curated public records.
 */
const parseAnswer = (output: unknown, sources: readonly AskMaxSourceType[]): AskMaxResultType => {
  if (!isRecord(output)) {
    return { status: 'unavailable' };
  }

  const choice: unknown = Array.isArray(output.choices) ? output.choices[0] : undefined;
  const content =
    isRecord(choice) && isRecord(choice.message) ? choice.message.content : output.response;
  const result: unknown = typeof content === 'string' ? JSON.parse(content) : content;

  if (!isRecord(result) || !Array.isArray(result.sourceIds)) {
    return { status: 'unavailable' };
  }

  if (result.answer === null && result.sourceIds.length === 0) {
    return { status: 'noAnswer' };
  }

  const answer = typeof result.answer === 'string' ? result.answer.trim() : '';
  const references: unknown[] = result.sourceIds;
  const mentionedUrls = findAskMaxInlineLinks(answer).map(({ url }) => url);
  const citations = new Set([
    ...references.map((ref) => sources.find(({ id, url }) => ref === id || ref === url)),
    ...sources.filter(({ url }) => mentionedUrls.includes(url)),
  ]);

  if (answer.length === 0 || citations.size === 0 || citations.has(undefined)) {
    return { status: 'unavailable' };
  }

  return {
    status: 'answered',
    answer,
    citations: [...citations]
      .filter((source) => source !== undefined)
      .map(({ title, url }) => ({ title, url })),
  };
};

/**
 * Validates the visitor's question and reserves quota before running one inference.
 */
export const handleAskMaxRequest = async ({
  request,
  reserve,
  runModel,
}: AskMaxRequestInputType): Promise<Response> => {
  const respond = (result: AskMaxResultType, status = 200, headers: Record<string, string> = {}) =>
    Response.json(result, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

  if (request.method !== 'POST') {
    return respond({ status: 'invalid' }, 405, { Allow: 'POST' });
  }

  const origin = request.headers.get('Origin');
  if (origin !== null && origin !== new URL(request.url).origin) {
    return respond({ status: 'invalid' }, 403);
  }

  const mediaType = request.headers.get('Content-Type')?.split(';', 1)[0]?.trim().toLowerCase();
  if (mediaType !== 'application/json') {
    return respond({ status: 'invalid' }, 415);
  }

  const input = await readBody(request);
  const question =
    isRecord(input) && typeof input.question === 'string' ? input.question.trim() : '';
  if (question.length === 0 || question.length > ASK_MAX_QUESTION_LIMIT) {
    return respond({ status: 'invalid' }, 400);
  }

  const language = isRecord(input) && input.language === 'fa' ? 'Persian' : 'English';
  const linkReply = getAskMaxLinkReply({
    question,
    language: language === 'Persian' ? 'fa' : 'en',
    previousSources: isRecord(input) ? input.previousSources : undefined,
  });
  if (linkReply) {
    return respond(linkReply);
  }

  try {
    const retryAfter = await reserve();
    if (retryAfter > 0) {
      return respond({ status: 'limit' }, 429, { 'Retry-After': String(retryAfter) });
    }

    const { instructions, prompt, sources } = buildAskMaxContext({ question, language });
    const output = await runModel(MODEL, {
      messages: [
        { role: 'system', content: instructions },
        { role: 'user', content: prompt },
      ],
      max_completion_tokens: MAX_COMPLETION_TOKENS,
      chat_template_kwargs: { enable_thinking: false },
      response_format: { type: 'json_object' },
    });
    const result = parseAnswer(output, sources);
    return respond(result, result.status === 'unavailable' ? 503 : 200);
  } catch {
    return respond({ status: 'unavailable' }, 503);
  }
};
