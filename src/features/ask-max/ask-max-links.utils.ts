import type { AskMaxInlineLinkType } from './ask-max.type';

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
 * Finds Markdown links and plain HTTPS URLs while leaving punctuation outside plain URLs.
 */
export const findAskMaxInlineLinks = (answer: string): AskMaxInlineLinkType[] =>
  Array.from(answer.matchAll(INLINE_LINK_PATTERN), (match) => {
    const [token, label, markdownUrl, plainUrl] = match;
    const url = markdownUrl ?? trimPlainUrl(plainUrl ?? '');
    return {
      start: match.index,
      end: match.index + (markdownUrl ? token.length : url.length),
      label,
      url,
    };
  });
