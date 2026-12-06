import React from "react";
import cx from "classnames";
import { twMerge } from "tailwind-merge";

type Variant = "primary" | "secondary" | "success" | "warning" | "danger";

interface ButtonProps extends React.ComponentPropsWithRef<"button"> {
  children: React.ReactNode;
  //The ? means optional {maybeprop}
  rounded?: boolean;
  outline?: boolean;
  variant?: Variant;
}

const Button = (props: ButtonProps) => {
  const {
    children,
    rounded,
    outline,
    variant = "primary",
    className,
    ...otherProps
  } = props;
  const baseClass =
    "flex items-center gap-2 px-8 py-3 border disabled:opacity-50 disabled:cursor-not-allowed";

  const classes = twMerge(
    cx(className, baseClass, {
      "rounded-full": rounded,
      "bg-blue-500 border-blue-500 text-white": variant === "primary",
      "bg-gray-900 border-gray-900 text-white": variant === "secondary",
      "bg-green-500 border-green-900 text-white": variant === "success",
      "bg-orange-500 border-orange-900 text-white": variant === "warning",
      "bg-red-500 border-red-900 text-white": variant === "danger",
      "bg-white": outline,
      "text-blue-500": outline && variant === "primary",
      "text-gray-500": outline && variant === "secondary",
      "text-green-500": outline && variant === "success",
      "text-orange-500": outline && variant === "warning",
      "text-red-500": outline && variant === "danger",
    }),
  );
  return (
    <button {...otherProps} className={classes}>
      {children}
    </button>
  );
};

export default Button;
