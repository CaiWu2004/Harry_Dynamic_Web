//Because both props are optional independently, TypeScript allows an icon without a label.
// But I need to allow both props present or neither props present.

//1. What does any do, and why is one any worse than it looks?
//any turns off type checking for a value, and this lack of type checking can spread to values derived
// from it because the values derived from it would also become any, which
// would lead to typescript missing mistakes that might cause incorrect values or runtime errors
//2. If both your Button and a component that fetches and renders user data are fully typed,
// does TypeScript protect them equally?
// Why or why not? Keep this answer to 2–3 sentences.
//TypeScript can check the Button's props because they are part of the code.
//However, it cannot verify that data from a server would match its declared type; that data needs runtime validation.

import React from "react";
import cx from "classnames";
import { twMerge } from "tailwind-merge";

type BadgeVariant = "info" | "success" | "warning" | "danger";
type BadgeSize = "sm" | "md" | "lg";

interface BadgeBaseProps extends React.ComponentPropsWithoutRef<"span"> {
  children: React.ReactNode;
  variant: BadgeVariant;
  size?: BadgeSize;
}

type BadgeIconProps =
  | { icon: React.ReactNode; iconLabel: string }
  | { icon?: never; iconLabel?: never };

type BadgeProps = BadgeBaseProps & BadgeIconProps;

const Badge = (props: BadgeProps) => {
  const {
    children,
    variant,
    size = "md",
    className,
    icon,
    iconLabel,
    ...otherProps
  } = props;

  const baseClass = "inline-flex items-center rounded-full font-medium";

  const classes = twMerge(
    cx(className, baseClass, {
      "bg-sky-100 text-sky-800": variant === "info",
      "bg-green-100 text-green-800": variant === "success",
      "bg-amber-100 text-amber-900": variant === "warning",
      "bg-red-100 text-red-800": variant === "danger",
      "px-2 py-0.5 text-xs": size === "sm",
      "px-2.5 py-1 text-sm": size === "md",
      "px-3 py-1.5 text-base": size === "lg",
    }),
  );

  return (
    <span {...otherProps} className={classes}>
      {icon && (
        <span role="img" aria-label={iconLabel}>
          {icon}
        </span>
      )}
      {children}
    </span>
  );
};

export default Badge;
