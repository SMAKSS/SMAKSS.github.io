// @vitest-environment jsdom

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AskMax } from './AskMax';
import { ASK_MAX_HISTORY_KEY } from './ask-max.constants';

describe('floating Ask about Max composer', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    act(() => {
      root.render(<AskMax />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('toggles the panel from the empty composer without making a request', () => {
    const request = vi.fn();
    vi.stubGlobal('fetch', request);
    const field = container.querySelector('input');
    const action = container.querySelector('button');
    const panel = container.querySelector<HTMLElement>('#ask-max-panel');
    expect(field).toBeInstanceOf(HTMLInputElement);
    expect(panel?.hidden).toBe(true);
    expect(field?.placeholder).toBe('Ask about Max…');

    expect(action?.type).toBe('button');
    act(() => action?.click());
    expect(panel?.hidden).toBe(false);
    expect(action?.getAttribute('aria-expanded')).toBe('true');
    expect(field?.placeholder).toBe('Ask a question…');

    field?.focus();
    act(() => {
      field?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(panel?.hidden).toBe(true);
    expect(field?.placeholder).toBe('Ask about Max…');
    expect(document.activeElement).toBe(action);
    expect(field?.closest('[hidden]')).toBeNull();
    expect(request).not.toHaveBeenCalled();
  });

  it('keeps citations and the disclosure collapsed for each new answer', async () => {
    const url = 'https://github.com/SMAKSS/react-scroll-direction';
    const question = 'What does Max maintain?';
    const request = vi.fn(() =>
      Promise.resolve(
        Response.json({
          status: 'answered',
          answer: 'Max maintains React Scroll Direction.',
          citations: [{ title: 'React Scroll Direction', url }],
        }),
      ),
    );
    vi.stubGlobal('fetch', request);
    const field = container.querySelector('input');
    const panel = container.querySelector<HTMLElement>('#ask-max-panel');
    const action = container.querySelector('button');
    const askQuestion = async (text: string) => {
      act(() => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(
          field,
          text,
        );
        field?.dispatchEvent(new Event('input', { bubbles: true }));
      });
      expect(action?.type).toBe('submit');
      await act(async () => {
        action?.click();
        await Promise.resolve();
      });
    };

    await askQuestion(question);
    const details = panel?.querySelector('details');
    expect(request).toHaveBeenCalledOnce();
    expect(panel?.hidden).toBe(false);
    expect(panel?.querySelector('output')?.textContent).toBe(
      'Max maintains React Scroll Direction.',
    );
    expect(details?.open).toBe(false);
    expect(action?.type).toBe('button');

    act(() => details?.querySelector('summary')?.click());
    expect(details?.open).toBe(true);
    expect(details?.querySelector('a')?.href).toBe(url);
    expect(details?.textContent).toContain('AI-generated');

    act(() => action?.click());
    expect(panel?.hidden).toBe(true);
    act(() => action?.click());
    expect(details?.open).toBe(true);
    expect(panel?.textContent).toContain(question);
    expect(field?.value).toBe('');
    expect(request).toHaveBeenCalledOnce();

    const followUp = 'Where is that package?';
    await askQuestion(followUp);
    expect(details?.open).toBe(true);
    expect(panel?.querySelectorAll('details')[1]?.open).toBe(false);
    expect(request).toHaveBeenCalledTimes(2);

    act(() => root.unmount());
    root = createRoot(container);
    act(() => root.render(<AskMax />));
    act(() => container.querySelector('button')?.click());
    const restoredPanel = container.querySelector('#ask-max-panel');
    expect(restoredPanel?.textContent).toContain(question);
    expect(restoredPanel?.textContent).toContain(followUp);
    expect(restoredPanel?.querySelectorAll('output')).toHaveLength(2);
    const restoredDetails = restoredPanel?.querySelector('details');
    expect(restoredDetails?.open).toBe(false);
    act(() => restoredDetails?.querySelector('summary')?.click());
    expect(restoredDetails?.querySelector('a')?.href).toBe(url);
    expect(request).toHaveBeenCalledTimes(2);

    act(() => restoredPanel?.querySelector('button')?.click());
    expect(restoredPanel?.hasAttribute('hidden')).toBe(false);
    expect(restoredPanel?.textContent).not.toContain(question);
    expect(localStorage.getItem(ASK_MAX_HISTORY_KEY)).toBeNull();
  });

  it('links cited URLs in the reply and leaves other destinations as text', async () => {
    const url = 'https://github.com/SMAKSS/react-scroll-direction';
    const otherUrl = 'https://example.org';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        Response.json({
          status: 'answered',
          answer: `Open the [project on GitHub](${url}) or visit ${url}. See ${otherUrl}. [Invalid](javascript:alert(1))`,
          citations: [{ title: 'React Scroll Direction', url }],
        }),
      ),
    );
    const field = container.querySelector('input');
    const action = container.querySelector('button');

    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(
        field,
        'Where is the project?',
      );
      field?.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      action?.click();
      await Promise.resolve();
    });

    const reply = container.querySelector('output');
    const links = Array.from(reply?.querySelectorAll('a') ?? []);
    expect(links.map((link) => [link.textContent, link.href])).toEqual([
      ['project on GitHub', url],
      ['React Scroll Direction', url],
    ]);
    for (const link of links) {
      expect(link.target).toBe('_blank');
      expect(link.relList.contains('noopener')).toBe(true);
      expect(link.relList.contains('noreferrer')).toBe(true);
    }
    expect(reply?.textContent).toContain(`See ${otherUrl}.`);
    expect(reply?.textContent).toContain('[Invalid](javascript:alert(1))');
    expect(container.querySelector('details')?.open).toBe(false);
  });

  it('preserves a draft when the answer panel is dismissed from outside the composer', () => {
    const field = container.querySelector('input');
    const panel = container.querySelector<HTMLElement>('#ask-max-panel');
    act(() => {
      container.querySelector('button')?.click();
    });
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(
        field,
        'A draft to keep',
      );
      field?.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(panel?.hidden).toBe(false);

    act(() => document.body.click());
    expect(panel?.hidden).toBe(true);
    expect(field?.value).toBe('A draft to keep');
  });

  it('keeps the conversation usable when browser storage cannot save it', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage full', 'QuotaExceededError');
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(Response.json({ status: 'noAnswer' }))),
    );
    const field = container.querySelector('input');
    const action = container.querySelector<HTMLButtonElement>('form button');

    for (const question of ['First question', 'Second question']) {
      act(() => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(
          field,
          question,
        );
        field?.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await act(async () => {
        action?.click();
        await Promise.resolve();
      });
    }

    const questions = container.querySelectorAll('.ask-max-sent-question');
    expect(Array.from(questions, (entry) => entry.textContent)).toEqual([
      'First question',
      'Second question',
    ]);
    expect(localStorage.getItem(ASK_MAX_HISTORY_KEY)).toBeNull();
  });
});
