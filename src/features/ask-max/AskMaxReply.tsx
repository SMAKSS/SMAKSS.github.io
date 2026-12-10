import { useAppTranslation } from '@i18n/use-app-translation.hook';
import { AskMaxAnswer } from './AskMaxAnswer';
import type { AskMaxReplyPropsType } from './ask-max.type';

/**
 * Announces a new reply or status and keeps inline destinations tied to its citations.
 */
export const AskMaxReply = ({ pending, result }: AskMaxReplyPropsType) => {
  const { t } = useAppTranslation();
  const answer = result?.status === 'answered' ? result : null;
  let responseText = t('askMax.empty');

  if (pending) {
    responseText = t('askMax.pending');
  } else if (result && result.status !== 'answered') {
    responseText = t(`askMax.${result.status}`);
  }

  return (
    <output className="ask-max-answer" data-answered={answer !== null} dir="auto">
      {answer ? <AskMaxAnswer {...answer} /> : responseText}
    </output>
  );
};
