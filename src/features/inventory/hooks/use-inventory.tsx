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
 * @fileoverview Inventory state management and operations.
 * Provides React context for managing parts and stock levels.
 * @module features/inventory/hooks
 */

import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import {
  DbInventoryItem,
  initInventory,
  getAllInventoryItems,
  addInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
} from "../../../lib/inventory-database";

/**
 * Frontend-optimized inventory item type.
 */
export type InventoryItem = {
  /** Unique identifier */
  id: string;
  /** Item name */
  name: string;
  /** Item description */
  description?: string;
  /** Brand/manufacturer */
  brand?: string;
  /** Item category */
  category: "cpu" | "gpu" | "ram" | "storage" | "motherboard" | "psu" | "cooling" | "case" | "pantalla" | "ssd" | "pasta_termica" | "otro" | "maintenance";
  /** Stock quantity */
  quantity: number;
  /** Cost price */
  price: number;
  /** Minimum stock threshold */
  min_quantity?: number;
};

/**
 * Converts database item to frontend format.
 */
const toFrontendItem = (dbItem: DbInventoryItem): InventoryItem => ({
  id: dbItem.id,
  name: dbItem.name,
  description: dbItem.description ?? undefined,
  brand: dbItem.brand ?? undefined,
  category: dbItem.category as InventoryItem["category"],
  quantity: dbItem.quantity,
  price: dbItem.price,
  min_quantity: dbItem.min_quantity ?? undefined,
});

/**
 * Converts frontend item to database format.
 */
const toDbItem = (item: InventoryItem): DbInventoryItem => ({
  id: item.id,
  name: item.name,
  description: item.description ?? null,
  brand: item.brand ?? null,
  category: item.category,
  quantity: item.quantity,
  price: item.price,
  min_quantity: item.min_quantity ?? null,
});

/**
 * Inventory context state shape.
 */
type InventoryState = {
  /** All inventory items */
  items: InventoryItem[];
  /** Add a new item */
  addItem: (item: InventoryItem) => Promise<void>;
  /** Adjust quantity by delta */
  updateQuantity: (id: string, delta: number) => Promise<void>;
  /** Set absolute quantity */
  setQuantity: (id: string, qty: number) => Promise<void>;
  /** Remove an item */
  removeItem: (id: string) => Promise<void>;
  /** Update item properties */
  updateItem: (item: InventoryItem) => Promise<void>;
  /** Calculate total inventory value */
  totalValue: () => number;
  /** Get total unit count */
  totalItems: () => number;
  /** Reload inventory from database */
  loadInventory: () => Promise<void>;
};

const InventoryContext = createContext<InventoryState | undefined>(undefined);

/**
 * Inventory state provider component.
 */
export const InventoryProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<InventoryItem[]>([]);

  /**
   * Loads all inventory items from database.
   */
  const loadInventory = async () => {
    try {
      await initInventory();
      const dbItems = await getAllInventoryItems();
      setItems(dbItems.map(toFrontendItem));
    } catch (error) {
      console.error("Error loading inventory:", error);
    }
  };

  /**
   * Adds a new inventory item.
   */
  const addItem = async (item: InventoryItem) => {
    const dbItem = toDbItem(item);
    await addInventoryItem(dbItem);
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, ...item } : i));
      }
      return [...prev, item];
    });
  };

  /**
   * Adjusts item quantity by a delta value.
   */
  const updateQuantity = async (id: string, delta: number) => {
    const item = items.find((i) => i.id === id);
    if (item) {
      const newQty = Math.max(0, item.quantity + delta);
      await updateItem({ ...item, quantity: newQty });
    }
  };

  /**
   * Sets absolute quantity for an item.
   */
  const setQuantity = async (id: string, qty: number) => {
    const item = items.find((i) => i.id === id);
    if (item) {
      await updateItem({ ...item, quantity: Math.max(0, qty) });
    }
  };

  /**
   * Removes an item from inventory.
   */
  const removeItem = async (id: string) => {
    await deleteInventoryItem(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  /**
   * Updates an inventory item.
   */
  const updateItem = async (item: InventoryItem) => {
    const dbItem = toDbItem(item);
    await updateInventoryItem(dbItem);
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, ...item } : i))
    );
  };

  /**
   * Calculates total inventory value (price × quantity for all items).
   */
  const totalValue = () => {
    return items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  };

  /**
   * Gets total count of all units in inventory.
   */
  const totalItems = () => {
    return items.reduce((acc, i) => acc + i.quantity, 0);
  };

  // Load inventory on mount
  useEffect(() => {
    loadInventory().catch(console.error);
  }, []);

  const value: InventoryState = {
    items,
    addItem,
    updateQuantity,
    setQuantity,
    removeItem,
    updateItem,
    totalValue,
    totalItems,
    loadInventory,
  };

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
};

/**
 * Hook to access inventory context.
 * @throws Error if used outside InventoryProvider
 */
export const useInventory = (): InventoryState => {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error("useInventory must be used within an InventoryProvider");
  return ctx;
};
