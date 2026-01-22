"use client";

import React, { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  startIcon?: React.ReactNode;
  bgColor?: string;
  children: React.ReactNode;
  className?: string;
  textColor?: string;
  type?: "button" | "submit" | "reset";
}

const Button = ({
  type = "button",
  startIcon,
  bgColor = "#7065F0",
  textColor = "#fff",
  children,
  onClick,
  className = "",
  disabled = false,
  ...props
}: ButtonProps) => {
  // Generate a unique ID for the button to use in CSS variables
  const buttonId = React.useId();

  // Base styles that don't change
  const baseStyles =
    "px-5 hover:shadow-lg cursor-pointer py-2 flex items-center justify-center text-white text-center gap-2 text-sm rounded transition-colors";

  // Handle disabled state
  const disabledStyles = disabled
    ? "opacity-70 cursor-not-allowed"
    : "hover:opacity-100 active:opacity-100";

  // Inline styles for dynamic properties
  const buttonStyle = {
    "--button-bg": bgColor,
    "--button-color": textColor,
    "--button-hover": disabled ? bgColor : `${bgColor}E6`, // Slightly transparent on hover
    "--button-active": disabled ? bgColor : `${bgColor}CC`, // More transparent when active
  } as React.CSSProperties;

  return (
    <>
      <style jsx>{`
        #${buttonId} {
          background-color: var(--button-bg);
          color: var(--button-color);
        }
        #${buttonId}:not(:disabled):hover {
          background-color: var(--button-hover);
        }
        #${buttonId}:not(:disabled):active {
          background-color: var(--button-active);
        }
      `}</style>
      <button
        id={buttonId}
        type={type}
        onClick={onClick}
        style={buttonStyle}
        className={`${baseStyles} ${disabledStyles} ${className}`}
        disabled={disabled}
        {...props}
      >
        {startIcon && <span className="flex items-center">{startIcon}</span>}
        {children}
      </button>
    </>
  );
};

export default Button;
