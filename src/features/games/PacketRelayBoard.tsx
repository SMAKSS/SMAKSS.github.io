import { Box } from '@components/Box';
import { Button } from '@components/Button';
import { useAppTranslation } from '@i18n/use-app-translation.hook';
import {
  PACKET_RELAY_ARROWS,
  PACKET_RELAY_BOARD,
  PACKET_RELAY_BOARD_SIZE,
  PACKET_RELAY_SYMBOLS,
} from './packet-relay-game.constants';
import type { PacketRelayBoardPropsType } from './packet-relay-game.type';
import { getPacketRelayDirection } from './packet-relay-game.utils';

/**
 * Renders the fixed board and its touch- and keyboard-operable junctions.
 */
export const PacketRelayBoard = ({ onToggle, round }: PacketRelayBoardPropsType) => {
  const { t } = useAppTranslation();
  const packetsByCell = new Map(round.packets.map((packet) => [packet.cell, packet]));

  return (
    <Box
      aria-label={t('packetRelay.board')}
      className="packet-relay-board lg:col-start-1 lg:row-start-1"
      dir="ltr"
      role="group"
    >
      {PACKET_RELAY_BOARD.map((tile, cell) => {
        if (tile === null) {
          return (
            <Box aria-hidden="true" className="packet-relay-cell" data-kind="empty" key={cell} />
          );
        }

        const packet = packetsByCell.get(cell);
        const row = Math.floor(cell / PACKET_RELAY_BOARD_SIZE) + 1;
        const column = (cell % PACKET_RELAY_BOARD_SIZE) + 1;
        const direction = getPacketRelayDirection({
          tile,
          flipped: round.flipped[cell] === true,
        });
        const arrow = direction === undefined ? null : PACKET_RELAY_ARROWS[direction];

        if (tile.kind === 'junction' && direction !== undefined) {
          return (
            <Button
              aria-description={
                packet
                  ? t('packetRelay.packet', {
                      symbol: t(`packetRelay.symbols.${packet.symbol}`),
                      row,
                      column,
                    })
                  : undefined
              }
              aria-label={t('packetRelay.junction', {
                row,
                column,
                direction: t(`packetRelay.directions.${direction}`),
              })}
              className="packet-relay-cell"
              data-kind="junction"
              data-symbol={packet?.symbol}
              disabled={round.phase !== 'running'}
              key={cell}
              onClick={() => onToggle(cell)}
              size="none"
              variant="unstyled"
            >
              <span aria-hidden="true">{arrow}</span>
              {packet ? (
                <span aria-hidden="true" className="packet-relay-junction-packet">
                  {PACKET_RELAY_SYMBOLS[packet.symbol]}
                </span>
              ) : null}
            </Button>
          );
        }

        const symbol = tile.kind === 'exit' ? tile.symbol : packet?.symbol;
        const label =
          symbol !== undefined
            ? t(tile.kind === 'exit' ? 'packetRelay.exit' : 'packetRelay.packet', {
                symbol: t(`packetRelay.symbols.${symbol}`),
                row,
                column,
              })
            : tile.kind === 'entry'
              ? t('packetRelay.entry', { name: t(`packetRelay.entries.${tile.entry}`) })
              : undefined;

        return (
          <Box
            aria-hidden={label === undefined}
            aria-label={label}
            className="packet-relay-cell"
            data-kind={tile.kind}
            data-symbol={symbol}
            key={cell}
            role={label === undefined ? undefined : 'img'}
          >
            {symbol === undefined ? arrow : PACKET_RELAY_SYMBOLS[symbol]}
          </Box>
        );
      })}
    </Box>
  );
};
