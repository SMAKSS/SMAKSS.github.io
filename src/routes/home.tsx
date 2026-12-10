import type { loader as rootLoader } from '@/root';
import { resolveRequestLanguage } from '@/root.utils';
import { DEFAULT_LANGUAGE } from '@constants/language.constants';
import { WEBSITE_SCHEMA } from '@constants/site-seo.constants';
import { HomePage } from '@features/home/HomePage';
import { fetchCommunityContributionFeeds } from '@features/home/home-community-contribution.server';
import homeRouteStylesheet from '@features/home/home.route.css?url';
import { i18n } from '@i18n/index';
import { createRouteMeta } from '@utils/route-meta.utils';
import type { LoaderFunctionArgs, MetaFunction } from 'react-router';

/**
 * Adds localized search metadata and the SMAKSS site name to the homepage.
 */
export const meta: MetaFunction<unknown, { root: typeof rootLoader }> = ({ matches }) => {
  const t = i18n.getFixedT(matches[0]?.loaderData.preferences.language ?? DEFAULT_LANGUAGE);

  return [
    ...createRouteMeta({
      description: t('seo.home.description'),
      title: t('seo.home.title'),
      url: WEBSITE_SCHEMA.url,
    }),
    { 'script:ld+json': WEBSITE_SCHEMA },
  ];
};

/**
 * Registers route-scoped assets for the home page.
 */
export const links = () => {
  return [{ href: homeRouteStylesheet, rel: 'stylesheet' }];
};

export const loader = ({ request }: LoaderFunctionArgs) => {
  const language = resolveRequestLanguage({ request });
  const communityContributionFeeds = fetchCommunityContributionFeeds({
    signal: request.signal,
  });
  return {
    communityContributionFeeds,
    language,
  };
};

const HomeRoute = ({ loaderData }: { loaderData: Awaited<ReturnType<typeof loader>> }) => {
  return <HomePage communityContributionFeeds={loaderData.communityContributionFeeds} />;
};

export default HomeRoute;
