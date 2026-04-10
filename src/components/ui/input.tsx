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

import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";

/**
 * Text input component props.
 */
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Label text */
  label?: string;
  /** Error message */
  error?: string;
  /** Helper text */
  helper?: string;
}

/**
 * Styled text input component.
 * @param props - Input properties
 * @returns Input element
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helper, className = "", ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full bg-zinc-800 border ${
            error ? "border-red-500" : "border-zinc-700"
          } rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
        {helper && !error && <p className="text-xs text-zinc-500 mt-1">{helper}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";

/**
 * Textarea component props.
 */
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Label text */
  label?: string;
  /** Error message */
  error?: string;
  /** Helper text */
  helper?: string;
}

/**
 * Styled textarea component.
 * @param props - Textarea properties
 * @returns Textarea element
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helper, className = "", ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={`w-full bg-zinc-800 border ${
            error ? "border-red-500" : "border-zinc-700"
          } rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all resize-none ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
        {helper && !error && <p className="text-xs text-zinc-500 mt-1">{helper}</p>}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

/**
 * Select component props.
 */
interface SelectProps extends InputHTMLAttributes<HTMLSelectElement> {
  /** Label text */
  label?: string;
  /** Error message */
  error?: string;
  /** Helper text */
  helper?: string;
  /** Select options */
  options: Array<{ value: string; label: string }>;
}

/**
 * Styled select dropdown component.
 * @param props - Select properties
 * @returns Select element
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helper, options, className = "", ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={`w-full bg-zinc-800 border ${
            error ? "border-red-500" : "border-zinc-700"
          } rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all ${className}`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
        {helper && !error && <p className="text-xs text-zinc-500 mt-1">{helper}</p>}
      </div>
    );
  }
);

Select.displayName = "Select";

/**
 * File input component props.
 */
interface FileInputProps {
  /** Label text */
  label?: string;
  /** Accepted file types */
  accept?: string;
  /** Change handler */
  onChange: (file: File | null) => void;
  /** Error message */
  error?: string;
  /** Helper text */
  helper?: string;
}

/**
 * Styled file upload component.
 * @param props - File input properties
 * @returns File input element
 */
export function FileInput({
  label,
  accept,
  onChange,
  error,
  helper,
}: FileInputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          {label}
        </label>
      )}
      <input
        type="file"
        accept={accept}
        onChange={(e) => onChange(e.target.files?.[0] || null)}
        className="hidden"
        id="file-upload"
      />
      <label
        htmlFor="file-upload"
        className={`flex items-center justify-center w-full h-32 border-2 border-dashed ${
          error ? "border-red-500" : "border-zinc-700"
        } rounded-xl cursor-pointer hover:border-purple-500/50 hover:bg-zinc-800/50 transition-all`}
      >
        <div className="text-center text-zinc-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="mx-auto mb-2"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
          </svg>
          <span className="text-sm">Click to upload</span>
        </div>
      </label>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
      {helper && !error && <p className="text-xs text-zinc-500 mt-1">{helper}</p>}
    </div>
  );
}

/**
 * Number input with increment/decrement buttons.
 */
interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
}

/**
 * Number input with stepper buttons.
 * @param props - Number input properties
 * @returns Number input element
 */
export function NumberInput({
  value,
  onChange,
  min = 0,
  max = 999,
  step = 1,
  label,
}: NumberInputProps) {
  const increment = () => onChange(Math.min(value + step, max));
  const decrement = () => onChange(Math.max(value - step, min));

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          {label}
        </label>
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={decrement}
          className="w-10 h-10 bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg transition-colors flex items-center justify-center"
        >
          -
        </button>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          min={min}
          max={max}
          className="w-20 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-center focus:outline-none focus:ring-2 focus:ring-purple-500/50"
        />
        <button
          type="button"
          onClick={increment}
          className="w-10 h-10 bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg transition-colors flex items-center justify-center"
        >
          +
        </button>
      </div>
    </div>
  );
}
