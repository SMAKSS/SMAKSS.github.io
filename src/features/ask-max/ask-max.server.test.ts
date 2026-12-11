// cspell:words SMAKSS kwargs
import { describe, expect, it, vi } from 'vitest';
import type { AskMaxModelInputType } from './ask-max-server.type';
import { ASK_MAX_QUESTION_LIMIT } from './ask-max.constants';
import { handleAskMaxRequest } from './ask-max.server';
import type { AskMaxResultType } from './ask-max.type';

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
                sourceIds: ['numbers-project', 'https://github.com/SMAKSS/convert-numbers'],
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

  it('guides recruiter questions toward a sourced role-fit answer and interview follow-up', async () => {
    const answer =
      'I’d shortlist Max for a role that owns products end to end. He cut fintech partner onboarding from about eight weeks to two. Ask him what he changed first and how he measured the improvement.';
    const runModel = vi.fn((_model: string, input: AskMaxModelInputType) => {
      const [instructions, visitor] = input.messages;
      expect(instructions?.content).toContain('For hiring, state fit');
      expect(instructions?.content).toContain('suggest one interview question');
      expect(instructions?.content).toContain(
        'For specific roles, lead with relevant work and flag required evidence gaps',
      );
      expect(visitor).toEqual({
        role: 'user',
        content: 'Site language: English\nQuestion: Should we hire him?',
      });
      return Promise.resolve({
        response: { answer, sourceIds: ['https://smakss.com/professional-profile.json'] },
      });
    });

    const response = await handleAskMaxRequest({
      request: question(JSON.stringify({ question: 'Should we hire him?' })),
      reserve: vi.fn().mockResolvedValue(0),
      runModel,
    });

    expect(runModel).toHaveBeenCalledOnce();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      status: 'answered',
      answer,
      citations: [
        {
          title: 'Max Kazemi · Professional profile',
          url: 'https://smakss.com/professional-profile.json',
        },
      ],
    });
  });

  it('keeps a maximum-length multibyte question within the prompt budget', async () => {
    const topic = 'random-array-element ';
    const input = topic + '界'.repeat(ASK_MAX_QUESTION_LIMIT - topic.length);
    const runModel = vi.fn((_model: string, { messages }: AskMaxModelInputType) => {
      expect(
        Buffer.byteLength(messages.map(({ content }) => content).join('')),
      ).toBeLessThanOrEqual(4_500);
      expect(messages[0]?.content).toContain(
        'https://www.npmjs.com/package/@smakss/random-array-element',
      );
      return Promise.resolve({ response: { answer: null, sourceIds: [] } });
    });
    const response = await handleAskMaxRequest({
      request: question(JSON.stringify({ question: input, language: 'fa' })),
      reserve: vi.fn().mockResolvedValue(0),
      runModel,
    });

    expect(response.status).toBe(200);
    expect(runModel).toHaveBeenCalledOnce();
  });

  it.each([
    ['What npm packages has Max published?', 7, 'www.npmjs.com/package/@smakss/'],
    ['List all HackerNoon stories', 7, 'hackernoon.com/'],
    ['What articles has Max written on Hashnode?', 5, 'smakss.hashnode.dev/'],
    ['Show me all of Max’s articles', 12, ''],
    ['فهرست مقاله‌های Hashnode', 5, 'smakss.hashnode.dev/'],
  ])('lists the full catalog for %s without using inference', async (input, count, domain) => {
    const reserve = vi.fn();
    const runModel = vi.fn();
    const response = await handleAskMaxRequest({
      request: question(JSON.stringify({ question: input })),
      reserve,
      runModel,
    });

    expect(response.status).toBe(200);
    const result = (await response.json()) as AskMaxResultType;
    expect(result.status).toBe('answered');
    if (result.status === 'answered') {
      expect(result.citations).toHaveLength(count);
      expect(new Set(result.citations.map(({ url }) => url)).size).toBe(count);
      for (const { url } of result.citations) {
        expect(url).toContain(`https://${domain}`);
        expect(result.answer).toContain(`](${url})`);
      }
    }
    expect(reserve).not.toHaveBeenCalled();
    expect(runModel).not.toHaveBeenCalled();
  });

  it.each([
    ['What is his LinkedIn profile?', 'linkedin-profile', 'https://www.linkedin.com/in/smakss/'],
    [
      'Where are his Stack Overflow answers?',
      'stackoverflow-answers',
      'https://stackoverflow.com/users/11908502/smakss?tab=answers',
    ],
    [
      'What did Max write about Shopify pricing?',
      'shopify-pricing-article',
      'https://hackernoon.com/navigating-the-complexities-of-pricing-strategy-in-a-shopify-tech-startup',
    ],
    [
      'Does Max have a Hashnode post on practical one-on-one meetings?',
      'one-on-ones-article',
      'https://smakss.hashnode.dev/practical-tips-for-effective-one-on-one-meetings',
    ],
  ])('includes the evidence and accepts its citation for %s', async (input, id, url) => {
    const runModel = vi.fn((_model: string, { messages }: AskMaxModelInputType) => {
      expect(messages[0]?.content).toContain(url);
      return Promise.resolve({
        response: { answer: 'Here is the relevant source.', sourceIds: [id] },
      });
    });
    const response = await handleAskMaxRequest({
      request: question(JSON.stringify({ question: input })),
      reserve: vi.fn().mockResolvedValue(0),
      runModel,
    });

    expect(runModel).toHaveBeenCalledOnce();
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      status: 'answered',
      citations: [{ url }],
    });
  });

  it('pairs engineering enablement with the two-team architecture example for general Staff questions', async () => {
    const url = 'https://smakss.com/professional-profile.json';
    const answer =
      'Multiple teams adopted Max’s engineering tools for docs, static checks and end-to-end tests. Six engineers across two teams also adopted the shared frontend patterns he introduced.';
    const runModel = vi.fn((_model: string, { messages }: AskMaxModelInputType) => {
      expect(messages[0]?.content).toContain(
        'For general Staff or Principal fit, lead with AI tooling adoption, then the two-team architecture example',
      );
      expect(messages[0]?.content).toContain('at most 90 words');
      expect(messages[0]?.content).toContain('For a named project, use only its outcomes');
      expect(messages[0]?.content).toContain('Enabled 15 more partners.\nOther fintech work:');
      expect(messages[0]?.content).toContain('Distinguish tool adoption from workshop attendance');
      expect(messages[0]?.content).toContain('adopted by six engineers in two teams');
      expect(messages[0]?.content).toContain('used by 45 engineers across the company');
      expect(messages[0]?.content).toContain('workshop for 45 engineers');
      expect(messages[0]?.content).toContain('automated Kubernetes deployments');
      expect(messages[0]?.content).toContain('Cluster ownership is undocumented');
      expect(messages[0]?.content).toContain(url);
      return Promise.resolve({ response: { answer, sourceIds: ['profile'] } });
    });

    const response = await handleAskMaxRequest({
      request: question(JSON.stringify({ question: 'Should we hire him for a staff role?' })),
      reserve: vi.fn().mockResolvedValue(0),
      runModel,
    });

    expect(response.status).toBe(200);
    expect(runModel).toHaveBeenCalledOnce();
    expect(await response.json()).toEqual({
      status: 'answered',
      answer,
      citations: [{ title: 'Max Kazemi · Professional profile', url }],
    });
  });

  it('returns a useful set of public links for a general request without using quota', async () => {
    const reserve = vi.fn();
    const runModel = vi.fn();
    const response = await handleAskMaxRequest({
      request: question(JSON.stringify({ question: 'can you give me links?' })),
      reserve,
      runModel,
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      status: 'answered',
      answer: expect.stringContaining('[About Max](https://smakss.com/about)') as unknown,
    });
    expect(reserve).not.toHaveBeenCalled();
    expect(runModel).not.toHaveBeenCalled();
  });

  it.each([
    { title: 'Convert Numbers · GitHub', url: 'https://github.com/SMAKSS/convert-numbers' },
    {
      title: 'Max Kazemi · Professional profile',
      url: 'https://smakss.com/professional-profile.json',
    },
  ])('uses the verified recent source $title for a link follow-up', async ({ title, url }) => {
    const reserve = vi.fn();
    const response = await handleAskMaxRequest({
      request: question(
        JSON.stringify({
          question: 'Could you share the links?',
          previousSources: [url, 'https://untrusted.example'],
        }),
      ),
      reserve,
      runModel: vi.fn(),
    });

    expect(await response.json()).toEqual({
      status: 'answered',
      answer: 'Here are the links.\n\n• [' + title + '](' + url + ')',
      citations: [{ title, url }],
    });
    expect(reserve).not.toHaveBeenCalled();
  });

  it('includes curated URLs mentioned in the answer even when omitted from the source IDs', async () => {
    const url = 'https://github.com/SMAKSS/convert-numbers';
    const response = await handleAskMaxRequest({
      request: question(JSON.stringify({ question: 'Where is the Convert Numbers repository?' })),
      reserve: vi.fn().mockResolvedValue(0),
      runModel: vi.fn().mockResolvedValue({
        response: { answer: 'It is available at ' + url + '.', sourceIds: ['profile'] },
      }),
    });

    expect(await response.json()).toEqual({
      status: 'answered',
      answer: 'It is available at ' + url + '.',
      citations: [
        {
          title: 'Max Kazemi · Professional profile',
          url: 'https://smakss.com/professional-profile.json',
        },
        { title: 'Convert Numbers · GitHub', url },
      ],
    });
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
    [
      { response: { answer: 'Unsupported answer', sourceIds: ['https://untrusted.example'] } },
      503,
      'unavailable',
    ],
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
