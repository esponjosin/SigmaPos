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
 * @fileoverview Type definitions for SigmaPOS Point of Sale system.
 * @module types
 */

/**
 * Client category classification types.
 * - persona: Individual customer
 * - empresa: Business/corporate customer
 * - temporal: Temporary client (deleted after finalizing work)
 */
export type ClientCategory = "persona" | "empresa" | "temporal";

/**
 * Represents a client/customer in the system.
 * @interface Client
 */
export interface Client {
  /** Unique identifier */
  id: string;
  /** Full name */
  name: string;
  /** Tax identification number (DNI/CUIT) */
  dni_cuit: string | null;
  /** Phone number with WhatsApp support */
  phone: string | null;
  /** Email address */
  email: string | null;
  /** Physical address */
  address: string | null;
  /** Client category */
  category: ClientCategory;
  /** Additional notes about the client */
  notes: string | null;
  /** Creation timestamp */
  created_at: string;
}

/**
 * Represents a part/component in a budget or inventory.
 * @interface Part
 */
export interface Part {
  /** Unique identifier */
  id: string;
  /** Part name (e.g., "RAM 16GB DDR4") */
  name: string;
  /** Detailed description or model */
  description: string;
  /** Unit cost price */
  price: number;
  /** Quantity in stock or budget */
  quantity: number;
  /** Profit margin percentage */
  margin: number;
}

/**
 * Service types supported by the system.
 * - PC: Computer repair/service
 * - Celular: Mobile phone repair
 * - Impresora: Printer repair
 */
export type ServiceType = "PC" | "Celular" | "Impresora";

/**
 * Represents a service budget item containing parts.
 * Used for grouping related parts under a service type.
 * @interface ServiceBudget
 */
export interface ServiceBudget {
  /** Service type identifier */
  type: string;
  /** Array of parts included in this service */
  parts: Part[];
  /** Whether this is a custom PC build */
  isPcBuild?: boolean;
}

/**
 * Budget lifecycle status values.
 * - pending: Awaiting approval/start
 * - active: Work in progress
 * - completed: Work finished and delivered
 * - cancelled: Budget cancelled
 * - paused: Work temporarily suspended
 */
export type BudgetStatus = "pending" | "active" | "completed" | "cancelled" | "paused";

/**
 * Represents a complete budget/quote.
 * Contains all services, pricing, and client information.
 * @interface Budget
 */
export interface Budget {
  /** Unique identifier */
  id: string;
  /** Human-readable budget code (e.g., "PRE-0001") */
  code: string;
  /** Creation date ISO string */
  date: string;
  /** Array of services with parts */
  services: ServiceBudget[];
  /** Sum of all part costs without margin */
  totalBase: number;
  /** Total with profit margins applied */
  total_with_margin: number;
  /** Associated client ID */
  client_id: string | null;
  /** Associated client name (denormalized) */
  client_name: string | null;
  /** Current budget status */
  status: BudgetStatus;
}

/**
 * Budget with optional expanded client information.
 * @interface BudgetWithClient
 */
export type BudgetWithClient = Budget & {
  /** Expanded client object (optional) */
  client?: Client | null;
};

/**
 * Store/business configuration settings.
 * Stores company branding and contact information.
 * @interface StoreConfig
 */
export interface StoreConfig {
  /** Company/business name */
  company_name: string;
  /** Contact email address */
  contact_email: string | null;
  /** Contact phone number */
  contact_phone: string | null;
  /** Company logo as byte array */
  logo: number[] | null;
  /** Base64 URL for logo preview */
  logoPreviewUrl: string | null;
}

/**
 * PDF budget data structure for generation.
 * Normalized format for PDF rendering.
 * @interface PdfBudgetData
 */
export interface PdfBudgetData {
  /** Budget code */
  code: string;
  /** Creation date */
  date: string;
  /** Services with parts */
  services: Array<{
    /** Service type */
    type: string;
    /** Parts in this service */
    parts: Array<{
      id: string;
      name: string;
      description: string;
      price: number;
      quantity: number;
      margin: number;
    }>;
  }>;
  /** Total with margins */
  total_with_margin: number;
  /** Client name */
  client_name: string | null;
  /** Client email */
  client_email: string | null;
  /** Client phone */
  client_phone: string | null;
  /** Client DNI/CUIT */
  client_dni: string | null;
}

/**
 * PDF store data structure for header rendering.
 * @interface PdfStoreData
 */
export interface PdfStoreData {
  /** Company name */
  company_name: string;
  /** Contact email */
  contact_email: string;
  /** Contact phone */
  contact_phone: string;
  /** Company logo bytes */
  logo: number[] | null;
}

/**
 * Database representation of an inventory item.
 * Uses nullable types for SQLite compatibility.
 * @interface DbInventoryItem
 */
export interface DbInventoryItem {
  /** Unique identifier */
  id: string;
  /** Item name */
  name: string;
  /** Optional description */
  description: string | null;
  /** Brand/manufacturer */
  brand: string | null;
  /** Item category */
  category: string;
  /** Current stock quantity */
  quantity: number;
  /** Cost price */
  price: number;
  /** Minimum stock threshold */
  min_quantity: number | null;
}

/**
 * Aggregated statistics across the entire system.
 * Used for dashboard overview.
 * @interface GlobalStats
 */
export interface GlobalStats {
  /** Total number of clients */
  totalClients: number;
  /** Total number of budgets */
  totalBudgets: number;
  /** Active (pending + active) budgets */
  activeBudgets: number;
  /** Completed budgets count */
  completedBudgets: number;
  /** Sum of all completed budget totals */
  totalBilled: number;
}

/**
 * Statistics specific to a single client.
 * @interface ClientStats
 */
export interface ClientStats {
  /** Total budgets for this client */
  totalBudgets: number;
  /** Currently active budgets */
  activeBudgets: number;
  /** Sum of all spending */
  totalSpent: number;
}

/**
 * Valid inventory item categories.
 */
export type InventoryCategory = 
  | "cpu" | "gpu" | "ram" | "storage" | "motherboard" 
  | "psu" | "cooling" | "case" | "pantalla" | "ssd" 
  | "pasta_termica" | "maintenance" | "otro";

/**
 * Frontend-optimized inventory item type.
 * Uses optional properties for cleaner UI code.
 * @interface InventoryItem
 */
export interface InventoryItem {
  /** Unique identifier */
  id: string;
  /** Item name */
  name: string;
  /** Optional description */
  description?: string;
  /** Brand/manufacturer */
  brand?: string;
  /** Item category */
  category: InventoryCategory;
  /** Stock quantity */
  quantity: number;
  /** Cost price */
  price: number;
  /** Minimum stock threshold */
  min_quantity?: number;
}

/**
 * Simplified budget summary for client history display.
 * @interface BudgetSummary
 */
export interface BudgetSummary {
  /** Budget ID */
  id: string;
  /** Creation date */
  date: string;
  /** Total with margin */
  total: number;
  /** Status string */
  status: string;
  /** Service descriptions */
  services: string[];
}

/**
 * Main navigation views in the application.
 */
export type PageType = "dashboard" | "budgets" | "inventory" | "clients" | "settings";
