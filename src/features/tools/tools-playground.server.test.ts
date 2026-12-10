import { afterEach, expect, it, vi } from 'vitest';
import { fetchToolsPlaygroundItems } from './tools-playground.server';

afterEach(() => vi.unstubAllGlobals());

it('uses the npm search counts, preserving zero and omitting unavailable values', async () => {
  const search = vi.fn().mockResolvedValue(
    Response.json({
      objects: [
        {
          package: { name: '@smakss/first', links: { npm: 'https://npmjs.com/package/first' } },
          downloads: { weekly: 12_345, monthly: 55_000 },
        },
        {
          package: { name: '@smakss/second', links: { npm: 'https://npmjs.com/package/second' } },
          downloads: { weekly: 0 },
        },
        {
          package: { name: '@smakss/third', links: { npm: 'https://npmjs.com/package/third' } },
        },
        {
          package: { name: '@smakss/fourth', links: { npm: 'https://npmjs.com/package/fourth' } },
          downloads: { weekly: -1 },
        },
      ],
    }),
  );
  vi.stubGlobal('fetch', search);

  const tools = await fetchToolsPlaygroundItems({});

  expect(tools.map(({ weeklyDownloads }) => weeklyDownloads)).toEqual([12_345, 0, null, null]);
  expect(search).toHaveBeenCalledOnce();
});
