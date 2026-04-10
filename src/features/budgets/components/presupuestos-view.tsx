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
 * @fileoverview Budget creation and management view.
 * Allows creating budgets, viewing history, and generating PDFs.
 * @module features/budgets/components
 */

import { useState, useEffect } from "react";
import { useBudget, BudgetStatus } from "../hooks/use-budgets";
import { ClientSelector } from "../../clients/components/client-selector";
import { PCBuilder } from "./pc-builder";
import { Budget, Part } from "../../../lib/database";
import { useClient } from "../../clients/hooks/use-clients";

// Status labels for display
const STATUS_LABELS: Record<BudgetStatus, string> = {
  pending: "En espera",
  active: "Activo",
  completed: "Terminado",
  cancelled: "Cancelado",
  paused: "Pausado",
};

const STATUS_COLORS: Record<BudgetStatus, string> = {
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  active: "bg-blue-500/10 text-blue-400 border-blue-500/30",
  completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/30",
  paused: "bg-zinc-500/10 text-zinc-400 border-zinc-500/30",
};

// Catálogo de servicios típicos
const SERVICE_CATALOG: Record<string, { name: string; items: { name: string; price: number }[] }> = {
  Celular: {
    name: "Celular",
    items: [
      { name: "Cambio de pantalla", price: 4500 },
      { name: "Reemplazo de batería", price: 2000 },
      { name: "Cambio de conector de carga", price: 1500 },
      { name: "Reparación de software", price: 1000 },
      { name: "Cambio de cámara trasera", price: 3000 },
      { name: "Cambio de cámara frontal", price: 2200 },
    ],
  },
  Impresora: {
    name: "Impresora",
    items: [
      { name: "Limpieza de cabezales", price: 800 },
      { name: "Reemplazo de rodillos", price: 1200 },
      { name: "Cambio de fusor", price: 2500 },
      { name: "Reparación de sistema de tinta", price: 1800 },
      { name: "Recarga de tóner", price: 1500 },
      { name: "Mantenimiento general", price: 1200 },
    ],
  },
  PC: {
    name: "PC",
    items: []
  }
};

type HistoryFilter = {
  clientId?: string;
  clientName?: string;
  status?: string;
  budgetId?: string;
  budgetCode?: string;
};

type PresupuestosViewProps = {
  historyFilter?: HistoryFilter | null;
  onClearFilter?: () => void;
  openInHistory?: boolean;
};

