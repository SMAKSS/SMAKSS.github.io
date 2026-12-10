import type { AnchorHTMLAttributes, ComponentPropsWithRef, ReactNode } from 'react';
import type { LinkProps } from 'react-router';

/**
 * Supported visual variants for the shared button component.
 */
export type ButtonVariantType = 'icon' | 'outline' | 'primary' | 'unstyled';

/**
 * Supported size presets for the shared button component.
 */
export type ButtonSizeType = 'md' | 'none' | 'sm';

/**
 * Common props shared by all button render modes.
 */
type ButtonSharedPropsType = {
  /**
   * Visual variant used for the button appearance.
   */
  variant?: ButtonVariantType;
  /**
   * Size preset for outline, icon, and unstyled buttons. Primary buttons share one size.
   */
  size?: ButtonSizeType;
  /**
   * Additional utility classes.
   */
  className?: string;
  /**
   * Rendered content.
   */
  children?: ReactNode;
};

/**
 * Native button rendering mode props.
 */
export type ButtonAsNativePropsType = ButtonSharedPropsType &
  Omit<ComponentPropsWithRef<'button'>, 'children' | 'className' | 'href'> & {
    /**
     * Omit href to keep native button rendering mode.
     */
    href?: undefined;
    to?: never;
  };

/**
 * Anchor rendering mode props.
 */
export type ButtonAsAnchorPropsType = ButtonSharedPropsType &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'className' | 'type'> & {
    /**
     * Destination URL for anchor rendering mode.
     */
    href: string;
    to?: never;
  };

/**
 * Internal navigation styled as a button, with React Router prefetch support.
 */
export type ButtonAsRouterLinkPropsType = ButtonSharedPropsType &
  Omit<LinkProps, 'children' | 'className' | 'href'> & {
    href?: never;
  };

/**
 * Props accepted by the shared button component.
 */
export type ButtonPropsType =
  ButtonAsAnchorPropsType | ButtonAsNativePropsType | ButtonAsRouterLinkPropsType;
