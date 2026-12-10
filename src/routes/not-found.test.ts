import { createStaticHandler } from 'react-router';
import { assert, describe, expect, it } from 'vitest';
import { loader } from './not-found';

const handler = createStaticHandler([{ path: '*', loader }]);

describe('the fallback route', () => {
  it.each([
    ['/stuff', '/'],
    ['/stuff/about/', '/about'],
    ['/en/stuff/about', '/about'],
    ['/fa/stuff/', '/'],
    ['/fa/stuff/about/?ref=profile', '/about?ref=profile'],
    ['/fa', '/'],
  ])('permanently redirects %s to %s', async (path, destination) => {
    const result = await handler.query(new Request(`https://smakss.com${path}`));

    assert(result instanceof Response);
    expect(result.status).toBe(301);
    expect(result.headers.get('Location')).toBe(destination);
  });

  it.each(['/&', '/missing', '/stuff/unknown', '/fr/stuff/about'])(
    'returns 404 for %s',
    async (path) => {
      const result = await handler.query(new Request(`https://smakss.com${path}`));

      expect(result).toMatchObject({ statusCode: 404, errors: null });
    },
  );
});
