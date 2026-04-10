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
 * @fileoverview Client state management and operations.
 * Provides React context for managing clients and their budgets.
 * @module features/clients/hooks
 */

import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from "react";
import {
  Client,
  ClientCategory,
  getClients,
  searchClients,
  createClient,
  updateClient,
  deleteClient,
  getClientStats,
  getGlobalStats,
  BudgetStatus,
} from "../../../lib/database";
import { openUrl } from "@tauri-apps/plugin-opener";

/**
 * Statistics for a single client.
 */
export type ClientStats = {
  /** Total budgets created for this client */
  totalBudgets: number;
  /** Active (pending or in-progress) budgets */
  activeBudgets: number;
  /** Total amount spent on completed budgets */
  totalSpent: number;
};

/**
 * Global statistics across all clients and budgets.
 */
export type GlobalStats = {
  /** Total number of registered clients */
  totalClients: number;
  /** Total number of budgets */
  totalBudgets: number;
  /** Active budgets count */
  activeBudgets: number;
  /** Completed budgets count */
  completedBudgets: number;
  /** Total billed amount from completed budgets */
  totalBilled: number;
};

/**
 * Simplified budget summary for display.
 */
export type BudgetSummary = {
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
};

/**
 * Spanish labels for budget statuses.
 */
const STATUS_LABELS: Record<BudgetStatus, string> = {
  pending: "En espera",
  active: "Activo",
  completed: "Terminado",
  cancelled: "Cancelado",
  paused: "Pausado",
};

/**
 * Client context state shape.
 */
interface ClientState {
  /** All registered clients */
  clients: Client[];
  /** Currently selected client */
  selectedClient: Client | null;
  /** Search results matching query */
  searchResults: Client[];
  /** Loading state */
  isLoading: boolean;
  /** Global statistics */
  globalStats: GlobalStats | null;
  /** Load all clients from database */
  loadClients: () => Promise<void>;
  /** Load global statistics */
  loadGlobalStats: () => Promise<void>;
  /** Select a client */
  selectClient: (client: Client | null) => void;
  /** Search clients by name, phone, or DNI */
  searchClient: (query: string) => Promise<void>;
  /** Create a new client */
  addClient: (client: Omit<Client, "id" | "created_at">) => Promise<Client>;
  /** Update an existing client */
  editClient: (client: Client) => Promise<void>;
  /** Delete a client */
  removeClient: (id: string) => Promise<void>;
  /** Get statistics for a client */
  getStats: (clientId: string) => Promise<ClientStats>;
  /** Get budget summaries for a client */
  getClientBudgets: (clientId: string) => Promise<BudgetSummary[]>;
  /** Open WhatsApp with message */
  openWhatsApp: (phone: string, clientName: string, total: number, message?: string) => void;
  /** Open WhatsApp with budget details */
  openWhatsAppWithBudget: (client: Client, budgets: BudgetSummary[]) => void;
}

const ClientContext = createContext<ClientState | undefined>(undefined);

/**
 * Client state provider component.
 */