export const PresupuestosView = ({ historyFilter, onClearFilter, openInHistory }: PresupuestosViewProps) => {
  const {
    current,
    addService,
    addPart,
    removePart,
    removeService,
    setPartQuantity,
    updatePartName,
    updatePartPrice,
    updatePartDescription,
    getTotal,
    getTotalWithMargin,
    clearCurrent,
    history,
    loadHistory,
    saveToHistory,
    generatePdf,
    loadBudgetToEditor,
    updateBudgetStatus,
    updateBudget,
    deleteBudget,
    currentClient,
  } = useBudget();

  const { loadClients: reloadClients, loadGlobalStats: reloadStats } = useClient();

  const [activeTab, setActiveTab] = useState<"builder" | "history">("builder");
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [isEditingName, setIsEditingName] = useState<Set<string>>(new Set());
  const [isEditingDescription, setIsEditingDescription] = useState<Set<string>>(new Set());
  const [isEditingPrice, setIsEditingPrice] = useState<Set<string>>(new Set());
  const [localFilter, setLocalFilter] = useState<HistoryFilter>({});

  // Aplicar filtro externo cuando cambia
  useEffect(() => {
    if (historyFilter) {
      setLocalFilter(historyFilter);
    }
    if (openInHistory) {
      setActiveTab("history");
    }
  }, [historyFilter, openInHistory]);

  // Filtrar historial
  const filteredHistory = history.filter(budget => {
    if (localFilter.status && budget.status !== localFilter.status) return false;
    if (localFilter.clientId && budget.client_id !== localFilter.clientId) return false;
    if (localFilter.budgetId && budget.id !== localFilter.budgetId) return false;
    if (localFilter.budgetCode && !budget.code.toLowerCase().includes(localFilter.budgetCode.toLowerCase())) return false;
    return true;
  });

  const handleClearFilter = () => {
    setLocalFilter({});
    onClearFilter?.();
  };

  // Cargar historial cuando se cambie a esa pestaña
  const handleTabChange = async (tab: "builder" | "history") => {
    setActiveTab(tab);
    if (tab === "history") {
      await loadHistory();
    }
  };

  const handleAddService = (type: "PC" | "Celular" | "Impresora") => {
    if (type === "PC") {
      addService("PC", true);
    } else {
      addService(type);
    }
  };

  const handleAddPart = (svcIdx: number, catalogItem: { name: string; price: number }) => {
    const part: Part = {
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      name: catalogItem.name,
      price: catalogItem.price,
      quantity: 1,
      description: "",
      margin: 0
    };
    addPart(svcIdx, part);
  };

  const handleSave = async (status: BudgetStatus = "pending") => {
    if (current.length === 0) return;
    const budgetData: Budget = {
      id: editingBudget?.id || Date.now().toString(),
      code: editingBudget?.code || "NEW",
      date: editingBudget?.date || new Date().toISOString(),
      services: current,
      totalBase: getTotal(),
      total_with_margin: getTotalWithMargin(),
      client_id: editingBudget?.client_id ?? currentClient?.id ?? null,
      client_name: editingBudget?.client_name ?? currentClient?.name ?? null,
      status,
    };
    if (editingBudget) {
      await updateBudget(budgetData);
    } else {
      await saveToHistory(status);
    }
    setEditingBudget(null);
    clearCurrent();
    setActiveTab("history");
  };

  const cancelEdit = () => {
    setEditingBudget(null);
    clearCurrent();
    setActiveTab("history");
  };

  const handleGeneratePdf = async (budget: Budget) => {
    try {
      const bytes: number[] = await generatePdf(budget.id);
      setPdfBytes(new Uint8Array(bytes));
    } catch (e) {
      console.error(e);
      alert("Error generando PDF");
    }
  };

  const handleEditBudget = async (budget: Budget) => {
    await loadBudgetToEditor(budget);
    setEditingBudget(budget);
    setActiveTab("builder");
  };

  const handleDeleteBudget = async (budgetId: string) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este presupuesto? Esta acción no se puede deshacer.")) {
      try {
        await deleteBudget(budgetId);
      } catch (e) {
        alert("Error eliminando presupuesto");
      }
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => handleTabChange("builder")}
          className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-300 ${
            activeTab === "builder"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
              : "bg-zinc-800 hover:bg-zinc-700 text-zinc-400"
          }`}
        >
          Crear Presupuesto
        </button>
        <button
          onClick={() => handleTabChange("history")}
          className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-300 ${
            activeTab === "history"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
              : "bg-zinc-800 hover:bg-zinc-700 text-zinc-400"
          }`}
        >
          Historial
        </button>
      </div>

      {/* ─── CREAR PRESUPUESTO ─────────────────────────────────────── */}
      {activeTab === "builder" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
          {/* Panel Izquierdo: Servicios Disponibles */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tipo de servicio */}
            <div className="backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 shadow-lg">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-linear-to-b from-blue-400 to-cyan-300 rounded-full"></span>
                Tipo de Servicio
              </h3>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => handleAddService("PC")}
                  className="px-5 py-3 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 hover:border-purple-500/50 rounded-xl transition-all duration-300 hover:scale-[1.02] font-medium text-purple-300"
                >
                  + PC
                </button>
                {(['Celular', 'Impresora'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => handleAddService(type)}
                    className="px-5 py-3 bg-zinc-800/80 hover:bg-zinc-700 border border-zinc-700 hover:border-blue-500/50 rounded-xl transition-all duration-300 hover:scale-[1.02] font-medium"
                  >
                    + {SERVICE_CATALOG[type].name}
                  </button>
                ))}
              </div>
            </div>

            {/* Servicios */}
            {current.map((svc, svcIdx) => {
              const catalog = SERVICE_CATALOG[svc.type];
              const isPcService = svc.type === "PC";
              
              return (
                <div
                  key={svcIdx}
                  className={`backdrop-blur-xl border rounded-2xl p-6 shadow-lg animate-slide-up ${
                    svc.isPcBuild
                      ? "bg-purple-900/20 border-purple-500/30"
                      : "bg-zinc-900/60 border-zinc-800"
                  }`}
                >
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-lg font-semibold flex items-center gap-2">
                      <span className={`w-2 h-6 rounded-full ${svc.isPcBuild ? 'bg-purple-500' : 'bg-blue-500'}`}></span>
                      {svc.isPcBuild ? "Armado de PC" : isPcService ? "Servicio PC" : catalog?.name}
                    </h4>
                    <button
                      onClick={() => removeService(svcIdx)}
                      className="text-red-400 hover:text-red-300 p-2 hover:bg-red-500/10 rounded-lg transition-all"
                      title="Eliminar servicio"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                      </svg>
                    </button>
                  </div>
                  {svc.isPcBuild ? (
                    <PCBuilder serviceIndex={svcIdx} service={svc} />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {isPcService ? (
                        <div className="col-span-2 text-center py-8 text-zinc-500">
                          Usa el menú de servicios de PC para agregar componentes
                        </div>
                      ) : (
                        catalog?.items.map((item, itemIdx) => (
                          <button
                            key={itemIdx}
                            onClick={() => handleAddPart(svcIdx, item)}
                            className="flex justify-between items-center p-4 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700 hover:border-emerald-500/50 rounded-xl transition-all duration-300 hover:scale-[1.02] text-left group"
                          >
                            <span className="text-sm group-hover:text-emerald-400 transition-colors">{item.name}</span>
                            <span className="text-sm font-bold text-zinc-300 font-mono">${item.price}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {current.length === 0 && (
              <div className="text-center py-16 text-zinc-500">
                <div className="text-6xl mb-4 opacity-50">📋</div>
                <p className="text-lg">Selecciona un tipo de servicio para comenzar</p>
              </div>
            )}
          </div>

          {/* Panel Derecho: Carrito de Presupuesto */}
          <div className="lg:col-span-1">
            <div className="sticky top-16 backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl shadow-lg overflow-hidden">
              <div className="p-4 border-b border-zinc-800 bg-zinc-900/80">
                <h3 className="font-semibold flex items-center gap-2 mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-400">
                    <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 6a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
                  </svg>
                  Presupuesto
                </h3>
                <ClientSelector />
              </div>

              {/* Items añadidos */}
              <div className="p-4 max-h-96 overflow-y-auto space-y-4">
                {current.map((svc, svcIdx) => {
                  const catalog = SERVICE_CATALOG[svc.type];
                  return (
                    <div key={svcIdx} className="space-y-2">
                      {/* Header del servicio */}
                      <div className="sticky top-0 bg-zinc-900/95 border-b border-zinc-800 px-3 py-2 rounded-t-lg flex items-center justify-between">
                        <span className="text-sm font-semibold text-blue-400">
                          {catalog.name}
                        </span>
                        <button
                          onClick={() => removeService(svcIdx)}
                          className="text-red-400 hover:text-red-300 p-1 hover:bg-red-500/10 rounded transition-colors"
                          title="Eliminar servicio completo"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                          </svg>
                        </button>
                      </div>

                      {/* Partes de este servicio */}
                      <div className="space-y-2">
                        {svc.parts.map((part) => (
                          <div
                            key={part.id}
                            className="flex items-center gap-2 p-3 bg-zinc-800/30 rounded-lg border border-zinc-800/50 hover:border-zinc-700 transition-all animate-fade-in"
                          >
                            <div className="flex-1 min-w-0 space-y-2">
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={part.name}
                                  onChange={(e) => updatePartName(svcIdx, part.id, e.target.value)}
                                  onFocus={() => setIsEditingName(prev => new Set(prev).add(part.id))}
                                  onBlur={() => setIsEditingName(prev => { const n = new Set(prev); n.delete(part.id); return n; })}
                                  className={`text-sm font-medium bg-zinc-900 border rounded px-2 py-1.5 w-full transition-all ${
                                    isEditingName.has(part.id)
                                      ? "border-blue-500/50 ring-2 ring-blue-500/30"
                                      : "border-zinc-700 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/30"
                                  }`}
                                  placeholder="Nombre"
                                />
                              </div>
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={part.description}
                                  onChange={(e) => updatePartDescription(svcIdx, part.id, e.target.value)}
                                  onFocus={() => setIsEditingDescription(prev => new Set(prev).add(part.id))}
                                  onBlur={() => setIsEditingDescription(prev => { const n = new Set(prev); n.delete(part.id); return n; })}
                                  className={`text-sm font-medium bg-zinc-900 border rounded px-2 py-1.5 w-full transition-all ${
                                    isEditingDescription.has(part.id)
                                      ? "border-blue-500/50 ring-2 ring-blue-500/30"
                                      : "border-zinc-700 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/30"
                                  }`}
                                  placeholder="Nombre"
                                />
                              </div>
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  value={part.price}
                                  onChange={(e) => updatePartPrice(svcIdx, part.id, parseFloat(e.target.value) || 0)}
                                  onFocus={() => setIsEditingPrice(prev => new Set(prev).add(part.id))}
                                  onBlur={() => setIsEditingPrice(prev => { const n = new Set(prev); n.delete(part.id); return n; })}
                                  step="0.01"
                                  min="0"
                                  className={`text-sm bg-zinc-900 border rounded px-2 py-1.5 w-28 transition-all font-mono ${
                                    isEditingPrice.has(part.id)
                                      ? "border-blue-500/50 ring-2 ring-blue-500/30"
                                      : "border-zinc-700 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/30"
                                  }`}
                                  placeholder="Precio"
                                />
                                <div className="text-xs text-zinc-500">c/u</div>
                                <div className="flex items-center gap-1 ml-auto">
                                  <label className="text-xs text-zinc-500">Cant:</label>
                                  <input
                                    type="number"
                                    min="1"
                                    value={part.quantity}
                                    onChange={(e) => setPartQuantity(svcIdx, part.id, parseInt(e.target.value) || 1)}
                                    className="w-14 bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1.5 text-center text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="text-right min-w-20">
                              <div className="text-xs text-zinc-500">Subtotal</div>
                              <div className="text-sm font-bold text-emerald-400 font-mono">
                                {window.formatter.format(((part.price + part.price * part.margin /100) * part.quantity))}
                              </div>
                            </div>
                            <button
                              onClick={() => removePart(svcIdx, part.id)}
                              className="text-red-400 hover:text-red-300 p-2 hover:bg-red-500/10 rounded-md transition-colors"
                              title="Eliminar parte"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
                {current.every((s) => s.parts.length === 0) && (
                  <div className="text-center py-12 text-zinc-500">
                    <div className="text-4xl mb-3 opacity-50">📦</div>
                    <p className="text-base">Agregá servicios y componentes al presupuesto</p>
                  </div>
                )}
              </div>

              {/* Total y acciones */}
              <div className="p-4 border-t border-zinc-800 bg-zinc-900/80 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-zinc-400">Total</span>
                  <span className="text-2xl font-bold bg-clip-text text-transparent bg-linear-to-r from-emerald-400 to-cyan-300">
                    {window.formatter.format(getTotalWithMargin())}
                  </span>
                </div>
                {current.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => handleSave("pending")}
                      className="w-full py-2.5 bg-linear-to-r from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-400 text-white font-semibold rounded-xl shadow-lg hover:shadow-yellow-500/30 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {editingBudget ? "Actualizar (En espera)" : "Guardar (En espera)"}
                    </button>
                    <button
                      onClick={() => handleSave("active")}
                      className="w-full py-2.5 bg-linear-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold rounded-xl shadow-lg hover:shadow-blue-500/30 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {editingBudget ? "Actualizar (Activo)" : "Guardar (Activo)"}
                    </button>
                    {editingBudget ? (
                      <button
                        onClick={cancelEdit}
                        className="w-full py-2 bg-amber-800/50 hover:bg-amber-700/50 border border-amber-700/50 text-amber-400 rounded-xl transition-all text-sm"
                      >
                        Cancelar edición
                      </button>
                    ) : (
                      <button
                        onClick={clearCurrent}
                        className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 rounded-xl transition-all text-sm"
                      >
                        Limpiar todo
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── HISTORIAL ─────────────────────────────────────────────── */}
      {activeTab === "history" && (
        <div className="pt-4">
          {/* Filtros */}
          <div className="flex flex-wrap gap-3 mb-4 p-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl">
            <div className="flex items-center gap-2">
              <label className="text-sm text-zinc-400">Código:</label>
              <input
                type="text"
                placeholder="PRE-0001"
                value={localFilter.budgetCode || ""}
                onChange={(e) => setLocalFilter(prev => ({ ...prev, budgetCode: e.target.value || undefined }))}
                className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 w-32 font-mono"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-zinc-400">Estado:</label>
              <select
                value={localFilter.status || ""}
                onChange={(e) => setLocalFilter(prev => ({ ...prev, status: e.target.value || undefined }))}
                className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="">Todos</option>
                <option value="pending">En espera</option>
                <option value="active">Activo</option>
                <option value="completed">Terminado</option>
                <option value="cancelled">Cancelado</option>
                <option value="paused">Pausado</option>
              </select>
            </div>
            {localFilter.clientName && (
              <div className="flex items-center gap-2 bg-blue-500/20 border border-blue-500/30 rounded-xl px-3 py-2">
                <span className="text-sm text-blue-400">Cliente: {localFilter.clientName}</span>
                <button
                  onClick={() => setLocalFilter(prev => ({ ...prev, clientId: undefined, clientName: undefined }))}
                  className="text-blue-400 hover:text-blue-300"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
            {localFilter.budgetId && (
              <div className="flex items-center gap-2 bg-purple-500/20 border border-purple-500/30 rounded-xl px-3 py-2">
                <span className="text-sm text-purple-400">Mostrando 1 trabajo</span>
                <button
                  onClick={() => setLocalFilter(prev => ({ ...prev, budgetId: undefined }))}
                  className="text-purple-400 hover:text-purple-300"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
            <button
              onClick={handleClearFilter}
              className="ml-auto text-sm text-zinc-400 hover:text-white transition-colors"
            >
              Limpiar filtros
            </button>
          </div>

          {/* Lista de presupuestos filtrados */}
          {filteredHistory.length === 0 ? (
            <div className="text-center py-16 text-zinc-500 rounded-2xl bg-zinc-900/60 border border-zinc-800">
              <div className="text-6xl mb-4 opacity-50">📂</div>
              <p className="text-lg">No hay presupuestos que coincidan con los filtros</p>
            </div>
          ) : (
            filteredHistory.map((budget,i) => {
              const statusLabel = STATUS_LABELS[budget.status];
              const statusColor = STATUS_COLORS[budget.status];
              return (
                <div
                  key={budget.id}
                  className={`backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5 shadow-lg hover:border-zinc-700 transition-all duration-300 ${i > 0 ? 'mt-2' : ''}`}
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-mono text-purple-400 bg-purple-500/20 px-2 py-0.5 rounded">
                          {budget.code}
                        </span>
                        <strong className="text-lg text-white">{budget.client_name || "Sin cliente"}</strong>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500 text-sm">
                          {new Date(budget.date).toLocaleDateString()}
                        </span>
                        <span className={`px-3 py-1 border rounded-full text-sm font-medium ${statusColor}`}>
                          {statusLabel}
                        </span>
                      </div>
                    </div>
                    <span className="text-2xl font-bold bg-clip-text text-transparent bg-linear-to-r from-emerald-400 to-cyan-300">
                      {window.formatter.format(budget.total_with_margin)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-sm text-zinc-400 mb-4">
                    {budget.services.map((s, i) => (
                      <span key={i} className="px-3 py-1 bg-zinc-800/50 rounded-lg border border-zinc-700/50">
                        {s.type}: {s.parts.length} pieza(s)
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <select
                      value={budget.status}
                      onChange={async (e) => {
                        const result = await updateBudgetStatus(budget.id, e.target.value as BudgetStatus);
                        if (result.clientDeleted) {
                          await reloadClients();
                          await reloadStats();
                        }
                      }}
                      className="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                    >
                      <option value="pending">En espera</option>
                      <option value="active">Activo</option>
                      <option value="completed">Terminado</option>
                      <option value="cancelled">Cancelado</option>
                      <option value="paused">Pausado</option>
                    </select>
                    <button
                      onClick={() => handleEditBudget(budget)}
                      className="bg-linear-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white px-5 py-2 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-amber-500/30 transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleGeneratePdf(budget)}
                      className="bg-linear-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white px-5 py-2 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-emerald-500/30 transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      Generar PDF
                    </button>
                    <button
                      onClick={() => handleDeleteBudget(budget.id)}
                      className="bg-linear-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white px-5 py-2 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-red-500/30 transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ─── MODAL DE PDF ───────────────────────────────────────── */}
      {pdfBytes && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          {/* Contenedor Principal: Añadimos 'flex flex-col' y una altura fija del 90% */}
          <div className="bg-zinc-900 rounded-2xl p-6 max-w-5xl w-full shadow-2xl border border-zinc-800 h-[90dvh] flex flex-col">
            
            {/* Header: Altura fija */}
            <div className="flex justify-between items-center mb-4 shrink-0">
              <h3 className="text-lg font-bold bg-clip-text text-transparent bg-linear-to-r from-emerald-400 to-cyan-300">
                Visualización de Presupuesto
              </h3>
              <button 
                onClick={() => setPdfBytes(null)} 
                className="text-zinc-400 hover:text-white text-2xl transition-colors p-1"
              >
                &times;
              </button>
            </div>

            {/* Visor de PDF: flex-1 para que ocupe todo el resto del espacio */}
            <div className="flex-1 bg-zinc-800 rounded-xl overflow-hidden border border-zinc-700 relative">
              <embed 
                src={URL.createObjectURL(new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' }))} 
                className="w-full h-full" // Ocupa el 100% del contenedor flexible
              />
            </div>

            {/* Footer / Botones: Altura fija, margen superior para separar del embed */}
            <div className="mt-4 flex flex-row justify-between items-center shrink-0">
              <p className="text-xs text-zinc-500 italic">
                Tamaño: {Math.round(pdfBytes.length / 1024)} KB
              </p>
              <div className="flex gap-3">
                <a
                  href={URL.createObjectURL(new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' }))}
                  download={`presupuesto-${Date.now()}.pdf`}
                  className="px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold rounded-xl shadow-lg transition-all duration-300 transform hover:scale-[1.02]"
                >
                  Descargar PDF
                </a>
                <button
                  onClick={() => setPdfBytes(null)}
                  className="px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 rounded-xl transition-all"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
