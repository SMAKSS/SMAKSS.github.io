import { Button } from '@components/Button';
import { FullPageIcon } from '@components/Icon';
import { Text } from '@components/Text';
import { useAppTranslation } from '@i18n/use-app-translation.hook';
import { useEffect, useRef } from 'react';
import { AskMaxDetails } from './AskMaxDetails';
import { AskMaxExchange } from './AskMaxExchange';
import { AskMaxReply } from './AskMaxReply';
import type { AskMaxThreadPropsType } from './ask-max.type';

/**
 * Displays the locally saved conversation and scrolls to the latest exchange.
 */
export const AskMaxThread = ({
  expanded,
  fullPage,
  history,
  pendingQuestion,
  onClearHistory,
  onToggleFullPage,
}: AskMaxThreadPropsType) => {
  const { t } = useAppTranslation();
  const transcriptRef = useRef<HTMLDivElement>(null);
  const thread = pendingQuestion ? [...history, { ...pendingQuestion, result: null }] : history;

  useEffect(() => {
    const transcript = transcriptRef.current;
    if (expanded && transcript !== null) {
      transcript.scrollTop = transcript.scrollHeight;
    }
  }, [expanded, fullPage, history, pendingQuestion]);

  return (
    <section
      aria-labelledby="ask-max-title"
      className="ask-max-panel"
      hidden={!expanded}
      id="ask-max-panel"
    >
      <header className="ask-max-panel-header">
        <Text as="h2" className="text-base" id="ask-max-title" weight="semibold">
          {t('askMax.title')}
        </Text>
        <div className="ask-max-panel-actions">
          {history.length > 0 ? (
            <Button
              disabled={pendingQuestion !== null}
              onClick={onClearHistory}
              size="sm"
              type="button"
              variant="outline"
            >
              {t('askMax.clearHistory')}
            </Button>
          ) : null}
          <Button
            aria-label={t(fullPage ? 'askMax.exitFullPage' : 'askMax.fullPage')}
            className="ask-max-full-page-toggle size-9"
            onClick={onToggleFullPage}
            size="none"
            type="button"
            variant="icon"
          >
            <FullPageIcon exit={fullPage} />
          </Button>
        </div>
      </header>
      <div
        aria-label={t('askMax.conversation')}
        className="ask-max-transcript"
        ref={transcriptRef}
        role="region"
        tabIndex={0}
      >
        {thread.map(({ id, question, result }) => (
          <AskMaxExchange key={id} question={question} result={result} />
        ))}
        {thread.length === 0 ? (
          <>
            <div className="ask-max-exchange">
              <AskMaxReply pending={false} result={null} />
            </div>
            <AskMaxDetails />
          </>
        ) : null}
      </div>
    </section>
  );
};
