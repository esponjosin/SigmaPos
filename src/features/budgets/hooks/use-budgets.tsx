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
 * @fileoverview Budget state management and operations.
 * Provides React context for creating, editing, and managing budgets.
 * @module features/budgets/hooks
 */

import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import type {
  Budget,
  BudgetStatus,
  ServiceBudget,
  Part,
} from "../../../lib/database";
import {
  Client,
  saveBudget,
  getBudgets,
  updateBudget as db_updateBudget,
  updateBudgetStatus as db_updateBudgetStatus,
  deleteBudget as d_deleteBudget,
  getBudgetsByClient,
  getClient,
  getStoreConfig,
} from "../../../lib/database";
import { generateBudgetPdfBytes, PdfBudgetData, PdfStoreData } from "../../../lib/pdf-generator";

/**
 * Supported service types for budgets.
 */
export type ServiceType = "PC" | "Celular" | "Impresora";

// Type re-exports for convenience
export type { BudgetStatus };
export type BudgetType = Budget;
export type ServiceBudgetType = ServiceBudget;
export type PartType = Part;

/**
 * Budget context state shape.
 */
interface BudgetContextState {
  /** Currently edited services */
  current: ServiceBudgetType[];
  /** Client associated with current budget */
  currentClient: Client | null;
  /** All saved budgets from database */
  history: BudgetType[];
  /** Add a new service to current budget */
  addService: (type: ServiceType, isPcBuild?: boolean) => void;
  /** Add a part to a service */
  addPart: (index: number, part: PartType) => void;
  /** Update part quantity */
  setPartQuantity: (index: number, partId: string, qty: number) => void;
  /** Update part name */
  updatePartName: (index: number, partId: string, name: string) => void;
  /** Update part description */
  updatePartDescription: (index: number, partId: string, description: string) => void;
  /** Update part unit price */
  updatePartPrice: (index: number, partId: string, price: number) => void;
  /** Update part profit margin percentage */
  updatePartMargin: (index: number, partId: string, margin: number) => void;
  /** Remove a part from a service */
  removePart: (index: number, partId: string) => void;
  /** Remove an entire service */
  removeService: (index: number) => void;
  /** Calculate total without margins */
  getTotal: () => number;
  /** Calculate total with profit margins */
  getTotalWithMargin: () => number;
  /** Clear current budget editor */
  clearCurrent: () => void;
  /** Set current client */
  setCurrentClient: (client: Client | null) => void;
  /** Save current budget to history */
  saveToHistory: (status?: BudgetStatus) => Promise<void>;
  /** Load all budgets from database */
  loadHistory: () => Promise<void>;
  /** Load budgets for specific client */
  loadBudgetsByClient: (clientId: string) => Promise<BudgetType[]>;
  /** Generate PDF for budget */
  generatePdf: (budgetId?: string) => Promise<number[]>;
  /** Update budget status */
  updateBudgetStatus: (budgetId: string, status: BudgetStatus) => Promise<{ clientDeleted?: boolean }>;
  /** Load budget into editor for editing */
  loadBudgetToEditor: (budget: BudgetType, client?: Client | null) => Promise<void>;
  /** Update existing budget */
  updateBudget: (budget: BudgetType) => Promise<void>;
  /** Delete a budget */
  deleteBudget: (budgetId: string) => Promise<void>;
}

const BudgetContext = createContext<BudgetContextState | undefined>(undefined);

/**
 * Budget state provider component.
 * Wraps application to provide budget state management.
 */
