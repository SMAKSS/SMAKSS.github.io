import en from '@i18n/locales/en.json';
import fa from '@i18n/locales/fa.json';
import type { AskMaxLinkRequestType } from './ask-max-server.type';
import { ASK_MAX_SOURCES } from './ask-max-sources.server';
import type { AskMaxAnswerType } from './ask-max.type';

const LINK_PREFIX =
  /^(?:(?:can|could|would) you )?(?:please )?(?:(?:give|send|show|share)(?: me)? )?(?:a |the |some )?/u;
const LINK_FOLLOW_UP =
  /^(?:links?|urls?)(?: please)?$|^(?:لینک|لینک‌ها|پیوندها)(?: رو میدی| رو بده| بده| لطفاً)?$/u;
const WORK_LINKS =
  /^(?:links?|urls?) (?:to|for) (?:his |max’s |max's )?(?:work|works|projects|portfolio)$|^لینک (?:کارها|پروژه‌های مکس)$/u;

/**
 * Answers link-only requests with public destinations, using recent citations for follow-ups.
 */
export const getAskMaxLinkReply = ({
  question,
  language,
  previousSources,
}: AskMaxLinkRequestType): AskMaxAnswerType | null => {
  const request = question
    .toLowerCase()
    .replace(/[?!؟.]/gu, '')
    .trim()
    .replace(LINK_PREFIX, '');
  const followUp = LINK_FOLLOW_UP.test(request);
  if (!followUp && !WORK_LINKS.test(request)) {
    return null;
  }

  const copy = language === 'fa' ? fa.askMax : en.askMax;
  const previous: unknown[] = followUp && Array.isArray(previousSources) ? previousSources : [];
  const recent = ASK_MAX_SOURCES.filter(
    ({ id, url }) => id !== 'profile' && previous.includes(url),
  );
  const citations =
    recent.length > 0
      ? recent
      : [
          { title: copy.aboutLink, url: 'https://smakss.com/about' },
          ...ASK_MAX_SOURCES.filter(({ id }) =>
            ['scroll-project', 'numbers-project', 'shopify-article'].includes(id),
          ),
        ];

  return {
    status: 'answered',
    answer: [
      copy.publicLinks,
      '',
      ...citations.map(({ title, url }) => '• [' + title + '](' + url + ')'),
    ].join('\n'),
    citations: citations.map(({ title, url }) => ({ title, url })),
  };
};
