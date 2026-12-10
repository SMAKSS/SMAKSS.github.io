/**
 * Shapes shared by packets and their matching exits.
 */
export type PacketRelaySymbolType = 'circle' | 'diamond' | 'triangle';

/**
 * Movement directions used by the board's one-way tracks.
 */
export type PacketRelayDirectionType = 'up' | 'right' | 'down';

/**
 * The two entry lanes shown in the incoming packet preview.
 */
export type PacketRelayEntryType = 'left' | 'top';

/**
 * Traffic levels available on the fixed board.
 */
export type PacketRelayDifficultyType = 'easy' | 'medium' | 'hard';

/**
 * A playable cell on the fixed board.
 */
export type PacketRelayTileType =
  | { kind: 'track'; direction: PacketRelayDirectionType }
  | { kind: 'entry'; direction: PacketRelayDirectionType; entry: PacketRelayEntryType }
  | { kind: 'junction'; directions: readonly [PacketRelayDirectionType, PacketRelayDirectionType] }
  | { kind: 'exit'; symbol: PacketRelaySymbolType };

/**
 * A packet scheduled to enter the board on a particular beat.
 */
export type PacketRelayArrivalType = {
  beat: number;
  entry: PacketRelayEntryType;
  minimumDifficulty: PacketRelayDifficultyType;
  symbol: PacketRelaySymbolType;
};

/**
 * A packet still moving on the board.
 */
export type PacketRelayPacketType = {
  cell: number;
  symbol: PacketRelaySymbolType;
};

/**
 * Current board, clock, queue position and score for one round.
 */
export type PacketRelayRoundType = {
  phase: 'ready' | 'running' | 'finished';
  difficulty: PacketRelayDifficultyType;
  elapsedSeconds: number;
  nextArrival: number;
  packets: PacketRelayPacketType[];
  flipped: Partial<Record<number, boolean>>;
  delivered: number;
  lost: number;
};

/**
 * State and junction selection handler used to render a Packet Relay board.
 */
export type PacketRelayBoardPropsType = {
  round: PacketRelayRoundType;
  onToggle: (cell: number) => void;
};

/**
 * Shape used to draw a packet, exit, or queue icon.
 */
export type PacketRelaySymbolIconPropsType = {
  symbol: PacketRelaySymbolType;
};

/**
 * Availability and route setting shown on a junction's control icon.
 */
export type PacketRelaySwitchIconPropsType = {
  locked: boolean;
  flipped: boolean;
};

/**
 * Clock reading used to advance all beats up to the current second.
 */
export type AdvancePacketRelayRoundInputType = {
  round: PacketRelayRoundType;
  elapsedSeconds: number;
};

/**
 * Board cell the player wants to switch to its other direction.
 */
export type TogglePacketRelayJunctionInputType = {
  round: PacketRelayRoundType;
  cell: number;
};

/**
 * A tile and its current switch setting for resolving its exit direction.
 */
export type PacketRelayTileDirectionInputType = {
  tile: PacketRelayTileType;
  flipped: boolean;
};
