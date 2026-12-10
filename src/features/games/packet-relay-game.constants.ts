import type {
  PacketRelayArrivalType,
  PacketRelayDifficultyType,
  PacketRelayDirectionType,
  PacketRelayEntryType,
  PacketRelayTileType,
} from './packet-relay-game.type';

/**
 * Number of rows and columns on the fixed board.
 */
export const PACKET_RELAY_BOARD_SIZE = 5;

/**
 * Length of a Packet Relay round in seconds.
 */
export const PACKET_RELAY_DURATION_SECONDS = 30;

/**
 * Cell indexes for each source on the board.
 */
export const PACKET_RELAY_ENTRY_CELLS: Record<PacketRelayEntryType, number> = {
  left: 10,
  top: 3,
};

/**
 * The one-way board in row-major order, with two entry lanes and three exits.
 */
export const PACKET_RELAY_BOARD: readonly (PacketRelayTileType | null)[] = [
  // Row 1
  null,
  { kind: 'exit', symbol: 'circle' },
  null,
  { kind: 'entry', direction: 'down', entry: 'top' },
  null,
  // Row 2
  null,
  { kind: 'track', direction: 'up' },
  null,
  { kind: 'track', direction: 'down' },
  null,
  // Row 3
  { kind: 'entry', direction: 'right', entry: 'left' },
  { kind: 'junction', directions: ['up', 'right'] },
  { kind: 'track', direction: 'right' },
  { kind: 'junction', directions: ['right', 'down'] },
  { kind: 'exit', symbol: 'diamond' },
  // Row 4
  null,
  null,
  null,
  { kind: 'track', direction: 'down' },
  null,
  // Row 5
  null,
  null,
  null,
  { kind: 'exit', symbol: 'triangle' },
  null,
];

const arrivals: readonly PacketRelayArrivalType[] = [
  { beat: 0, entry: 'left', symbol: 'circle', minimumDifficulty: 'easy' },
  { beat: 1, entry: 'top', symbol: 'triangle', minimumDifficulty: 'hard' },
  { beat: 3, entry: 'top', symbol: 'diamond', minimumDifficulty: 'easy' },
  { beat: 4, entry: 'left', symbol: 'diamond', minimumDifficulty: 'hard' },
  { beat: 5, entry: 'left', symbol: 'triangle', minimumDifficulty: 'easy' },
  { beat: 7, entry: 'top', symbol: 'diamond', minimumDifficulty: 'hard' },
  { beat: 8, entry: 'left', symbol: 'circle', minimumDifficulty: 'medium' },
  { beat: 9, entry: 'top', symbol: 'diamond', minimumDifficulty: 'easy' },
  { beat: 10, entry: 'top', symbol: 'triangle', minimumDifficulty: 'hard' },
  { beat: 12, entry: 'left', symbol: 'diamond', minimumDifficulty: 'easy' },
  { beat: 14, entry: 'top', symbol: 'triangle', minimumDifficulty: 'medium' },
  { beat: 15, entry: 'left', symbol: 'diamond', minimumDifficulty: 'hard' },
  { beat: 16, entry: 'left', symbol: 'circle', minimumDifficulty: 'medium' },
  { beat: 17, entry: 'top', symbol: 'triangle', minimumDifficulty: 'easy' },
  { beat: 20, entry: 'left', symbol: 'triangle', minimumDifficulty: 'medium' },
  { beat: 22, entry: 'top', symbol: 'diamond', minimumDifficulty: 'easy' },
  { beat: 24, entry: 'left', symbol: 'circle', minimumDifficulty: 'easy' },
  { beat: 25, entry: 'top', symbol: 'triangle', minimumDifficulty: 'medium' },
];

/**
 * Difficulty options in display order.
 */
export const PACKET_RELAY_DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

/**
 * Time-ordered arrivals, with denser traffic on higher difficulties.
 */
export const PACKET_RELAY_WAVES: Record<
  PacketRelayDifficultyType,
  readonly PacketRelayArrivalType[]
> = {
  easy: arrivals.filter(({ minimumDifficulty }) => minimumDifficulty === 'easy'),
  medium: arrivals.filter(({ minimumDifficulty }) => minimumDifficulty !== 'hard'),
  hard: arrivals,
};

/**
 * Cell movement on each direction of the fixed board.
 */
export const PACKET_RELAY_OFFSETS: Record<PacketRelayDirectionType, number> = {
  up: -PACKET_RELAY_BOARD_SIZE,
  right: 1,
  down: PACKET_RELAY_BOARD_SIZE,
};
