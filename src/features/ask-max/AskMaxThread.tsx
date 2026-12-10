import { Button } from '@components/Button';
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
  history,
  pendingQuestion,
  onClearHistory,
}: AskMaxThreadPropsType) => {
  const { t } = useAppTranslation();
  const panelRef = useRef<HTMLElement>(null);
  const thread = pendingQuestion ? [...history, { ...pendingQuestion, result: null }] : history;

  useEffect(() => {
    const panel = panelRef.current;
    if (expanded && panel !== null) {
      panel.scrollTop = panel.scrollHeight;
    }
  }, [expanded, history, pendingQuestion]);

  return (
    <section
      aria-labelledby="ask-max-title"
      className="ask-max-panel"
      hidden={!expanded}
      id="ask-max-panel"
      ref={panelRef}
    >
      <header className="ask-max-panel-header">
        <Text as="h2" className="text-base" id="ask-max-title" weight="semibold">
          {t('askMax.title')}
        </Text>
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
      </header>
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
    </section>
  );
};
