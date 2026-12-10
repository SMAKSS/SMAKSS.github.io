import { Box } from '@components/Box';
import { Button } from '@components/Button';
import { ArrowIcon } from '@components/Icon';
import { useAppTranslation } from '@i18n/use-app-translation.hook';
import { PacketRelaySwitchIcon, PacketRelaySymbolIcon } from './PacketRelayIcons';
import { PACKET_RELAY_BOARD, PACKET_RELAY_BOARD_SIZE } from './packet-relay-game.constants';
import type { PacketRelayBoardPropsType } from './packet-relay-game.type';
import { getPacketRelayDirection } from './packet-relay-game.utils';

/**
 * Renders the fixed board and its touch- and keyboard-operable junctions.
 */
export const PacketRelayBoard = ({ onToggle, round }: PacketRelayBoardPropsType) => {
  const { t } = useAppTranslation();
  const packetsByCell = new Map(round.packets.map((packet) => [packet.cell, packet]));
  const locked = round.phase !== 'running';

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
        const flipped = round.flipped[cell] === true;
        const direction = getPacketRelayDirection({ tile, flipped });
        const arrow = direction && (
          <ArrowIcon className="packet-relay-direction-icon" direction={direction} />
        );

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
              disabled={locked}
              key={cell}
              onClick={() => onToggle(cell)}
              size="none"
              variant="unstyled"
            >
              {arrow}
              <PacketRelaySwitchIcon flipped={flipped} locked={locked} />
              {packet ? (
                <span aria-hidden="true" className="packet-relay-junction-packet">
                  <PacketRelaySymbolIcon symbol={packet.symbol} />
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
            {symbol === undefined ? arrow : <PacketRelaySymbolIcon symbol={symbol} />}
          </Box>
        );
      })}
    </Box>
  );
};
