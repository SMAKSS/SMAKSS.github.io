import { describe, expect, it } from 'vitest';
import {
  advancePacketRelayRound,
  startPacketRelayRound,
  togglePacketRelayJunction,
} from './packet-relay-game.utils';

describe('Packet Relay', () => {
  it('delivers the opening circle through the left junction and ends at 30 seconds', () => {
    const started = startPacketRelayRound();
    const beforeDelivery = advancePacketRelayRound({ round: started, elapsedSeconds: 2 });
    const delivered = advancePacketRelayRound({ round: beforeDelivery, elapsedSeconds: 3 });
    const almostFinished = advancePacketRelayRound({ round: delivered, elapsedSeconds: 29 });
    const finished = advancePacketRelayRound({ round: almostFinished, elapsedSeconds: 35 });

    expect(beforeDelivery.delivered).toBe(0);
    expect(delivered.delivered).toBe(1);
    expect(almostFinished.phase).toBe('running');
    expect(finished).toMatchObject({ phase: 'finished', elapsedSeconds: 30 });
    expect(advancePacketRelayRound({ round: finished, elapsedSeconds: 60 })).toBe(finished);
  });

  it('loses a packet sent to the wrong exit', () => {
    const diverted = togglePacketRelayJunction({ round: startPacketRelayRound(), cell: 11 });
    const round = advancePacketRelayRound({ round: diverted, elapsedSeconds: 4 });

    expect(round).toMatchObject({ delivered: 0, lost: 1 });
  });

  it('drops both packets that reach the same junction on the same beat', () => {
    const running = advancePacketRelayRound({ round: startPacketRelayRound(), elapsedSeconds: 8 });
    const diverted = togglePacketRelayJunction({ round: running, cell: 11 });
    const beforeCollision = advancePacketRelayRound({ round: diverted, elapsedSeconds: 10 });
    const afterCollision = advancePacketRelayRound({ round: beforeCollision, elapsedSeconds: 11 });

    expect(afterCollision.lost - beforeCollision.lost).toBe(2);
    expect(afterCollision.packets).toHaveLength(0);
  });

  it('allows every packet on the fixed board to be delivered in one round', () => {
    let round = startPacketRelayRound();
    const westJunction = 11;
    const eastJunction = 13;
    const switches = [
      { elapsedSeconds: 6, cell: westJunction },
      { elapsedSeconds: 8, cell: eastJunction },
      { elapsedSeconds: 9, cell: westJunction },
      { elapsedSeconds: 11, cell: eastJunction },
      { elapsedSeconds: 13, cell: westJunction },
      { elapsedSeconds: 16, cell: eastJunction },
      { elapsedSeconds: 17, cell: westJunction },
      { elapsedSeconds: 21, cell: westJunction },
      { elapsedSeconds: 24, cell: eastJunction },
      { elapsedSeconds: 25, cell: westJunction },
      { elapsedSeconds: 27, cell: eastJunction },
    ];

    for (const { elapsedSeconds, cell } of switches) {
      round = togglePacketRelayJunction({
        round: advancePacketRelayRound({ round, elapsedSeconds }),
        cell,
      });
    }

    expect(advancePacketRelayRound({ round, elapsedSeconds: 30 })).toMatchObject({
      delivered: 13,
      lost: 0,
      packets: [],
      phase: 'finished',
    });
  });
});
