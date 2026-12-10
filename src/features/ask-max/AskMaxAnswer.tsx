import { Text } from '@components/Text';
import type { ReactNode } from 'react';
import type { AskMaxAnswerType } from './ask-max.type';

const INLINE_LINK_PATTERN = /\[([^[\]\n]+)\]\((https:\/\/[^\s)]+)\)|(https:\/\/[^\s<>"[\]]+)/gu;
const TRAILING_PUNCTUATION = new Set('.,!?;:)،؛؟');

const trimPlainUrl = (url: string): string => {
  let end = url.length;
  while (TRAILING_PUNCTUATION.has(url.charAt(end - 1))) {
    end -= 1;
  }
  return url.slice(0, end);
};

/**
 * Renders inline links for exact URLs in the reply's verified citations.
 */
export const AskMaxAnswer = ({ answer, citations }: AskMaxAnswerType): ReactNode[] => {
  const sourceUrls = new Set(citations.map(({ url }) => url));
  const content: ReactNode[] = [];
  let cursor = 0;

  for (const match of answer.matchAll(INLINE_LINK_PATTERN)) {
    const [token, label, markdownUrl, plainUrl] = match;
    const url = markdownUrl ?? trimPlainUrl(plainUrl ?? '');
    if (!sourceUrls.has(url)) {
      continue;
    }

    content.push(
      answer.slice(cursor, match.index),
      <Text as="a" decoration="underline" href={url} key={match.index} underlineOffset>
        <bdi>{label ?? url}</bdi>
      </Text>,
    );
    cursor = match.index + (markdownUrl ? token.length : url.length);
  }

  content.push(answer.slice(cursor));
  return content;
};