export const BudgetProvider = ({ children }: { children: ReactNode }) => {
  const [current, setCurrent] = useState<ServiceBudgetType[]>([]);
  const [currentClient, setCurrentClient] = useState<Client | null>(null);
  const [history, setHistory] = useState<BudgetType[]>([]);

  /**
   * Adds a new service to the current budget.
   */
  const addService = useCallback((type: ServiceType, isPcBuild?: boolean) => {
    if (type === "PC" && isPcBuild) {
      setCurrent(prev => [...prev, { type, parts: [], isPcBuild: true }]);
    } else {
      setCurrent(prev => [...prev, { type, parts: [], isPcBuild: false }]);
    }
  }, []);

  /**
   * Adds a part to a service at the specified index.
   */
  const addPart = useCallback((index: number, part: PartType) => {
    setCurrent(prev => {
      const newServices = [...prev];
      const svc = newServices[index];
      if (svc && !svc.parts.find(p => p.id === part.id)) {
        svc.parts.push(part);
      }
      return newServices;
    });
  }, []);

  /**
   * Updates the quantity of a part.
   */
  const setPartQuantity = useCallback((index: number, partId: string, qty: number) => {
    setCurrent(prev => {
      const newServices = [...prev];
      const svc = newServices[index];
      if (svc) {
        const part = svc.parts.find(p => p.id === partId);
        if (part) part.quantity = qty;
      }
      return newServices;
    });
  }, []);

  /**
   * Updates the name of a part.
   */
  const updatePartName = useCallback((index: number, partId: string, name: string) => {
    setCurrent(prev => {
      const newServices = [...prev];
      const svc = newServices[index];
      if (svc) {
        const part = svc.parts.find(p => p.id === partId);
        if (part) part.name = name;
      }
      return newServices;
    });
  }, []);

  /**
   * Updates the unit price of a part.
   */
  const updatePartPrice = useCallback((index: number, partId: string, price: number) => {
    setCurrent(prev => {
      const newServices = [...prev];
      const svc = newServices[index];
      if (svc) {
        const part = svc.parts.find(p => p.id === partId);
        if (part) part.price = price;
      }
      return newServices;
    });
  }, []);

  /**
   * Updates the description of a part.
   */
  const updatePartDescription = useCallback((index: number, partId: string, description: string) => {
    setCurrent(prev => {
      const newServices = [...prev];
      const svc = newServices[index];
      if (svc) {
        const part = svc.parts.find(p => p.id === partId);
        if (part) part.description = description;
      }
      return newServices;
    });
  }, []);

  /**
   * Updates the profit margin percentage of a part.
   */
  const updatePartMargin = useCallback((index: number, partId: string, margin: number) => {
    setCurrent(prev => {
      const newServices = [...prev];
      const svc = newServices[index];
      if (svc) {
        const part = svc.parts.find(p => p.id === partId);
        if (part) part.margin = margin;
      }
      return newServices;
    });
  }, []);

  /**
   * Removes a part from a service.
   */
  const removePart = useCallback((index: number, partId: string) => {
    setCurrent(prev => {
      const newServices = [...prev];
      const svc = newServices[index];
      if (svc) {
        svc.parts = svc.parts.filter(p => p.id !== partId);
      }
      return newServices;
    });
  }, []);

  /**
   * Removes an entire service from the budget.
   */
  const removeService = useCallback((index: number) => {
    setCurrent(prev => prev.filter((_, i) => i !== index));
  }, []);

  /**
   * Calculates total cost without profit margins.
   */
  const getTotal = useCallback(() => {
    return current.reduce((acc, svc) => {
      const svcTotal = svc.parts.reduce((s, p) => s + p.price * p.quantity, 0);
      return acc + svcTotal;
    }, 0);
  }, [current]);

  /**
   * Calculates total cost including profit margins.
   */
  const getTotalWithMargin = useCallback(() => {
    return current.reduce((acc, svc) => {
      const svcTotal = svc.parts.reduce((s, p) => {
        const subtotal = p.price * p.quantity;
        const withMargin = subtotal * (1 + (p.margin || 0) / 100);
        return s + withMargin;
      }, 0);
      return acc + svcTotal;
    }, 0);
  }, [current]);

  /**
   * Clears the current budget editor.
   */
  const clearCurrent = useCallback(() => {
    setCurrent([]);
    setCurrentClient(null);
  }, []);

  /**
   * Sets the current client for the budget.
   */
  const setCurrentClientFn = useCallback((client: Client | null) => {
    setCurrentClient(client);
  }, []);

  /**
   * Saves the current budget to the database.
   */
  const saveToHistory = useCallback(async (status: BudgetStatus = "pending") => {
    const savedBudget = await saveBudget({
      services: current,
      client_id: currentClient?.id || null,
      client_name: currentClient?.name || null,
      status
    }) as BudgetType;
    setHistory(prev => [...prev, JSON.parse(JSON.stringify(savedBudget))]);
    setCurrent([]);
  }, [current, currentClient]);

  /**
   * Loads all budgets from the database.
   */
  const loadHistory = useCallback(async () => {
    const budgets = await getBudgets() as BudgetType[];
    setHistory(budgets.map(b => JSON.parse(JSON.stringify(b))));
  }, []);

  /**
   * Loads budgets for a specific client.
   */
  const loadBudgetsByClient = useCallback(async (clientId: string): Promise<BudgetType[]> => {
    const budgets = await getBudgetsByClient(clientId);
    return budgets;
  }, []);

  /**
   * Generates a PDF document for the budget.
   */
  const generatePdf = useCallback(async (budgetId?: string): Promise<number[]> => {
    const storeConfig = await getStoreConfig();
    
    const targetBudget = budgetId
      ? history.find(b => b.id === budgetId) || undefined
      : current.length > 0
        ? {
            code: undefined,
            date: new Date().toISOString(),
            services: current,
            total_with_margin: getTotalWithMargin(),
            client_name: currentClient?.name || null,
            client_email: currentClient?.email || null,
            client_phone: currentClient?.phone || null,
          }
        : undefined;

    if (!targetBudget) {
      throw new Error("No budget to generate PDF");
    }

    let client = await getClient((targetBudget as any).client_id);

    const pdfBudget: PdfBudgetData = {
      code: targetBudget.code || "PRE-0000",
      date: targetBudget.date,
      services: targetBudget.services,
      total_with_margin: targetBudget.total_with_margin,
      client_name: targetBudget.client_name,
      client_email: client?.email || currentClient?.email || null,
      client_phone: client?.phone || currentClient?.phone || null,
      client_dni: client?.dni_cuit || currentClient?.dni_cuit || null,
    };

    const storeData: PdfStoreData = {
      company_name: storeConfig.company_name,
      contact_email: storeConfig.contact_email || "",
      contact_phone: storeConfig.contact_phone || "",
      logo: storeConfig.logo
    };

    const pdfBytes = generateBudgetPdfBytes(pdfBudget, storeData);
    return Array.from(pdfBytes);
  }, [current, history, getTotalWithMargin, currentClient]);

  /**
   * Updates the status of a budget.
   */
  const updateBudgetStatus = useCallback(async (budgetId: string, status: BudgetStatus): Promise<{ clientDeleted?: boolean }> => {
    const result = await db_updateBudgetStatus(budgetId, status);
    setHistory(prev =>
      prev.map(b => (b.id === budgetId ? { ...JSON.parse(JSON.stringify(b)), status } : b))
    );
    return result;
  }, []);

  /**
   * Loads a budget into the editor for editing.
   */
  const loadBudgetToEditor = useCallback(async (budget: BudgetType, client?: Client | null) => {
    const servicesCopy = budget.services.map(svc => ({
      type: svc.type,
      parts: svc.parts.map(p => ({ ...p })),
      isPcBuild: svc.isPcBuild
    }));
    setCurrent(servicesCopy);
    
    if (client) {
      setCurrentClient(client);
    } else if (budget.client_id) {
      const { getClient: fetchClient } = await import("../../../lib/database");
      const dbClient = await fetchClient(budget.client_id);
      setCurrentClient(dbClient);
    } else {
      setCurrentClient(null);
    }
  }, []);

  /**
   * Updates an existing budget in the database.
   */
  const updateBudget = useCallback(async (budget: BudgetType) => {
    await db_updateBudget(budget);
    setHistory(prev => prev.map(b => b.id === budget.id ? { ...JSON.parse(JSON.stringify(budget)) } : b));
  }, []);

  /**
   * Deletes a budget from the database.
   */
  const deleteBudget = useCallback(async (budgetId: string) => {
    await d_deleteBudget(budgetId);
    setHistory(prev => prev.filter(b => b.id !== budgetId));
  }, []);

  const value: BudgetContextState = {
    current,
    currentClient,
    history,
    addService,
    addPart,
    setPartQuantity,
    updatePartName,
    updatePartDescription,
    updatePartPrice,
    updatePartMargin,
    removePart,
    removeService,
    getTotal,
    getTotalWithMargin,
    clearCurrent,
    setCurrentClient: setCurrentClientFn,
    saveToHistory,
    loadHistory,
    loadBudgetsByClient,
    generatePdf,
    updateBudgetStatus,
    loadBudgetToEditor,
    updateBudget,
    deleteBudget,
  };

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
};

/**
 * Hook to access budget context.
 * @throws Error if used outside BudgetProvider
 */
export const useBudget = (): BudgetContextState => {
  const ctx = useContext(BudgetContext);
  if (!ctx) throw new Error("useBudget must be used within a BudgetProvider");
  return ctx;
};