export const ClientProvider = ({ children }: { children: ReactNode }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [searchResults, setSearchResults] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [globalStats, setGlobalStats] = useState<GlobalStats | null>(null);

  /**
   * Loads all clients from the database.
   */
  const loadClients = useCallback(async () => {
    setIsLoading(true);
    try {
      const allClients = await getClients();
      setClients(allClients);
    } catch (error) {
      console.error("Error loading clients:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Loads global statistics.
   */
  const loadGlobalStats = useCallback(async () => {
    try {
      const stats = await getGlobalStats();
      setGlobalStats(stats);
    } catch (error) {
      console.error("Error loading global stats:", error);
    }
  }, []);

  /**
   * Sets the currently selected client.
   */
  const selectClient = useCallback((client: Client | null) => {
    setSelectedClient(client);
  }, []);

  /**
   * Searches clients by name, phone, or DNI.
   * Requires at least 2 characters.
   */
  const searchClient = useCallback(async (query: string) => {
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    try {
      const results = await searchClients(query);
      setSearchResults(results);
    } catch (error) {
      console.error("Error searching clients:", error);
    }
  }, []);

  /**
   * Creates a new client and adds to list.
   */
  const addClient = useCallback(async (clientData: Omit<Client, "id" | "created_at">) => {
    const newClient = await createClient(clientData);
    setClients(prev => [...prev, newClient].sort((a, b) => a.name.localeCompare(b.name)));
    loadGlobalStats();
    return newClient;
  }, [loadGlobalStats]);

  /**
   * Updates an existing client.
   */
  const editClient = useCallback(async (client: Client) => {
    await updateClient(client);
    setClients(prev => prev.map(c => c.id === client.id ? client : c).sort((a, b) => a.name.localeCompare(b.name)));
    if (selectedClient?.id === client.id) {
      setSelectedClient(client);
    }
  }, [selectedClient]);

  /**
   * Deletes a client.
   */
  const removeClient = useCallback(async (id: string) => {
    await deleteClient(id);
    setClients(prev => prev.filter(c => c.id !== id));
    if (selectedClient?.id === id) {
      setSelectedClient(null);
    }
    loadGlobalStats();
  }, [selectedClient, loadGlobalStats]);

  /**
   * Gets statistics for a specific client.
   */
  const getStats = useCallback(async (clientId: string): Promise<ClientStats> => {
    return await getClientStats(clientId);
  }, []);

  /**
   * Gets simplified budget summaries for a client.
   */
  const getClientBudgets = useCallback(async (clientId: string): Promise<BudgetSummary[]> => {
    const { getBudgetsByClient } = await import("../../../lib/database");
    const budgets = await getBudgetsByClient(clientId);
    return budgets.map(b => ({
      id: b.id,
      date: b.date,
      total: b.total_with_margin,
      status: b.status,
      services: b.services.map(s => `${s.type}: ${s.parts.map(p => p.name).join(", ")}`)
    }));
  }, []);

  /**
   * Opens WhatsApp with a custom or default message.
   */
  const openWhatsApp = useCallback((phone: string, clientName: string, total: number, customMessage?: string) => {
    const cleanPhone = phone.replace(/\D/g, "");
    const msg = customMessage || `Hola ${clientName}, te aviso que tu equipo ya está listo. El total es $${total.toLocaleString("es-AR")}. Saludos de SigmaPos!`;
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
    openUrl(url);
  }, []);

  /**
   * Opens WhatsApp with detailed budget information.
   */
  const openWhatsAppWithBudget = useCallback((client: Client, budgets: BudgetSummary[]) => {
    let message = `Hola ${client.name}, te paso el detalle del trabajo:\n\n`;
    budgets.forEach((b, i) => {
      const date = new Date(b.date).toLocaleDateString("es-AR");
      message += `${i + 1}. ${date} - $${b.total.toLocaleString("es-AR")} (${STATUS_LABELS[b.status as BudgetStatus]})\n`;
      b.services.forEach(s => message += `   • ${s}\n`);
      message += "\n";
    });
    message += "\n¡Cualquier duda me avisas! Saludos de SigmaPos!";
    
    const cleanPhone = client.phone?.replace(/\D/g, "") || "";
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    openUrl(url);
  }, []);

  // Load initial data
  useEffect(() => {
    loadClients();
    loadGlobalStats();
  }, [loadClients, loadGlobalStats]);

  const value: ClientState = {
    clients,
    selectedClient,
    searchResults,
    isLoading,
    globalStats,
    loadClients,
    loadGlobalStats,
    selectClient,
    searchClient,
    addClient,
    editClient,
    removeClient,
    getStats,
    getClientBudgets,
    openWhatsApp,
    openWhatsAppWithBudget,
  };

  return <ClientContext.Provider value={value}>{children}</ClientContext.Provider>;
};

/**
 * Hook to access client context.
 * @throws Error if used outside ClientProvider
 */
export const useClient = (): ClientState => {
  const ctx = useContext(ClientContext);
  if (!ctx) throw new Error("useClient must be used within a ClientProvider");
  return ctx;
};

// Type exports
export type { Client, ClientCategory };
