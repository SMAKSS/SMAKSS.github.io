import { ROUTE_PATHS } from '@app/router/router.constants';

const SITE_NAME = 'SMAKSS';
const SITE_URL = 'https://smakss.com/';
const ABOUT_URL = new URL(ROUTE_PATHS.ABOUT, SITE_URL).href;

/**
 * Identifies SMAKSS as the name of the website in its homepage metadata.
 */
export const WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}#website`,
  name: SITE_NAME,
  url: SITE_URL,
};

/**
 * Identifies the About page as Max Kazemi's profile and connects it to SMAKSS.
 */
export const PROFILE_PAGE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: ABOUT_URL,
  isPartOf: { '@id': WEBSITE_SCHEMA['@id'] },
  mainEntity: {
    '@type': 'Person',
    '@id': `${ABOUT_URL}#person`,
    name: 'Max Kazemi',
    alternateName: SITE_NAME,
    url: ABOUT_URL,
    jobTitle: 'Software Engineer',
    sameAs: ['https://github.com/smakss', 'https://www.linkedin.com/in/smakss/'],
  },
};
