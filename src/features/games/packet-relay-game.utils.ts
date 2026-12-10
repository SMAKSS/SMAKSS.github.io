import {
  PACKET_RELAY_BOARD,
  PACKET_RELAY_DURATION_SECONDS,
  PACKET_RELAY_ENTRY_CELLS,
  PACKET_RELAY_OFFSETS,
  PACKET_RELAY_WAVES,
} from './packet-relay-game.constants';
import type {
  AdvancePacketRelayRoundInputType,
  PacketRelayDifficultyType,
  PacketRelayDirectionType,
  PacketRelayPacketType,
  PacketRelayRoundType,
  PacketRelayTileDirectionInputType,
  TogglePacketRelayJunctionInputType,
} from './packet-relay-game.type';

/**
 * Returns the current outgoing direction, with exits acting as terminals.
 */
export const getPacketRelayDirection = ({
  tile,
  flipped,
}: PacketRelayTileDirectionInputType): PacketRelayDirectionType | undefined => {
  if (tile.kind === 'junction') {
    return tile.directions[flipped ? 1 : 0];
  }

  return tile.kind === 'exit' ? undefined : tile.direction;
};

/**
 * Creates an empty board with the switches in their starting positions.
 */
export const createPacketRelayRound = (
  difficulty: PacketRelayDifficultyType = 'medium',
): PacketRelayRoundType => ({
  phase: 'ready',
  difficulty,
  elapsedSeconds: 0,
  nextArrival: 0,
  packets: [],
  flipped: {},
  delivered: 0,
  lost: 0,
});

const addScheduledPacket = (round: PacketRelayRoundType): PacketRelayRoundType => {
  const arrival = PACKET_RELAY_WAVES[round.difficulty][round.nextArrival];
  if (arrival?.beat !== round.elapsedSeconds) {
    return round;
  }

  const packet = {
    cell: PACKET_RELAY_ENTRY_CELLS[arrival.entry],
    symbol: arrival.symbol,
  };
  return {
    ...round,
    packets: [...round.packets, packet],
    nextArrival: round.nextArrival + 1,
  };
};

/**
 * Starts a fresh round and places the opening packet at its entry.
 */
export const startPacketRelayRound = (
  difficulty: PacketRelayDifficultyType = 'medium',
): PacketRelayRoundType =>
  addScheduledPacket({ ...createPacketRelayRound(difficulty), phase: 'running' });

const advanceBeat = (round: PacketRelayRoundType): PacketRelayRoundType => {
  const moved = round.packets.map((packet) => {
    const tile = PACKET_RELAY_BOARD[packet.cell];
    const direction = tile
      ? getPacketRelayDirection({ tile, flipped: round.flipped[packet.cell] === true })
      : undefined;
    const cell = direction === undefined ? -1 : packet.cell + PACKET_RELAY_OFFSETS[direction];
    return { ...packet, cell };
  });
  const beat = addScheduledPacket({
    ...round,
    packets: moved,
    elapsedSeconds: round.elapsedSeconds + 1,
  });

  const occupancy = new Map<number, number>();
  for (const packet of beat.packets) {
    occupancy.set(packet.cell, (occupancy.get(packet.cell) ?? 0) + 1);
  }

  const packets: PacketRelayPacketType[] = [];
  let { delivered, lost } = beat;
  for (const packet of beat.packets) {
    const tile = PACKET_RELAY_BOARD[packet.cell];
    const collided = occupancy.get(packet.cell) !== 1;
    const wrongExit = tile?.kind === 'exit' && tile.symbol !== packet.symbol;

    if (!tile || collided || wrongExit) {
      lost += 1;
    } else if (tile.kind === 'exit') {
      delivered += 1;
    } else {
      packets.push(packet);
    }
  }

  return { ...beat, packets, delivered, lost };
};

/**
 * Moves packets one tile per elapsed beat and resolves collisions and exits simultaneously.
 */
export const advancePacketRelayRound = ({
  round,
  elapsedSeconds,
}: AdvancePacketRelayRoundInputType): PacketRelayRoundType => {
  if (round.phase !== 'running') {
    return round;
  }

  const target = Math.min(elapsedSeconds, PACKET_RELAY_DURATION_SECONDS);
  let next = round;
  while (next.elapsedSeconds < target) {
    next = advanceBeat(next);
  }

  return next.elapsedSeconds === PACKET_RELAY_DURATION_SECONDS
    ? { ...next, phase: 'finished' }
    : next;
};

/**
 * Switches a junction during an active round.
 */
export const togglePacketRelayJunction = ({
  round,
  cell,
}: TogglePacketRelayJunctionInputType): PacketRelayRoundType => {
  if (round.phase !== 'running' || PACKET_RELAY_BOARD[cell]?.kind !== 'junction') {
    return round;
  }

  return { ...round, flipped: { ...round.flipped, [cell]: !round.flipped[cell] } };
};
