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

import { ReactNode } from "react";

/**
 * Card component props.
 */
interface CardProps {
  /** Card content */
  children: ReactNode;
  /** Additional CSS classes */
  className?: string;
  /** Click handler */
  onClick?: () => void;
}

/**
 * Glass-morphism styled card component.
 * @param props - Card properties
 * @returns Card element
 */
export function Card({ children, className = "", onClick }: CardProps) {
  return (
    <div
      className={`backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl shadow-lg overflow-hidden ${onClick ? "cursor-pointer hover:border-zinc-700 transition-colors" : ""} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

/**
 * Card header component.
 */
interface CardHeaderProps {
  children: ReactNode;
  className?: string;
}

/**
 * Card header with bottom border.
 * @param props - Card header properties
 * @returns Card header element
 */
export function CardHeader({ children, className = "" }: CardHeaderProps) {
  return (
    <div className={`p-6 border-b border-zinc-800 bg-zinc-900/80 ${className}`}>
      {children}
    </div>
  );
}

/**
 * Card content component.
 */
interface CardContentProps {
  children: ReactNode;
  className?: string;
}

/**
 * Card main content area.
 * @param props - Card content properties
 * @returns Card content element
 */
export function CardContent({ children, className = "" }: CardContentProps) {
  return <div className={`p-6 ${className}`}>{children}</div>;
}

/**
 * Card footer component.
 */
interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

/**
 * Card footer with top border.
 * @param props - Card footer properties
 * @returns Card footer element
 */
export function CardFooter({ children, className = "" }: CardFooterProps) {
  return (
    <div className={`p-4 border-t border-zinc-800 bg-zinc-900/50 ${className}`}>
      {children}
    </div>
  );
}

/**
 * Stat card for displaying metrics.
 */
interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
}

/**
 * Statistics display card.
 * @param props - Stat card properties
 * @returns Stat card element
 */
export function StatCard({ title, value, subtitle, icon, trend, trendValue }: StatCardProps) {
  const trendColors = {
    up: "text-emerald-400",
    down: "text-red-400",
    neutral: "text-zinc-400",
  };

  return (
    <Card>
      <CardContent className="flex items-start justify-between">
        <div>
          <p className="text-sm text-zinc-400 mb-1">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          {subtitle && <p className="text-xs text-zinc-500 mt-1">{subtitle}</p>}
          {trend && trendValue && (
            <p className={`text-xs mt-1 ${trendColors[trend]}`}>
              {trend === "up" ? "↑" : trend === "down" ? "↓" : "→"} {trendValue}
            </p>
          )}
        </div>
        {icon && <div className="text-purple-400">{icon}</div>}
      </CardContent>
    </Card>
  );
}
