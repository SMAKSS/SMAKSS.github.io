// @vitest-environment jsdom

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AskMax } from './AskMax';

describe('floating Ask about Max composer', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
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

    expect(action?.type).toBe('button');
    act(() => action?.click());
    expect(panel?.hidden).toBe(false);
    expect(action?.getAttribute('aria-expanded')).toBe('true');

    field?.focus();
    act(() => {
      field?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(panel?.hidden).toBe(true);
    expect(document.activeElement).toBe(action);
    expect(field?.closest('[hidden]')).toBeNull();
    expect(request).not.toHaveBeenCalled();
  });

  it('uses the same control to submit a draft and to reopen the answer with its citation', async () => {
    const url = 'https://github.com/SMAKSS/react-scroll-direction';
    const request = vi.fn().mockResolvedValue(
      Response.json({
        status: 'answered',
        answer: 'Max maintains React Scroll Direction.',
        citations: [{ title: 'React Scroll Direction', url }],
      }),
    );
    vi.stubGlobal('fetch', request);
    const field = container.querySelector('input');
    const panel = container.querySelector<HTMLElement>('#ask-max-panel');
    const action = container.querySelector('button');

    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(
        field,
        'What does Max maintain?',
      );
      field?.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(action?.type).toBe('submit');
    await act(async () => {
      action?.click();
      await Promise.resolve();
    });

    expect(request).toHaveBeenCalledOnce();
    expect(panel?.hidden).toBe(false);
    expect(panel?.querySelector('a')?.href).toBe(url);
    expect(action?.type).toBe('button');

    act(() => action?.click());
    expect(panel?.hidden).toBe(true);
    act(() => action?.click());
    expect(panel?.querySelector('a')?.href).toBe(url);
    expect(panel?.textContent).toContain('What does Max maintain?');
    expect(field?.value).toBe('');
    expect(request).toHaveBeenCalledOnce();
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
});
