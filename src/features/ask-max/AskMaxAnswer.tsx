import { Text } from '@components/Text';
import type { ReactNode } from 'react';
import { findAskMaxInlineLinks } from './ask-max-links.utils';
import type { AskMaxAnswerType } from './ask-max.type';

/**
 * Renders inline links for exact URLs in the reply's verified citations.
 */
export const AskMaxAnswer = ({ answer, citations }: AskMaxAnswerType): ReactNode[] => {
  const titles = new Map(citations.map(({ title, url }) => [url, title]));
  const content: ReactNode[] = [];
  let cursor = 0;

  for (const { start, end, label, url } of findAskMaxInlineLinks(answer)) {
    const title = titles.get(url);
    if (!title) {
      continue;
    }

    content.push(
      answer.slice(cursor, start),
      <Text
        as="a"
        className="ask-max-answer-link"
        decoration="underline"
        externalLink
        href={url}
        key={start}
        rel="noopener noreferrer"
        underlineOffset
      >
        <bdi>{label ?? title}</bdi>
      </Text>,
    );
    cursor = end;
  }

  content.push(answer.slice(cursor));
  return content;
};
