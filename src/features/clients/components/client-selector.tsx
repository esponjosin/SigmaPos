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
 * @fileoverview Client selector dropdown component.
 * Provides search and quick-create functionality for selecting clients.
 * @module features/clients/components
 */

import React, { useState, useRef, useEffect } from "react";
import { useClient, Client, ClientCategory } from "../hooks/use-clients";
import { useBudget } from "../../budgets/hooks/use-budgets";

interface ClientSelectorProps {
  onClientSelect?: (client: Client | null) => void;
  className?: string;
}

const CATEGORY_COLORS: Record<ClientCategory, string> = {
  persona: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  empresa: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  temporal: "bg-amber-500/20 text-amber-400 border-amber-500/30",
};

const CATEGORY_LABELS: Record<ClientCategory, string> = {
  persona: "Persona",
  empresa: "Empresa",
  temporal: "Temporal",
};

export const ClientSelector: React.FC<ClientSelectorProps> = ({ onClientSelect, className = "" }) => {
  const { selectedClient, searchResults, selectClient, searchClient, addClient } = useClient();
  const { setCurrentClient, currentClient } = useBudget();
  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newClient, setNewClient] = useState({
    name: "",
    phone: "",
    dni_cuit: "",
    email: "",
    address: "",
    category: "persona" as ClientCategory,
    notes: "",
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length >= 2) {
      searchClient(query);
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  const handleSelectClient = (client: Client) => {
    selectClient(client);
    setCurrentClient(client);
    onClientSelect?.(client);
    setSearchQuery(client.name);
    setIsOpen(false);
  };

  const handleClearSelection = () => {
    selectClient(null);
    setCurrentClient(null);
    onClientSelect?.(null);
    setSearchQuery("");
    setIsOpen(false);
  };

  const handleCreateClient = async () => {
    if (!newClient.name.trim()) return;
    
    const created = await addClient({
      name: newClient.name.trim(),
      phone: newClient.phone.trim() || null,
      dni_cuit: newClient.dni_cuit.trim() || null,
      email: newClient.email.trim() || null,
      address: newClient.address.trim() || null,
      category: newClient.category,
      notes: newClient.notes.trim() || null,
    });

    handleSelectClient(created);
    setShowCreateForm(false);
    setNewClient({
      name: "",
      phone: "",
      dni_cuit: "",
      email: "",
      address: "",
      category: "persona",
      notes: "",
    });
  };

  const currentDisplayClient = currentClient || selectedClient;

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {currentDisplayClient ? (
        <div className="flex items-center gap-3 p-3 bg-zinc-800/50 border border-zinc-700 rounded-xl">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-white truncate">{currentDisplayClient.name}</span>
              <span className={`px-2 py-0.5 text-xs rounded-full border ${CATEGORY_COLORS[currentDisplayClient.category]}`}>
                {CATEGORY_LABELS[currentDisplayClient.category]}
              </span>
            </div>
            {currentDisplayClient.phone && (
              <div className="text-xs text-zinc-400 mt-0.5">{currentDisplayClient.phone}</div>
            )}
          </div>
          <button
            onClick={handleClearSelection}
            className="text-zinc-400 hover:text-red-400 p-1 hover:bg-red-500/10 rounded-lg transition-colors"
            title="Quitar cliente"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        <div>
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => searchQuery.length >= 2 && setIsOpen(true)}
              placeholder="Buscar cliente o crear nuevo..."
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>

          {isOpen && searchResults.length > 0 && (
            <div className="absolute z-50 w-full mt-2 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl overflow-hidden">
              {searchResults.map((client) => (
                <button
                  key={client.id}
                  onClick={() => handleSelectClient(client)}
                  className="w-full px-4 py-3 text-left hover:bg-zinc-800/80 transition-colors border-b border-zinc-800 last:border-b-0"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-white">{client.name}</div>
                      <div className="text-xs text-zinc-400 mt-0.5">
                        {client.phone || "Sin teléfono"}
                        {client.dni_cuit && ` • ${client.dni_cuit}`}
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 text-xs rounded-full border ${CATEGORY_COLORS[client.category]}`}>
                      {CATEGORY_LABELS[client.category]}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {isOpen && searchQuery.length >= 2 && searchResults.length === 0 && !showCreateForm && (
            <div className="absolute z-50 w-full mt-2 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl p-4">
              <button
                onClick={() => setShowCreateForm(true)}
                className="w-full flex items-center gap-2 px-4 py-3 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-xl text-blue-400 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Crear cliente "{searchQuery}"
              </button>
            </div>
          )}

          {showCreateForm && (
            <div className="absolute z-50 w-full mt-2 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl p-4 space-y-3">
              <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-400">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                Nuevo Cliente
              </h4>
              
              <input
                type="text"
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                placeholder="Nombre completo *"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                autoFocus
              />
              
              <input
                type="text"
                value={newClient.phone}
                onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                placeholder="Teléfono (WhatsApp)"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
              
              <input
                type="text"
                value={newClient.dni_cuit}
                onChange={(e) => setNewClient({ ...newClient, dni_cuit: e.target.value })}
                placeholder="DNI / CUIT"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />

              <select
                value={newClient.category}
                onChange={(e) => setNewClient({ ...newClient, category: e.target.value as ClientCategory })}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="persona">Persona</option>
                <option value="empresa">Empresa</option>
                <option value="temporal">Temporal</option>
              </select>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 rounded-lg text-sm transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreateClient}
                  disabled={!newClient.name.trim()}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Crear
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
