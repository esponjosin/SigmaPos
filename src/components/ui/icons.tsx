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

/**
 * Icon component properties.
 */
type IconProps = React.SVGProps<SVGSVGElement>;

/**
 * CPU/Processor icon.
 */
const Cpu = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <rect x="4" y="4" width="16" height="16" rx="2" strokeWidth="2" />
    <rect x="9" y="9" width="6" height="6" strokeWidth="2" />
    <path d="M9 2v2M15 2v2M9 20v2M15 20v2M20 9h2M20 15h2M2 9h2M2 15h2" strokeWidth="2" />
  </svg>
);

/**
 * Monitor/Display icon.
 */
const Monitor = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <rect x="2" y="3" width="20" height="14" rx="2" strokeWidth="2" />
    <path d="M8 21h8M12 17v4" strokeWidth="2" />
  </svg>
);

/**
 * Memory/RAM icon.
 */
const Memory = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M6 19V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v14M2 19h20M2 7h4M2 11h4M2 15h4M18 7h4M18 11h4M18 15h4" strokeWidth="2" />
  </svg>
);

/**
 * Motherboard/Circuit board icon.
 */
const Board = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="2" />
    <path d="M7 7h.01M12 7h.01M17 7h.01M7 12h.01M12 12h.01M17 12h.01M7 17h.01M12 17h.01M17 17h.01" strokeWidth="2" />
  </svg>
);

/**
 * Power/Energy icon.
 */
const Power = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeWidth="2" />
  </svg>
);

/**
 * Generic box/package icon.
 */
const Box = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" strokeWidth="2" />
  </svg>
);

/**
 * Fan/Cooling icon.
 */
const Fan = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <circle cx="12" cy="12" r="3" strokeWidth="2" />
    <path d="M12 2v4M12 18v4M22 12h-4M6 12H2M19.07 4.93l-2.83 2.83M7.76 16.24l-2.83 2.83M19.07 19.07l-2.83-2.83M7.76 7.76L4.93 4.93" strokeWidth="2" />
  </svg>
);

/**
 * Hard drive/Storage icon.
 */
const HardDrive = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M22 12H2M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" strokeWidth="2" />
    <circle cx="6" cy="15" r="1" fill="currentColor" />
  </svg>
);

/**
 * Plus/Add icon.
 */
const Plus = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M12 5v14M5 12h14" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Trash/Delete icon.
 */
const Trash = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" strokeWidth="2" />
  </svg>
);

/**
 * Download icon.
 */
const Download = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" strokeWidth="2" />
  </svg>
);

/**
 * Save icon.
 */
const Save = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" strokeWidth="2" />
    <path d="M17 21v-8H7v8M7 3v5h8" strokeWidth="2" />
  </svg>
);

/**
 * Home icon.
 */
const Home = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" strokeWidth="2" />
    <path d="M9 22V12h6v10" strokeWidth="2" />
  </svg>
);

/**
 * Calculator icon.
 */
const Calculator = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <rect x="4" y="2" width="16" height="20" rx="2" strokeWidth="2" />
    <path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" strokeWidth="2" />
  </svg>
);

/**
 * Package/Box icon.
 */
const Package = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M16.5 9.4l-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" strokeWidth="2" />
    <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" strokeWidth="2" />
  </svg>
);

/**
 * Upload icon.
 */
const Upload = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" strokeWidth="2" />
  </svg>
);

/**
 * Minus/Remove icon.
 */
const Minus = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M5 12h14" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * List/Menu icon.
 */
const List = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Clock/Time icon.
 */
const Clock = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <circle cx="12" cy="12" r="10" strokeWidth="2" />
    <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Check/Complete icon.
 */
const Check = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M20 6L9 17l-5-5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Edit/Pencil icon.
 */
const Edit = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" strokeWidth="2" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" strokeWidth="2" />
  </svg>
);

/**
 * Close/X icon.
 */
const X = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Settings/Gear icon.
 */
const Settings = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" strokeWidth="2" />
    <circle cx="12" cy="12" r="3" strokeWidth="2" />
  </svg>
);

/**
 * Users/People icon.
 */
const Users = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeWidth="2" />
    <circle cx="9" cy="7" r="4" strokeWidth="2" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeWidth="2" />
  </svg>
);

/**
 * Document/File icon.
 */
const Document = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeWidth="2" />
    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" strokeWidth="2" />
  </svg>
);

/**
 * Phone/Mobile icon.
 */
const Phone = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <rect x="5" y="2" width="14" height="20" rx="2" strokeWidth="2" />
    <path d="M12 18h.01" strokeWidth="2" />
  </svg>
);

/**
 * Printer icon.
 */
const Printer = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" strokeWidth="2" />
    <rect x="6" y="14" width="12" height="8" strokeWidth="2" />
  </svg>
);

/**
 * Loading/Spinner icon.
 */
const Spinner = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 animate-spin ${className}`} fill="none" viewBox="0 0 24 24" {...props}>
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

/**
 * Search icon.
 */
const Search = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <circle cx="11" cy="11" r="8" strokeWidth="2" />
    <path d="M21 21l-4.35-4.35" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Chevron down icon.
 */
const ChevronDown = ({ className = "", ...props }: IconProps) => (
  <svg className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M6 9l6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Export all icons as a collection.
 */
export const Icons = {
  Cpu,
  Monitor,
  Memory,
  Board,
  Power,
  Box,
  Fan,
  HardDrive,
  Plus,
  Trash,
  Download,
  Save,
  Home,
  Calculator,
  Package,
  Upload,
  Minus,
  List,
  Clock,
  Check,
  Edit,
  X,
  Settings,
  Users,
  Document,
  Phone,
  Printer,
  Spinner,
  Search,
  ChevronDown,
};

export type { IconProps };
