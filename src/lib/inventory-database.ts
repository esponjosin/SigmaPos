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
 * @fileoverview SQLite database operations for inventory management.
 * Manages parts, components, and stock levels.
 * @module lib/inventory-database
 */

import Database from '@tauri-apps/plugin-sql';
import type { DbInventoryItem } from "../types";

export type { DbInventoryItem };

/** Singleton database instance */
let _db: Database | null = null;

/**
 * Gets the inventory database instance.
 * Initializes connection if necessary.
 * @returns Promise resolving to Database instance
 */
export async function getDb(): Promise<Database> {
  if (_db) return _db!;
  _db = await Database.load('sqlite:inventory.db');
  return _db!;
}

/**
 * Initializes the inventory table if it doesn't exist.
 */
export async function initInventory(): Promise<void> {
  const db = await getDb();
  await db.execute(`
    CREATE TABLE IF NOT EXISTS inventory_items (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      brand TEXT,
      category TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      price REAL NOT NULL,
      min_quantity INTEGER
    )
  `);
}

/**
 * Retrieves all inventory items.
 * @returns Promise resolving to array of inventory items
 */
export async function getAllInventoryItems(): Promise<DbInventoryItem[]> {
  const db = await getDb();
  return db.select<DbInventoryItem[]>(
    'SELECT id, name, description, brand, category, quantity, price, min_quantity FROM inventory_items'
  );
}

/**
 * Adds or updates an inventory item.
 * Uses INSERT OR REPLACE to handle both insert and update.
 * @param item - Inventory item to save
 */
export async function addInventoryItem(item: DbInventoryItem): Promise<void> {
  const db = await getDb();
  await db.execute(
    'INSERT OR REPLACE INTO inventory_items (id, name, description, brand, category, quantity, price, min_quantity) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
    [item.id, item.name, item.description, item.brand, item.category, item.quantity, item.price, item.min_quantity]
  );
}

/**
 * Updates an existing inventory item.
 * @param item - Inventory item with updated data
 */
export async function updateInventoryItem(item: DbInventoryItem): Promise<void> {
  const db = await getDb();
  await db.execute(
    'UPDATE inventory_items SET name = $2, description = $3, brand = $4, category = $5, quantity = $6, price = $7, min_quantity = $8 WHERE id = $1',
    [item.id, item.name, item.description, item.brand, item.category, item.quantity, item.price, item.min_quantity]
  );
}

/**
 * Deletes an inventory item by ID.
 * @param id - Item unique identifier
 */
export async function deleteInventoryItem(id: string): Promise<void> {
  const db = await getDb();
  await db.execute('DELETE FROM inventory_items WHERE id = $1', [id]);
}
