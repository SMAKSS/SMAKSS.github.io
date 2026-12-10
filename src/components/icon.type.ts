import type { ThemeModeType } from '@theme/theme.type';

/**
 * Supported social icon identifiers used across header and profile surfaces.
 */
export type SocialIconIdType =
  'email' | 'github' | 'hackernoon' | 'linkedin' | 'npm' | 'stackoverflow';

/**
 * Props used by the theme toggle icon renderer.
 */
export type ThemeToggleIconPropsType = {
  /**
   * Current active theme mode.
   */
  theme: ThemeModeType;
};

/**
 * Props used by the mobile navigation toggle icon renderer.
 */
export type MobileMenuIconPropsType = {
  /**
   * Indicates whether the mobile navigation panel is currently expanded.
   */
  isOpen: boolean;
};

/**
 * Props used by the social icon renderer.
 */
export type SocialIconPropsType = {
  /**
   * Stable identifier that selects the matching SVG glyph.
   */
  id: SocialIconIdType;
};

/**
 * Direction and optional styling for a shared navigation arrow.
 */
export type ArrowIconPropsType = {
  direction: 'left' | 'right' | 'up' | 'up-right' | 'down';
  className?: string;
};

/**
 * Direction and styling for a disclosure chevron.
 */
export type ChevronIconPropsType = {
  direction?: 'up' | 'down';
  className?: string;
};

/**
 * Selects the enter or exit glyph for the full-page view.
 */
export type FullPageIconPropsType = { exit: boolean };
