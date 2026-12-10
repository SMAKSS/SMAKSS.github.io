import { Box } from '@components/Box';
import { Button } from '@components/Button';
import { Select } from '@components/Select';
import { Text } from '@components/Text';
import { useAppTranslation } from '@i18n/use-app-translation.hook';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { PacketRelayBoard } from './PacketRelayBoard';
import { PacketRelaySymbolIcon } from './PacketRelayIcons';
import {
  PACKET_RELAY_DIFFICULTIES,
  PACKET_RELAY_DURATION_SECONDS,
  PACKET_RELAY_WAVES,
} from './packet-relay-game.constants';
import './packet-relay-game.css';
import {
  advancePacketRelayRound,
  createPacketRelayRound,
  startPacketRelayRound,
  togglePacketRelayJunction,
} from './packet-relay-game.utils';

/**
 * Runs a timed round with two switchable junctions and a preview of incoming packets.
 */
export const PacketRelayGame = () => {
  const { t } = useAppTranslation();
  const [round, setRound] = useState(createPacketRelayRound);
  const startedAt = useRef(0);
  const isRunning = round.phase === 'running';

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const timer = window.setInterval(() => {
      const elapsedSeconds = Math.floor((performance.now() - startedAt.current) / 1000);
      setRound((current) => advancePacketRelayRound({ round: current, elapsedSeconds }));
    }, 100);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  const handleStart = () => {
    startedAt.current = performance.now();
    setRound(startPacketRelayRound(round.difficulty));
  };

  const handleDifficultyChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    const difficulty = PACKET_RELAY_DIFFICULTIES.find((level) => level === target.value);
    if (difficulty !== undefined && !isRunning) {
      setRound(createPacketRelayRound(difficulty));
    }
  };

  const handleToggle = (cell: number) => {
    const elapsedSeconds = Math.floor((performance.now() - startedAt.current) / 1000);
    setRound((current) =>
      togglePacketRelayJunction({
        round: advancePacketRelayRound({ round: current, elapsedSeconds }),
        cell,
      }),
    );
  };

  const nextPackets = PACKET_RELAY_WAVES[round.difficulty].slice(
    round.nextArrival,
    round.nextArrival + 2,
  );
  const timeLeft = PACKET_RELAY_DURATION_SECONDS - round.elapsedSeconds;

  return (
    <Box className="packet-relay grid items-start gap-5 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
      <Box className="flex flex-col items-start gap-4 lg:col-start-2 lg:row-start-1">
        <Text as="p" className="text-sm leading-relaxed text-(--muted-foreground)">
          {t('packetRelay.instructions')}
        </Text>

        <Select
          disabled={isRunning}
          id="packet-relay-difficulty"
          label={t('packetRelay.difficulty')}
          onChange={handleDifficultyChange}
          options={PACKET_RELAY_DIFFICULTIES.map((level) => ({
            label: t('packetRelay.levelOption', {
              count: PACKET_RELAY_WAVES[level].length,
              level: t(`packetRelay.levels.${level}`),
            }),
            value: level,
          }))}
          selectClassName="min-h-11"
          value={round.difficulty}
          wrapperClassName="w-full max-w-xs"
        />

        <dl className="grid w-full grid-cols-3 gap-2">
          <Box className="packet-relay-stat">
            <dt>{t('packetRelay.time')}</dt>
            <dd role="timer">{t('packetRelay.seconds', { seconds: timeLeft })}</dd>
          </Box>
          <Box className="packet-relay-stat">
            <dt>{t('packetRelay.delivered')}</dt>
            <dd>{round.delivered}</dd>
          </Box>
          <Box className="packet-relay-stat">
            <dt>{t('packetRelay.lost')}</dt>
            <dd>{round.lost}</dd>
          </Box>
        </dl>

        <Box className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Text as="p" className="text-xs font-medium text-(--muted-foreground)">
            {t('packetRelay.next')}
          </Text>
          {nextPackets.length === 0 ? (
            <Text as="p" className="text-xs text-(--muted-foreground)">
              {t('packetRelay.noPackets')}
            </Text>
          ) : (
            <ol className="flex flex-wrap gap-2">
              {nextPackets.map(({ beat, entry, symbol }) => (
                <li className="packet-relay-incoming" data-symbol={symbol} key={beat}>
                  <PacketRelaySymbolIcon symbol={symbol} />
                  <Text as="span" className="sr-only">
                    {t(`packetRelay.symbols.${symbol}`)}
                  </Text>
                  {t(`packetRelay.entries.${entry}`)}
                </li>
              ))}
            </ol>
          )}
        </Box>

        <Button disabled={isRunning} onClick={handleStart} variant="primary">
          {t(
            isRunning
              ? 'packetRelay.running'
              : round.phase === 'finished'
                ? 'packetRelay.replay'
                : 'packetRelay.start',
          )}
        </Button>

        <Box className={round.phase === 'finished' ? undefined : 'sr-only'} role="status">
          {round.phase === 'finished' ? (
            <Text as="p" className="text-sm font-medium text-(--foreground)">
              {t('packetRelay.result', { delivered: round.delivered, lost: round.lost })}
            </Text>
          ) : null}
        </Box>
      </Box>

      <PacketRelayBoard onToggle={handleToggle} round={round} />
    </Box>
  );
};
