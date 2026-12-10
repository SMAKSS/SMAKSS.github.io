import { Box } from '@components/Box';
import { Button } from '@components/Button';
import { ArrowIcon } from '@components/Icon';
import { PlaygroundPageShell } from '@components/PlaygroundPageShell';
import { Text } from '@components/Text';
import { REACT_SCROLL_DIRECTION_PACKAGE } from '@features/tools/tools-playground.constants';
import type { ToolsPlaygroundPagePropsType } from '@features/tools/tools-playground.type';
import { useAppTranslation } from '@i18n/use-app-translation.hook';
import { useMemo } from 'react';

/**
 * Renders the tools playground with per-package metadata and optional sandbox previews.
 */
export const ToolsPlaygroundPage = ({ itemsPromise }: ToolsPlaygroundPagePropsType) => {
  const { t, currentLocale } = useAppTranslation();
  const dateFormatter = useMemo(() => {
    return new Intl.DateTimeFormat(currentLocale, {
      dateStyle: 'medium',
    });
  }, [currentLocale]);
  const downloadFormatter = useMemo(() => new Intl.NumberFormat(currentLocale), [currentLocale]);
  const tabItems = useMemo(
    () =>
      itemsPromise.then((items) =>
        items.map((item) => ({ ...item, id: item.npmUrl, label: item.name })),
      ),
    [itemsPromise],
  );

  return (
    <PlaygroundPageShell
      emptyState={
        <Text as="p" className="text-sm text-(--muted-foreground)">
          {t('playground.unavailable')}
        </Text>
      }
      intro={t('playground.intro')}
      items={tabItems}
      loadingState={
        <Text as="p" className="text-sm text-(--muted-foreground)" role="status">
          {t('playground.loading')}
        </Text>
      }
      renderPanel={(item) => {
        return (
          <>
            <Box className="space-y-2 border-b border-(--card-border) pb-4">
              <Text as="p" className="text-sm text-(--muted-foreground)">
                {item.name === REACT_SCROLL_DIRECTION_PACKAGE
                  ? t('playground.scrollDirectionDescription')
                  : item.description}
              </Text>
              <Box className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <Box className="flex flex-wrap items-center gap-2 text-xs text-(--muted-foreground)">
                  {item.version === null ? null : (
                    <Box as="span" className="rounded-full bg-(--picker-bg) px-2.5 py-1">
                      {t('playground.version')}: {item.version}
                    </Box>
                  )}
                  {item.publishedAt === null ? null : (
                    <Box as="span" className="rounded-full bg-(--picker-bg) px-2.5 py-1">
                      {t('playground.published')}:{' '}
                      {dateFormatter.format(new Date(item.publishedAt))}
                    </Box>
                  )}
                  {item.license === null ? null : (
                    <Box as="span" className="rounded-full bg-(--picker-bg) px-2.5 py-1">
                      {t('playground.license')}: {item.license}
                    </Box>
                  )}
                  {item.weeklyDownloads === null ? null : (
                    <Box as="span" className="rounded-full bg-(--picker-bg) px-2.5 py-1">
                      {t('playground.weeklyDownloads', {
                        countLabel: downloadFormatter.format(item.weeklyDownloads),
                      })}
                    </Box>
                  )}
                </Box>
                <Button
                  className="shrink-0 sm:ms-auto"
                  href={item.npmUrl}
                  rel="noopener noreferrer"
                  size="sm"
                  target="_blank"
                  variant="outline"
                >
                  {t('playground.openNpm')}
                  <ArrowIcon direction="up-right" />
                </Button>
              </Box>
            </Box>

            {item.sandboxUrl === null ? (
              <Text as="p" className="text-sm text-(--muted-foreground)">
                {t('playground.sandboxUnavailable')}
              </Text>
            ) : (
              <iframe
                allow="accelerometer; camera; encrypted-media; geolocation; gyroscope; hid; microphone; midi; payment; usb; xr-spatial-tracking"
                className="h-160 w-full rounded-xl border border-(--card-border)"
                loading="lazy"
                src={item.sandboxUrl}
                title={`Sandbox for ${item.name}`}
              />
            )}
          </>
        );
      }}
      sectionId="tools-playground"
    />
  );
};
