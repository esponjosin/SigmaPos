/*
 * SigmaPos: Point of Sale and Business Management System.
 * Copyright (C) 2026  Esponjosin <contact.esponjosin@gmail.com>
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

import { ReactNode, ButtonHTMLAttributes } from "react";
import { Icons } from "./icons";

/**
 * Button component props.
 */
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Button content */
  children: ReactNode;
  /** Visual variant */
  variant?: "primary" | "secondary" | "danger" | "ghost";
  /** Loading state */
  loading?: boolean;
  /** Icon to display */
  icon?: ReactNode;
}

/**
 * Primary styled button component.
 * @param props - Button properties
 * @returns Button element
 */
export function Button({
  children,
  variant = "primary",
  loading = false,
  icon,
  disabled,
  className = "",
  ...props
}: ButtonProps) {
  const baseStyles = "px-4 py-2 rounded-xl font-semibold transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2";

  const variants = {
    primary: "bg-linear-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white shadow-lg hover:shadow-purple-500/30",
    secondary: "bg-zinc-700 hover:bg-zinc-600 text-white",
    danger: "bg-red-500/20 hover:bg-red-500/30 text-red-400",
    ghost: "bg-transparent hover:bg-zinc-800 text-zinc-300",
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Icons.Spinner className="h-5 w-5" /> : icon}
      {children}
    </button>
  );
}

/**
 * Icon button component props.
 */
interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon to display */
  icon: ReactNode;
  /** Visual variant */
  variant?: "primary" | "secondary" | "danger" | "ghost";
  /** Size */
  size?: "sm" | "md" | "lg";
}

/**
 * Icon-only button component.
 * @param props - Icon button properties
 * @returns Icon button element
 */
export function IconButton({
  icon,
  variant = "ghost",
  size = "md",
  className = "",
  ...props
}: IconButtonProps) {
  const sizes = {
    sm: "p-1.5",
    md: "p-2",
    lg: "p-3",
  };

  const variants = {
    primary: "bg-purple-600 hover:bg-purple-500 text-white",
    secondary: "bg-zinc-700 hover:bg-zinc-600 text-white",
    danger: "bg-red-500/20 hover:bg-red-500/30 text-red-400",
    ghost: "bg-transparent hover:bg-zinc-800 text-zinc-400 hover:text-white",
  };

  return (
    <button
      className={`rounded-lg transition-all ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {icon}
    </button>
  );
}
