import { Button } from '@components/Button';
import { ChevronIcon } from '@components/Icon';
import { Input } from '@components/Input';
import { useAppTranslation } from '@i18n/use-app-translation.hook';
import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { AskMaxThread } from './AskMaxThread';
import { ASK_MAX_QUESTION_LIMIT } from './ask-max.constants';
import './ask-max.css';
import type { AskMaxQuestionType, AskMaxResultType } from './ask-max.type';
import { useAskMaxDock } from './use-ask-max-dock.hook';
import { useAskMaxHistory } from './use-ask-max-history.hook';

/**
 * Lets visitors ask a question and follow the public sources cited in its answer.
 */
export const AskMax = () => {
  const { currentLanguage, t } = useAppTranslation();
  const [question, setQuestion] = useState('');
  const [pendingQuestion, setPendingQuestion] = useState<AskMaxQuestionType | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [fullPage, setFullPage] = useState(false);
  const { appendTurn, clearHistory, history } = useAskMaxHistory();
  const dockRef = useAskMaxDock();
  const actionRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trimmedQuestion = question.trim();
  const hasDraft = trimmedQuestion.length > 0;

  useEffect(() => {
    if (!expanded || fullPage) {
      return;
    }

    const closeOutside = (event: MouseEvent) => {
      if (dockRef.current !== null && !event.composedPath().includes(dockRef.current)) {
        setExpanded(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dockRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        setExpanded(false);
        actionRef.current?.focus();
      }
    };

    document.addEventListener('click', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('click', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [dockRef, expanded, fullPage]);

  const toggleFullPage = () => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }

    dialog.close();
    if (fullPage) {
      dialog.show();
    } else {
      dialog.showModal();
    }
    setFullPage(!fullPage);
    dialog.querySelector<HTMLButtonElement>('.ask-max-full-page-toggle')?.focus();
  };

  const togglePanel = () => {
    if (fullPage) {
      toggleFullPage();
    }
    setExpanded((open) => !open);
  };

  const ask = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pendingQuestion || !hasDraft) {
      return;
    }

    const turn = { id: crypto.randomUUID(), question: trimmedQuestion };
    setPendingQuestion(turn);
    setExpanded(true);
    setQuestion('');

    let result: AskMaxResultType;
    try {
      const latest = history.filter(({ result }) => result.status === 'answered').at(-1)?.result;
      const previousSources =
        latest?.status === 'answered' ? latest.citations.map(({ url }) => url) : [];
      const response = await fetch('/api/ask-max', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmedQuestion,
          language: currentLanguage,
          previousSources,
        }),
      });
      result = (await response.json()) as AskMaxResultType;
    } catch {
      result = { status: 'unavailable' };
    }
    appendTurn({ ...turn, result });
    setPendingQuestion(null);
  };

  const toggleLabel = t(expanded ? 'askMax.hidePanel' : 'askMax.showPanel');
  const placeholder = t(expanded ? 'askMax.questionPlaceholder' : 'askMax.placeholder');
  const chevronDirection = expanded ? 'down' : 'up';

  return (
    <aside aria-label={t('askMax.title')} className="ask-max-dock" ref={dockRef}>
      <dialog
        aria-label={fullPage ? t('askMax.title') : undefined}
        className="ask-max-surface"
        data-full-page={fullPage}
        onCancel={(event) => {
          event.preventDefault();
          if (fullPage) {
            toggleFullPage();
          }
        }}
        open
        ref={dialogRef}
        role={fullPage ? undefined : 'presentation'}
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
            placeholder={placeholder}
            readOnly={pendingQuestion !== null}
            type="text"
            value={question}
          />
          <Button
            aria-controls="ask-max-panel"
            aria-expanded={hasDraft ? undefined : expanded}
            aria-label={hasDraft ? undefined : toggleLabel}
            className="ask-max-action"
            onClick={hasDraft ? undefined : togglePanel}
            ref={actionRef}
            size="none"
            type={hasDraft ? 'submit' : 'button'}
            variant={hasDraft ? 'primary' : 'icon'}
          >
            {hasDraft ? t('askMax.submit') : <ChevronIcon direction={chevronDirection} />}
          </Button>
        </form>
        <AskMaxThread
          expanded={expanded}
          fullPage={fullPage}
          history={history}
          onClearHistory={() => {
            clearHistory();
            actionRef.current?.focus();
          }}
          onToggleFullPage={toggleFullPage}
          pendingQuestion={pendingQuestion}
        />
      </dialog>
    </aside>
  );
};
