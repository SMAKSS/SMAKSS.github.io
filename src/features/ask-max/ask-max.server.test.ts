// cspell:words SMAKSS kwargs
import { describe, expect, it, vi } from 'vitest';
import type { AskMaxModelInputType } from './ask-max-server.type';
import { ASK_MAX_QUESTION_LIMIT } from './ask-max.constants';
import { handleAskMaxRequest } from './ask-max.server';

const ENDPOINT = 'https://smakss.com/api/ask-max';
const question = (body: string) =>
  new Request(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
describe('Ask about Max endpoint', () => {
  it('reserves one attempt and returns only the public links for cited sources', async () => {
    const reserve = vi.fn().mockResolvedValue(0);
    const runModel = vi.fn((_model: string, input: AskMaxModelInputType) => {
      expect(reserve).toHaveBeenCalledOnce();
      expect(input.messages[0]?.content).toContain('https://github.com/SMAKSS/convert-numbers');
      expect(input.messages[1]?.content).toContain('Question: What is Convert Numbers?');
      expect(input.max_completion_tokens).toBe(250);
      expect(input.chat_template_kwargs.enable_thinking).toBe(false);
      return Promise.resolve({
        choices: [
          {
            message: {
              content: JSON.stringify({
                answer: 'It converts between English, Persian and Arabic digits.',
                sourceIds: ['numbers-project', 'numbers-project'],
                url: 'https://untrusted.example',
              }),
            },
          },
        ],
      });
    });

    const response = await handleAskMaxRequest({
      request: question(JSON.stringify({ question: ' What is Convert Numbers? ' })),
      reserve,
      runModel,
    });

    expect(runModel).toHaveBeenCalledOnce();
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({
      status: 'answered',
      answer: 'It converts between English, Persian and Arabic digits.',
      citations: [
        { title: 'Convert Numbers · GitHub', url: 'https://github.com/SMAKSS/convert-numbers' },
      ],
    });
  });

  it('keeps a maximum-length multibyte question within the prompt budget', async () => {
    const input = '界'.repeat(ASK_MAX_QUESTION_LIMIT);
    const runModel = vi.fn().mockResolvedValue({ response: { answer: null, sourceIds: [] } });
    const response = await handleAskMaxRequest({
      request: question(JSON.stringify({ question: input, language: 'fa' })),
      reserve: vi.fn().mockResolvedValue(0),
      runModel,
    });

    expect(response.status).toBe(200);
    expect(runModel).toHaveBeenCalledOnce();
  });

  it('keeps the daily cap ahead of any inference and exposes the reset wait', async () => {
    const runModel = vi.fn();
    const response = await handleAskMaxRequest({
      request: question(JSON.stringify({ question: 'What does Max write about?' })),
      reserve: vi.fn().mockResolvedValue(1234),
      runModel,
    });

    expect(runModel).not.toHaveBeenCalled();
    expect(response.status).toBe(429);
    expect(response.headers.get('Retry-After')).toBe('1234');
    expect(await response.json()).toEqual({ status: 'limit' });
  });

  it('does not use quota for blanks, oversized input, invalid JSON, or cross-origin requests', async () => {
    const reserve = vi.fn();
    const runModel = vi.fn();
    const cases = [
      [question(JSON.stringify({ question: ' ' })), 400],
      [question(JSON.stringify({ question: 'a'.repeat(ASK_MAX_QUESTION_LIMIT + 1) })), 400],
      [question(JSON.stringify({ question: 'x', extra: 'a'.repeat(4_000) })), 400],
      [question('{'), 400],
      [new Request(ENDPOINT), 405],
      [
        new Request(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Origin: 'https://example.com' },
          body: JSON.stringify({ question: 'What did Max build?' }),
        }),
        403,
      ],
    ] as const;

    for (const [request, status] of cases) {
      const response = await handleAskMaxRequest({ request, reserve, runModel });
      expect(response.status).toBe(status);
    }
    expect(reserve).not.toHaveBeenCalled();
    expect(runModel).not.toHaveBeenCalled();
  });

  it.each([
    [{ response: { answer: null, sourceIds: [] } }, 200, 'noAnswer'],
    [{ response: { answer: 'Unsupported answer', sourceIds: ['made-up'] } }, 503, 'unavailable'],
    [{ response: 'invalid output' }, 503, 'unavailable'],
  ])('handles missing evidence or invalid output %#', async (output, status, expected) => {
    const response = await handleAskMaxRequest({
      request: question(JSON.stringify({ question: 'معنی این چیست؟', language: 'fa' })),
      reserve: vi.fn().mockResolvedValue(0),
      runModel: vi.fn().mockResolvedValue(output),
    });

    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ status: expected });
  });

  it('fails closed when the shared quota store is unavailable', async () => {
    const runModel = vi.fn();
    const response = await handleAskMaxRequest({
      request: question(JSON.stringify({ question: 'Who is Max?' })),
      reserve: vi.fn().mockRejectedValue(new Error('Unavailable')),
      runModel,
    });

    expect(response.status).toBe(503);
    expect(runModel).not.toHaveBeenCalled();
  });
});
