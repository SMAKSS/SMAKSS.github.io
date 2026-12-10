import { ChevronIcon } from '@components/Icon';
import { Text } from '@components/Text';
import { useAppTranslation } from '@i18n/use-app-translation.hook';
import type { AskMaxDetailsPropsType } from './ask-max.type';

/**
 * Keeps answer sources and the AI disclosure available on demand.
 */
export const AskMaxDetails = ({ citations }: AskMaxDetailsPropsType) => {
  const { t } = useAppTranslation();

  return (
    <details className="ask-max-details">
      <summary className="ask-max-details-toggle">
        {t(citations ? 'askMax.sourcesAndDetails' : 'askMax.answerDetails')}
        <ChevronIcon className="ask-max-details-chevron size-3.5" />
      </summary>
      <div className="ask-max-details-content">
        {citations ? (
          <ul aria-label={t('askMax.sources')} className="space-y-1">
            {citations.map(({ title, url }) => (
              <li key={url}>
                <Text as="a" decoration="underline" href={url} size="sm" underlineOffset>
                  <bdi>{title}</bdi>
                </Text>
              </li>
            ))}
          </ul>
        ) : null}
        <Text as="p" size="sm" tone="muted">
          {t('askMax.description')}
        </Text>
      </div>
    </details>
  );
};
