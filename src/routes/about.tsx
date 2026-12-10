import type { loader as rootLoader } from '@/root';
import { DEFAULT_LANGUAGE } from '@constants/language.constants';
import { PROFILE_PAGE_SCHEMA } from '@constants/site-seo.constants';
import { AboutPage } from '@features/about/AboutPage';
import aboutRouteStylesheet from '@features/about/about.route.css?url';
import { i18n } from '@i18n/index';
import { createRouteMeta } from '@utils/route-meta.utils';
import type { MetaFunction } from 'react-router';

/**
 * Adds localized search metadata and Max Kazemi's profile to the About page.
 */
export const meta: MetaFunction<unknown, { root: typeof rootLoader }> = ({ matches }) => {
  const t = i18n.getFixedT(matches[0]?.loaderData.preferences.language ?? DEFAULT_LANGUAGE);

  return [
    ...createRouteMeta({
      description: t('seo.about.description'),
      title: t('seo.about.title'),
      type: 'profile',
      url: PROFILE_PAGE_SCHEMA.url,
    }),
    { 'script:ld+json': PROFILE_PAGE_SCHEMA },
  ];
};

/**
 * Registers route-scoped assets for the about page.
 */
export const links = () => {
  return [{ href: aboutRouteStylesheet, rel: 'stylesheet' }];
};

const AboutRoute = () => {
  return <AboutPage />;
};

export default AboutRoute;
