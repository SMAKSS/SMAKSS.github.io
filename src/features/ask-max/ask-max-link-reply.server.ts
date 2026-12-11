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
  /^(?:links?|urls?) (?:to|for) (?:his |max's )?(?:work|works|projects|portfolio)$|^لینک (?:کارها|پروژه‌های مکس)$/u;
const LIST_PREFIX =
  /^(?:(?:list|show(?: me)?|what(?: are)?|which|links? (?:to|for)) )?(?:all(?: of)? )?(?:his |max's )?/u;
const LIST_VERB =
  / (?:has (?:max|he) (?:written|published|maintained)|(?:did|does) (?:max|he) (?:write|publish|maintain))(?= (?:on|at) |$)/u;
const PACKAGE_LIST =
  /^(?:npm )?packages$|^(?:فهرست |همهٔ |لینک )?پکیج‌های (?:npm|ان‌پی‌ام)(?: مکس)?$/u;
const ARTICLE_LIST =
  /^(?:(hackernoon|hashnode) )?(?:articles|stories|posts)(?: (?:on|at) (hackernoon|hashnode))?$|^(?:فهرست |لینک )?مقاله‌های (hackernoon|hashnode)$/u;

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
    .replaceAll('’', "'")
    .replace(/[?!؟.]/gu, '')
    .trim()
    .replace(LINK_PREFIX, '');
  const followUp = LINK_FOLLOW_UP.test(request);
  const list = request.replace(LIST_PREFIX, '').replace(LIST_VERB, '');
  const packages = PACKAGE_LIST.test(list);
  const articles = ARTICLE_LIST.exec(list);
  if (!followUp && !WORK_LINKS.test(request) && !packages && !articles) {
    return null;
  }

  const copy = language === 'fa' ? fa.askMax : en.askMax;
  const previous: unknown[] = followUp && Array.isArray(previousSources) ? previousSources : [];
  const recent = ASK_MAX_SOURCES.filter(({ url }) => previous.includes(url));
  const publication = articles?.[1] ?? articles?.[2] ?? articles?.[3];
  const catalog = ASK_MAX_SOURCES.filter(({ collection }) => {
    if (packages) {
      return collection === 'npm';
    }
    return (
      articles !== null &&
      collection !== undefined &&
      collection !== 'npm' &&
      (publication === undefined || collection === publication)
    );
  });
  const citations =
    catalog.length > 0
      ? catalog
      : recent.length > 0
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
