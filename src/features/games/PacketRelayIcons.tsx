import type {
  PacketRelaySwitchIconPropsType,
  PacketRelaySymbolIconPropsType,
  PacketRelaySymbolType,
} from './packet-relay-game.type';

const symbolPaths: Record<PacketRelaySymbolType, string> = {
  circle: 'M10 2.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 1 1 0-15Z',
  diamond: 'm10 1.5 8.5 8.5-8.5 8.5L1.5 10Z',
  triangle: 'm10 2 8.25 15H1.75Z',
};

/**
 * Draws the same shape on packets, matching exits, and the incoming queue.
 */
export const PacketRelaySymbolIcon = ({ symbol }: PacketRelaySymbolIconPropsType) => (
  <svg
    aria-hidden="true"
    className="packet-relay-symbol-icon"
    fill="currentColor"
    viewBox="0 0 20 20"
  >
    <path d={symbolPaths[symbol]} />
  </svg>
);

/**
 * Shows a lock between rounds and the current toggle position during play.
 */
export const PacketRelaySwitchIcon = ({ locked, flipped }: PacketRelaySwitchIconPropsType) => (
  <svg
    aria-hidden="true"
    className="packet-relay-switch-icon"
    data-control-icon={locked ? 'lock' : 'switch'}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    viewBox="0 0 20 20"
  >
    {locked ? (
      <>
        <rect height="8" rx="2" width="12" x="4" y="9" />
        <path d="M7 9V6a3 3 0 1 1 6 0v3" strokeLinecap="round" />
      </>
    ) : (
      <>
        <rect height="8" rx="4" width="16" x="2" y="6" />
        <circle cx={flipped ? 14 : 6} cy="10" fill="currentColor" r="1.8" stroke="none" />
      </>
    )}
  </svg>
);
