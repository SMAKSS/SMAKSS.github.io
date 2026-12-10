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

  it.each([
    { difficulty: 'easy', delivered: 8 },
    { difficulty: 'medium', delivered: 13 },
  ] as const)('allows every packet on $difficulty to be delivered', ({ difficulty, delivered }) => {
    let round = startPacketRelayRound(difficulty);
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
      delivered,
      lost: 0,
      packets: [],
      phase: 'finished',
    });
  });

  it('adds tighter turns on Hard while allowing all 18 packets to be delivered', () => {
    let round = startPacketRelayRound('hard');
    const left = 11;
    const right = 13;
    const switches = [
      [3, right],
      [5, left],
      [5, right],
      [8, right],
      [9, left],
      [9, right],
      [12, right],
      [13, left],
      [15, right],
      [16, right],
      [17, left],
      [18, right],
      [19, right],
      [21, left],
      [24, right],
      [25, left],
      [27, right],
    ] as const;

    expect(advancePacketRelayRound({ round, elapsedSeconds: 1 }).packets).toHaveLength(2);
    for (const [elapsedSeconds, cell] of switches) {
      round = togglePacketRelayJunction({
        round: advancePacketRelayRound({ round, elapsedSeconds }),
        cell,
      });
    }

    expect(advancePacketRelayRound({ round, elapsedSeconds: 30 })).toMatchObject({
      delivered: 18,
      lost: 0,
      packets: [],
      phase: 'finished',
    });
  });
});
