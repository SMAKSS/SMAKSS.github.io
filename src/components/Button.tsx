import { cn } from '@utils/cn.utils';
import { Link } from 'react-router';
import {
  BUTTON_BASE_CLASSNAME,
  BUTTON_SIZE_CLASSNAMES,
  BUTTON_VARIANT_CLASSNAMES,
} from './button.constants';
import './button.css';
import type { ButtonPropsType } from './button.type';

/**
 * Shared button primitive with variant-based styling.
 */
export const Button = ({
  className,
  size = 'md',
  variant = 'primary',
  ...rest
}: ButtonPropsType) => {
  const computedClassName = cn(
    BUTTON_BASE_CLASSNAME,
    BUTTON_VARIANT_CLASSNAMES[variant],
    variant === 'primary' ? undefined : BUTTON_SIZE_CLASSNAMES[size],
    className,
  );

  if (rest.to !== undefined) {
    return <Link className={computedClassName} {...rest} />;
  }

  if (rest.href !== undefined) {
    return <a className={computedClassName} {...rest} />;
  }

  return <button className={computedClassName} {...rest} type={rest.type ?? 'button'} />;
};
