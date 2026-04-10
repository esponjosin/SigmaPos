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
 * @fileoverview SQLite database operations for SigmaPOS.
 * Manages clients, budgets, and store configuration.
 * @module lib/database
 */

import Database from "@tauri-apps/plugin-sql";
import type { Client, Budget, BudgetStatus, ServiceBudget, StoreConfig, ClientCategory, Part, BudgetWithClient } from "../types";

// Re-export types for convenience
export type { Client, Budget, BudgetStatus, ServiceBudget, StoreConfig, ClientCategory, Part };

/** Singleton database instance */
let db: Database | null = null;

/**
 * Initializes the database with required tables.
 * Creates clients, budgets, and store_config tables if they don't exist.
 * Handles schema migrations for existing databases.
 */
export async function initDatabase(): Promise<void> {
  const database = await getDatabase();

  // Create clients table
  try {
    await database.execute(`
      CREATE TABLE IF NOT EXISTS clients (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        dni_cuit TEXT,
        phone TEXT,
        email TEXT,
        address TEXT,
        category TEXT DEFAULT 'final',
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } catch (e) {
    console.warn("Clients table may already exist:", e);
  }

  // Create budgets table
  try {
    await database.execute(`
      CREATE TABLE IF NOT EXISTS budgets (
        id TEXT PRIMARY KEY,
        code TEXT NOT NULL,
        date TEXT NOT NULL,
        services TEXT NOT NULL,
        totalBase REAL NOT NULL,
        total_with_margin REAL NOT NULL,
        client_id TEXT,
        client_name TEXT,
        status TEXT NOT NULL,
        FOREIGN KEY (client_id) REFERENCES clients(id)
      )
    `);
  } catch (e) {
    console.warn("Budgets table may already exist:", e);
  }

  // Migration: Add missing columns to existing budgets table
  try {
    const columns = await database.select<{ name: string }[]>("PRAGMA table_info(budgets)");
    const columnNames = columns.map(c => c.name);
    
    if (!columnNames.includes("client_id")) {
      await database.execute("ALTER TABLE budgets ADD COLUMN client_id TEXT");
    }
    if (!columnNames.includes("code")) {
      await database.execute("ALTER TABLE budgets ADD COLUMN code TEXT NOT NULL DEFAULT 'PRE-0000'");
    }
  } catch {
    // Column already exists or table doesn't exist
  }

  // Create store_config table
  try {
    await database.execute(`
      CREATE TABLE IF NOT EXISTS store_config (
        id INTEGER PRIMARY KEY,
        company_name TEXT NOT NULL DEFAULT 'SigmaPos',
        contact_email TEXT,
        contact_phone TEXT,
        logo TEXT
      )
    `);
  } catch (e) {
    console.warn("Store config table may already exist:", e);
  }

  // Initialize default config if empty
  try {
    const configRows = await database.select<{ count: number }[]>("SELECT COUNT(*) as count FROM store_config");
    if ((configRows[0]?.count || 0) === 0) {
      await database.execute(
        "INSERT INTO store_config (id, company_name) VALUES (1, 'SigmaPos')"
      );
    }
  } catch {
    // Config already exists
  }
}

/**
 * Gets the database instance, initializing it if necessary.
 * @returns Promise resolving to the Database instance
 */
export async function getDatabase(): Promise<Database> {
  if (!db) {
    db = await Database.load("sqlite:sigmapos.db");
    await initDatabase();
  }
  return db;
}

/**
 * Closes the database connection.
 */
export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.close();
    db = null;
  }
}

// ============================================
// CLIENT OPERATIONS
// ============================================

/**
 * Retrieves all clients sorted by name.
 * @returns Promise resolving to array of clients
 */
export async function getClients(): Promise<Client[]> {
  const database = await getDatabase();
  const rows = await database.select<Client[]>("SELECT * FROM clients ORDER BY name ASC");
  return rows;
}

/**
 * Retrieves a single client by ID.
 * @param id - Client unique identifier
 * @returns Promise resolving to client or null if not found
 */
export async function getClient(id: string): Promise<Client | null> {
  const database = await getDatabase();
  const rows = await database.select<Client[]>("SELECT * FROM clients WHERE id = $1", [id]);
  return rows[0] || null;
}

/**
 * Searches clients by name, DNI/CUIT, or phone.
 * @param query - Search term
 * @returns Promise resolving to matching clients (max 10)
 */
export async function searchClients(query: string): Promise<Client[]> {
  const database = await getDatabase();
  const searchTerm = `%${query}%`;
  const rows = await database.select<Client[]>(
    `SELECT * FROM clients 
     WHERE name LIKE $1 OR dni_cuit LIKE $1 OR phone LIKE $1 
     ORDER BY name ASC LIMIT 10`,
    [searchTerm]
  );
  return rows;
}

/**
 * Creates a new client.
 * @param client - Client data without id and created_at
 * @returns Promise resolving to created client with id and timestamp
 */
export async function createClient(client: Omit<Client, "id" | "created_at">): Promise<Client> {
  const database = await getDatabase();
  
  const newClient: Client = {
    ...client,
    id: Date.now().toString() + Math.random().toString(36).slice(2),
    created_at: new Date().toISOString(),
  };

  await database.execute(
    `INSERT INTO clients (id, name, dni_cuit, phone, email, address, category, notes, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      newClient.id,
      newClient.name,
      newClient.dni_cuit,
      newClient.phone,
      newClient.email,
      newClient.address,
      newClient.category,
      newClient.notes,
      newClient.created_at,
    ]
  );

  return newClient;
}

/**
 * Updates an existing client.
 * @param client - Client with updated data
 */
export async function updateClient(client: Client): Promise<void> {
  const database = await getDatabase();
  
  await database.execute(
    `UPDATE clients SET 
      name = $2, 
      dni_cuit = $3, 
      phone = $4, 
      email = $5, 
      address = $6, 
      category = $7, 
      notes = $8 
     WHERE id = $1`,
    [
      client.id,
      client.name,
      client.dni_cuit,
      client.phone,
      client.email,
      client.address,
      client.category,
      client.notes,
    ]
  );
}

/**
 * Deletes a client by ID.
 * @param id - Client unique identifier
 */
export async function deleteClient(id: string): Promise<void> {
  const database = await getDatabase();
  await database.execute("DELETE FROM clients WHERE id = $1", [id]);
}

/**
 * Gets statistics for a specific client.
 * @param clientId - Client unique identifier
 * @returns Promise resolving to client statistics
 */
export async function getClientStats(clientId: string): Promise<{
  totalBudgets: number;
  activeBudgets: number;
  totalSpent: number;
}> {
  const database = await getDatabase();
  
  const budgets = await database.select<Array<{ status: string; total_with_margin: number }>>(
    "SELECT status, total_with_margin FROM budgets WHERE client_id = $1",
    [clientId]
  );

  const totalBudgets = budgets.length;
  const activeBudgets = budgets.filter(b => b.status === "active" || b.status === "pending").length;
  const totalSpent = budgets
    .filter(b => b.status === "completed")
    .reduce((sum, b) => sum + (b.total_with_margin || 0), 0);

  return { totalBudgets, activeBudgets, totalSpent };
}

/**
 * Gets global statistics across all clients and budgets.
 * @returns Promise resolving to aggregated statistics
 */
export async function getGlobalStats(): Promise<{
  totalClients: number;
  totalBudgets: number;
  activeBudgets: number;
  completedBudgets: number;
  totalBilled: number;
}> {
  const database = await getDatabase();
  
  const clients = await database.select<{ count: number }[]>("SELECT COUNT(*) as count FROM clients");
  const budgets = await database.select<Array<{ status: string; total_with_margin: number }>>(
    "SELECT status, total_with_margin FROM budgets"
  );

  const totalClients = clients[0]?.count || 0;
  const totalBudgets = budgets.length;
  const activeBudgets = budgets.filter(b => b.status === "active" || b.status === "pending").length;
  const completedBudgets = budgets.filter(b => b.status === "completed").length;
  const totalBilled = budgets
    .filter(b => b.status === "completed")
    .reduce((sum, b) => sum + (b.total_with_margin || 0), 0);

  return { totalClients, totalBudgets, activeBudgets, completedBudgets, totalBilled };
}

// ============================================
// BUDGET OPERATIONS
// ============================================

/**
 * Calculates base total and total with profit margins.
 * @param services - Array of services with parts
 * @returns Object with totalBase and total_with_margin
 */
export function calculateTotals(services: ServiceBudget[]): { totalBase: number; total_with_margin: number } {
  let totalBase = 0;
  let total_with_margin = 0;

  for (const svc of services) {
    for (const part of svc.parts) {
      const subtotalBase = part.price * part.quantity;
      const subtotalWithMargin = subtotalBase * (1 + (part.margin || 0) / 100);
      totalBase += subtotalBase;
      total_with_margin += subtotalWithMargin;
    }
  }

  return { totalBase, total_with_margin };
}

/**
 * Generates next sequential budget code.
 * @returns New budget code in format "PRE-XXXX"
 */
async function generateBudgetCode(): Promise<string> {
  const database = await getDatabase();
  
  const result = await database.select<{ max_code: string | null }[]>(
    "SELECT MAX(CAST(SUBSTR(code, 5) AS INTEGER)) as max_code FROM budgets"
  );
  
  const maxNumber = result[0]?.max_code || 0;
  const nextNumber = (parseInt(maxNumber.toString()) || 0) + 1;
  
  return `PRE-${nextNumber.toString().padStart(4, '0')}`;
}

/**
 * Database row type for budgets.
 */
type DbBudgetRow = {
  id: string;
  code: string;
  date: string;
  services: string | ServiceBudget[];
  totalBase: number;
  total_with_margin: number;
  client_id: string | null;
  client_name: string | null;
  status: string;
};

/**
 * Saves a new budget to the database.
 * @param budget - Budget data without id, code, and totals
 * @returns Promise resolving to complete budget with id, code, and calculated totals
 */
export async function saveBudget(
  budget: Pick<Budget, "services" | "client_id" | "client_name" | "status"> & { date?: string }
): Promise<Budget> {
  const database = await getDatabase();

  const { totalBase, total_with_margin } = calculateTotals(budget.services);
  const code = await generateBudgetCode();

  const newBudget: Budget = {
    services: budget.services,
    client_id: budget.client_id,
    client_name: budget.client_name,
    status: budget.status,
    id: Date.now().toString(),
    code,
    date: budget.date || new Date().toISOString(),
    totalBase,
    total_with_margin,
  };

  await database.execute(
    `INSERT INTO budgets (id, code, date, services, totalBase, total_with_margin, client_id, client_name, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      newBudget.id,
      newBudget.code,
      newBudget.date,
      JSON.stringify(newBudget.services),
      newBudget.totalBase,
      newBudget.total_with_margin,
      newBudget.client_id,
      newBudget.client_name,
      newBudget.status,
    ]
  );

  return newBudget;
}

/**
 * Retrieves all budgets sorted by date descending.
 * @returns Promise resolving to array of budgets
 */
export async function getBudgets(): Promise<Budget[]> {
  const database = await getDatabase();

  const rows = await database.select<DbBudgetRow[]>("SELECT * FROM budgets ORDER BY date DESC");

  return rows.map(row => {
    let services: ServiceBudget[];
    if (typeof row.services === "string") {
      try {
        services = JSON.parse(row.services);
      } catch {
        services = [];
      }
    } else {
      services = row.services as ServiceBudget[];
    }

    return {
      id: row.id,
      code: row.code || `PRE-${row.id.slice(-4)}`,
      date: row.date,
      services,
      totalBase: row.totalBase ?? 0,
      total_with_margin: row.total_with_margin ?? 0,
      client_id: row.client_id,
      client_name: row.client_name,
      status: row.status as BudgetStatus,
    };
  });
}

/**
 * Retrieves all budgets with expanded client information.
 * @returns Promise resolving to budgets with client data
 */
export async function getBudgetsWithClients(): Promise<BudgetWithClient[]> {
  const database = await getDatabase();

  const rows = await database.select<DbBudgetRow[]>(
    `SELECT b.*, c.name as client_full_name, c.phone, c.dni_cuit, c.category as client_category
     FROM budgets b
     LEFT JOIN clients c ON b.client_id = c.id
     ORDER BY b.date DESC`
  );

  return rows.map(row => {
    let services: ServiceBudget[];
    if (typeof row.services === "string") {
      try {
        services = JSON.parse(row.services);
      } catch {
        services = [];
      }
    } else {
      services = row.services as ServiceBudget[];
    }

    return {
      id: row.id,
      code: row.code || `PRE-${row.id.slice(-4)}`,
      date: row.date,
      services,
      totalBase: row.totalBase ?? 0,
      total_with_margin: row.total_with_margin ?? 0,
      client_id: row.client_id,
      client_name: row.client_name,
      status: row.status as BudgetStatus,
    };
  });
}

/**
 * Retrieves all budgets for a specific client.
 * @param clientId - Client unique identifier
 * @returns Promise resolving to client's budgets
 */
export async function getBudgetsByClient(clientId: string): Promise<Budget[]> {
  const database = await getDatabase();

  const rows = await database.select<DbBudgetRow[]>(
    "SELECT * FROM budgets WHERE client_id = $1 ORDER BY date DESC",
    [clientId]
  );

  return rows.map(row => {
    let services: ServiceBudget[];
    if (typeof row.services === "string") {
      try {
        services = JSON.parse(row.services);
      } catch {
        services = [];
      }
    } else {
      services = row.services as ServiceBudget[];
    }

    return {
      id: row.id,
      code: row.code || `PRE-${row.id.slice(-4)}`,
      date: row.date,
      services,
      totalBase: row.totalBase ?? 0,
      total_with_margin: row.total_with_margin ?? 0,
      client_id: row.client_id,
      client_name: row.client_name,
      status: row.status as BudgetStatus,
    };
  });
}

/**
 * Updates an existing budget.
 * Recalculates totals automatically.
 * @param budget - Complete budget with updated data
 */
export async function updateBudget(budget: Budget): Promise<void> {
  const database = await getDatabase();

  const { totalBase, total_with_margin } = calculateTotals(budget.services);

  const result = await database.execute(
    `UPDATE budgets SET
      services = $1,
      totalBase = $2,
      total_with_margin = $3,
      client_id = $4,
      client_name = $5,
      status = $6
     WHERE id = $7`,
    [
      JSON.stringify(budget.services),
      totalBase,
      total_with_margin,
      budget.client_id,
      budget.client_name,
      budget.status,
      budget.id,
    ]
  );

  if (result.rowsAffected === 0) {
    throw new Error("Budget not found");
  }
}

/**
 * Updates budget status.
 * Automatically deletes temporary clients when work is completed.
 * @param budgetId - Budget unique identifier
 * @param status - New status
 * @returns Promise resolving to object with clientDeleted flag if applicable
 */
export async function updateBudgetStatus(budgetId: string, status: string): Promise<{ clientDeleted?: boolean }> {
  const database = await getDatabase();

  const result = await database.execute(
    "UPDATE budgets SET status = $1 WHERE id = $2",
    [status, budgetId]
  );

  if (result.rowsAffected === 0) {
    throw new Error("Budget not found");
  }

  // Auto-delete temporary clients when their work is completed
  if (status === "completed") {
    const budgets = await database.select<{ client_id: string | null }[]>(
      "SELECT client_id FROM budgets WHERE id = $1",
      [budgetId]
    );
    
    if (budgets[0]?.client_id) {
      const clients = await database.select<Client[]>(
        "SELECT * FROM clients WHERE id = $1",
        [budgets[0].client_id]
      );
      
      if (clients[0]?.category === "temporal") {
        const otherBudgets = await database.select<{ count: number }[]>(
          "SELECT COUNT(*) as count FROM budgets WHERE client_id = $1 AND id != $2 AND status NOT IN ('completed', 'cancelled')",
          [budgets[0].client_id, budgetId]
        );
        
        if ((otherBudgets[0]?.count || 0) === 0) {
          await database.execute(
            "UPDATE budgets SET client_id = NULL WHERE client_id = $1",
            [budgets[0].client_id]
          );
          await deleteClient(budgets[0].client_id);
          return { clientDeleted: true };
        }
      }
    }
  }

  return {};
}

/**
 * Deletes a budget by ID.
 * @param budgetId - Budget unique identifier
 */
export async function deleteBudget(budgetId: string): Promise<void> {
  const database = await getDatabase();

  const result = await database.execute(
    "DELETE FROM budgets WHERE id = $1",
    [budgetId]
  );

  if (result.rowsAffected === 0) {
    throw new Error("Budget not found");
  }
}

/**
 * Retrieves a single budget by its code.
 * @param code - Budget code (e.g., "PRE-0001")
 * @returns Promise resolving to budget or null if not found
 */
export async function getBudgetByCode(code: string): Promise<Budget | null> {
  const database = await getDatabase();

  const rows = await database.select<DbBudgetRow[]>(
    "SELECT * FROM budgets WHERE code = $1",
    [code]
  );

  if (rows.length === 0) return null;

  const row = rows[0];
  let services: ServiceBudget[];
  if (typeof row.services === "string") {
    try {
      services = JSON.parse(row.services);
    } catch {
      services = [];
    }
  } else {
    services = row.services as ServiceBudget[];
  }

  return {
    id: row.id,
    code: row.code || `PRE-${row.id.slice(-4)}`,
    date: row.date,
    services,
    totalBase: row.totalBase ?? 0,
    total_with_margin: row.total_with_margin ?? 0,
    client_id: row.client_id,
    client_name: row.client_name,
    status: row.status as BudgetStatus,
  };
}

// ============================================
// STORE CONFIGURATION
// ============================================

/**
 * Retrieves store configuration.
 * @returns Promise resolving to store configuration
 */
export async function getStoreConfig(): Promise<StoreConfig> {
  const database = await getDatabase();
  
  const rows = await database.select<any[]>(
    "SELECT * FROM store_config WHERE id = 1"
  );
  
  if (rows.length === 0) {
    const defaultConfig: StoreConfig = {
      company_name: "SigmaPos",
      contact_email: null,
      contact_phone: null,
      logo: null,
      logoPreviewUrl: null
    };
    await database.execute(
      "INSERT INTO store_config (id, company_name) VALUES (1, $1)",
      [defaultConfig.company_name]
    );
    return defaultConfig;
  }
  
  let logo = rows[0].logo;;
  let logoPreviewUrl: string | null = null;
  
  return {
    company_name: rows[0].company_name,
    contact_email: rows[0].contact_email,
    contact_phone: rows[0].contact_phone,
    logo,
    logoPreviewUrl
  };
}

/**
 * Updates store configuration.
 * @param config - Partial configuration to update
 */
export async function updateStoreConfig(config: Partial<StoreConfig>): Promise<void> {
  const database = await getDatabase();
  
  const rows = await database.select<any[]>("SELECT * FROM store_config WHERE id = 1");
  const current = rows[0] || { company_name: "SigmaPos", contact_email: null, contact_phone: null, logo: null };
  
  const updatedLogo = config.logo !== undefined ? config.logo : (current.logo || null);
  
  await database.execute(
    `UPDATE store_config SET 
      company_name = $1,
      contact_email = $2,
      contact_phone = $3,
      logo = $4
     WHERE id = 1`,
    [
      config.company_name ?? current.company_name,
      config.contact_email !== undefined ? config.contact_email : current.contact_email,
      config.contact_phone !== undefined ? config.contact_phone : current.contact_phone,
      updatedLogo
    ]
  );
}
