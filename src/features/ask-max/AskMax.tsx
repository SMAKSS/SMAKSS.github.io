import { Button } from '@components/Button';
import { ArrowIcon } from '@components/Icon';
import { Input } from '@components/Input';
import { Text } from '@components/Text';
import { useAppTranslation } from '@i18n/use-app-translation.hook';
import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { ASK_MAX_QUESTION_LIMIT } from './ask-max.constants';
import './ask-max.css';
import type { AskMaxResultType } from './ask-max.type';

/**
 * Lets visitors ask a question and follow the public sources cited in its answer.
 */
export const AskMax = () => {
  const { currentLanguage, t } = useAppTranslation();
  const [question, setQuestion] = useState('');
  const [submittedQuestion, setSubmittedQuestion] = useState('');
  const [result, setResult] = useState<AskMaxResultType | null>(null);
  const [pending, setPending] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const dockRef = useRef<HTMLElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const trimmedQuestion = question.trim();
  const hasDraft = trimmedQuestion.length > 0;

  useEffect(() => {
    const dock = dockRef.current;
    const viewport = window.visualViewport;
    if (dock === null || !viewport) {
      return;
    }

    const updateOffset = () => {
      const offset =
        viewport.scale === 1
          ? Math.max(
              0,
              document.documentElement.clientHeight - viewport.height - viewport.offsetTop,
            )
          : 0;
      dock.style.setProperty('--ask-max-keyboard-offset', `${String(offset)}px`);
    };

    updateOffset();
    viewport.addEventListener('resize', updateOffset);
    viewport.addEventListener('scroll', updateOffset);
    return () => {
      viewport.removeEventListener('resize', updateOffset);
      viewport.removeEventListener('scroll', updateOffset);
    };
  }, []);

  useEffect(() => {
    if (!expanded) {
      return;
    }

    const closeOutside = (event: MouseEvent) => {
      if (event.target instanceof Node && !dockRef.current?.contains(event.target)) {
        setExpanded(false);
      }
    };

    document.addEventListener('click', closeOutside);
    return () => document.removeEventListener('click', closeOutside);
  }, [expanded]);

  const ask = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || !hasDraft) {
      return;
    }

    setPending(true);
    setResult(null);
    setExpanded(true);
    setSubmittedQuestion(trimmedQuestion);
    setQuestion('');

    try {
      const response = await fetch('/api/ask-max', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmedQuestion, language: currentLanguage }),
      });
      setResult((await response.json()) as AskMaxResultType);
    } catch {
      setResult({ status: 'unavailable' });
    } finally {
      setPending(false);
    }
  };

  const status = pending
    ? t('askMax.pending')
    : result !== null && result.status !== 'answered'
      ? t(`askMax.${result.status}`)
      : '';

  return (
    <aside
      aria-label={t('askMax.title')}
      className="ask-max-dock"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && expanded) {
          event.preventDefault();
          setExpanded(false);
          actionRef.current?.focus();
        }
      }}
      ref={dockRef}
    >
      <form className="ask-max-composer" onSubmit={ask}>
        <label className="sr-only" htmlFor="ask-max-question">
          {t('askMax.title')}
        </label>
        <Input
          autoComplete="off"
          className="ask-max-question"
          enterKeyHint="send"
          id="ask-max-question"
          maxLength={ASK_MAX_QUESTION_LIMIT}
          name="question"
          onChange={(event) => setQuestion(event.currentTarget.value)}
          placeholder={t('askMax.placeholder')}
          readOnly={pending}
          type="text"
          value={question}
        />
        <Button
          aria-controls="ask-max-panel"
          aria-expanded={hasDraft ? undefined : expanded}
          aria-label={hasDraft ? undefined : t(expanded ? 'askMax.hidePanel' : 'askMax.showPanel')}
          className="ask-max-action"
          onClick={hasDraft ? undefined : () => setExpanded((open) => !open)}
          ref={actionRef}
          type={hasDraft ? 'submit' : 'button'}
          variant={hasDraft ? 'primary' : 'icon'}
        >
          {hasDraft ? t('askMax.submit') : <ArrowIcon direction={expanded ? 'down' : 'up'} />}
        </Button>
      </form>
      <section
        aria-labelledby="ask-max-title"
        className="ask-max-panel"
        hidden={!expanded}
        id="ask-max-panel"
      >
        <Text as="h2" className="text-lg tracking-tight" id="ask-max-title" weight="medium">
          {t('askMax.title')}
        </Text>
        {submittedQuestion ? (
          <Text as="p" className="mt-2" dir="auto" weight="medium">
            {submittedQuestion}
          </Text>
        ) : null}
        <div role="status">
          {status ? (
            <Text as="p" className="mt-2" tone="muted">
              {status}
            </Text>
          ) : null}
          {result?.status === 'answered' ? (
            <div className="mt-2 space-y-3">
              <Text as="p" className="leading-relaxed" dir="auto">
                {result.answer}
              </Text>
              <div className="space-y-1">
                <Text as="p" className="text-sm" weight="medium">
                  {t('askMax.sources')}
                </Text>
                <ul className="space-y-1" aria-label={t('askMax.sources')}>
                  {result.citations.map(({ title, url }) => (
                    <li key={url}>
                      <Text as="a" decoration="underline" href={url} size="sm" underlineOffset>
                        <bdi>{title}</bdi>
                      </Text>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
        </div>
        <Text as="p" className="mt-3 text-sm" tone="muted">
          {t('askMax.description')}
        </Text>
      </section>
    </aside>
  );
};
