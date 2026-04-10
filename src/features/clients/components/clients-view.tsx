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
 * @fileoverview Client management view.
 * Handles client CRUD operations, search, and budget history.
 * @module features/clients/components
 */

import { useState, useEffect } from "react";
import { useClient, Client, ClientCategory, ClientStats, BudgetSummary } from "../hooks/use-clients";
import { useBudget, BudgetType as Budget, BudgetStatus } from "../../budgets/hooks/use-budgets";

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

const STATUS_LABELS: Record<BudgetStatus, string> = {
  pending: "En espera",
  active: "Activo",
  completed: "Terminado",
  cancelled: "Cancelado",
  paused: "Pausado",
};

type ClientWithStats = Client & { stats?: ClientStats };

type ClientsViewProps = {
  onNavigateToHistory?: (clientId?: string, clientName?: string, budgetId?: string) => void;
};

export const ClientsView = ({ onNavigateToHistory }: ClientsViewProps) => {
  const { 
    clients, 
    loadClients, 
    addClient, 
    editClient, 
    removeClient, 
    getStats, 
    openWhatsApp, 
    globalStats,
    loadGlobalStats,
    getClientBudgets,
    openWhatsAppWithBudget,
  } = useClient();
  const { 
    loadBudgetsByClient, 
    history, 
  } = useBudget();
  
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<ClientCategory | "all">("all");
  const [selectedClient, setSelectedClient] = useState<ClientWithStats | null>(null);
  const [clientBudgets, setClientBudgets] = useState<Budget[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState("");
  const [showWorkPopup, setShowWorkPopup] = useState(false);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [clientBudgetSummaries, setClientBudgetSummaries] = useState<BudgetSummary[]>([]);
  const [selectedBudgetIds, setSelectedBudgetIds] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    dni_cuit: "",
    email: "",
    address: "",
    category: "persona" as ClientCategory,
    notes: "",
  });

  useEffect(() => {
    loadClients();
    loadGlobalStats();
  }, [loadClients, loadGlobalStats]);

  useEffect(() => {
    if (selectedClient) {
      loadClientDetails(selectedClient.id);
    }
  }, [selectedClient, history]);

  const loadClientDetails = async (clientId: string) => {
    const stats = await getStats(clientId);
    const budgets = await loadBudgetsByClient(clientId);
    setClientBudgets(budgets);
    setSelectedClient(prev => prev ? { ...prev, stats } : null);
  };

  const handleClientSelect = (client: ClientWithStats) => {
    setSelectedClient(client);
    setNotesDraft(client.notes || "");
    setEditingNotes(false);
  };

  const handleNotesEdit = () => {
    setEditingNotes(true);
    setNotesDraft(selectedClient?.notes || "");
  };

  const handleNotesSave = async () => {
    if (!selectedClient) return;
    await editClient({
      ...selectedClient,
      notes: notesDraft.trim() || null,
    });
    setEditingNotes(false);
    loadClientDetails(selectedClient.id);
  };

  const handleNotesCancel = () => {
    setNotesDraft(selectedClient?.notes || "");
    setEditingNotes(false);
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.name.toLowerCase().includes(search.toLowerCase()) ||
                         client.dni_cuit?.includes(search) ||
                         client.phone?.includes(search);
    const matchesCategory = filterCategory === "all" || client.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCreate = async () => {
    if (!formData.name.trim()) return;
    
    const newClient = await addClient({
      name: formData.name.trim(),
      phone: formData.phone.trim() || null,
      dni_cuit: formData.dni_cuit.trim() || null,
      email: formData.email.trim() || null,
      address: formData.address.trim() || null,
      category: formData.category,
      notes: formData.notes.trim() || null,
    });

    setShowCreateModal(false);
    resetForm();
    setSelectedClient(newClient);
  };

  const handleEdit = async () => {
    if (!formData.name.trim() || !selectedClient) return;
    
    await editClient({
      ...selectedClient,
      name: formData.name.trim(),
      phone: formData.phone.trim() || null,
      dni_cuit: formData.dni_cuit.trim() || null,
      email: formData.email.trim() || null,
      address: formData.address.trim() || null,
      category: formData.category,
      notes: formData.notes.trim() || null,
    });

    setShowEditModal(false);
    resetForm();
    loadClientDetails(selectedClient.id);
  };

  const handleDelete = async (client: Client) => {
    if (!confirm(`¿Eliminar a ${client.name}? Esta acción no se puede deshacer.`)) return;
    await removeClient(client.id);
    if (selectedClient?.id === client.id) {
      setSelectedClient(null);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      phone: "",
      dni_cuit: "",
      email: "",
      address: "",
      category: "persona",
      notes: "",
    });
  };

  const openEditModal = (client: Client) => {
    setFormData({
      name: client.name,
      phone: client.phone || "",
      dni_cuit: client.dni_cuit || "",
      email: client.email || "",
      address: client.address || "",
      category: client.category,
      notes: client.notes || "",
    });
    setSelectedClient(client);
    setShowEditModal(true);
  };

  const handleViewAllWork = () => {
    setShowWorkPopup(true);
  };

  const handleSelectWork = (budgetId: string) => {
    if (onNavigateToHistory && selectedClient) {
      onNavigateToHistory(selectedClient.id, selectedClient.name, budgetId);
    }
    setShowWorkPopup(false);
  };

  const handleWhatsApp = async () => {
    if (!selectedClient) return;
    const budgets = await getClientBudgets(selectedClient.id);
    setClientBudgetSummaries(budgets);
    setShowWhatsAppModal(true);
  };

  const handleSendWhatsApp = (budgetIds: string[]) => {
    if (!selectedClient) return;
    const selectedBudgets = clientBudgetSummaries.filter(b => budgetIds.includes(b.id));
    openWhatsAppWithBudget(selectedClient, selectedBudgets);
    setShowWhatsAppModal(false);
  };

  const STATUS_COLORS: Record<string, string> = {
    pending: "bg-yellow-500/20 text-yellow-400",
    active: "bg-blue-500/20 text-blue-400",
    completed: "bg-emerald-500/20 text-emerald-400",
    cancelled: "bg-red-500/20 text-red-400",
    paused: "bg-zinc-500/20 text-zinc-400",
  };

  return (
    <div className="animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5">
          <div className="text-3xl font-bold text-white">{globalStats?.totalClients || 0}</div>
          <div className="text-sm text-zinc-400">Total clientes</div>
        </div>
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-amber-500/30 rounded-2xl p-5">
          <div className="text-3xl font-bold text-amber-400">{clients.filter(c => c.category === "temporal").length}</div>
          <div className="text-sm text-zinc-400">Temporales</div>
        </div>
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-blue-500/30 rounded-2xl p-5">
          <div className="text-3xl font-bold text-blue-400">{clients.filter(c => c.category === "persona").length}</div>
          <div className="text-sm text-zinc-400">Personas</div>
        </div>
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-purple-500/30 rounded-2xl p-5">
          <div className="text-3xl font-bold text-purple-400">{clients.filter(c => c.category === "empresa").length}</div>
          <div className="text-sm text-zinc-400">Empresas</div>
        </div>
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-emerald-500/30 rounded-2xl p-5">
          <div className="text-2xl font-bold text-emerald-400">
            {window.formatter.format(globalStats?.totalBilled || 0)}
          </div>
          <div className="text-sm text-zinc-400">Total facturado</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista de clientes */}
        <div className="lg:col-span-2 backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl shadow-lg overflow-hidden">
          <div className="p-4 border-b border-zinc-800 bg-zinc-900/80 flex flex-col md:flex-row gap-3">
            <input
              type="text"
              placeholder="Buscar por nombre, DNI o teléfono..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as ClientCategory | "all")}
              className="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="all">Todas las categorías</option>
              <option value="temporal">Temporal</option>
              <option value="persona">Persona</option>
              <option value="empresa">Empresa</option>
            </select>
            <button
              onClick={() => { resetForm(); setShowCreateModal(true); }}
              className="bg-linear-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg hover:shadow-blue-500/30"
            >
              + Nuevo
            </button>
          </div>

          <div className="divide-y divide-zinc-800/50 max-h-[60vh] overflow-y-auto">
            {filteredClients.length === 0 ? (
              <div className="p-8 text-center text-zinc-500">
                {clients.length === 0 ? "No hay clientes registrados" : "No se encontraron resultados"}
              </div>
            ) : (
              filteredClients.map((client) => (
                <div
                  key={client.id}
                  onClick={() => handleClientSelect(client)}
                  className={`p-4 hover:bg-zinc-800/30 cursor-pointer transition-colors ${
                    selectedClient?.id === client.id ? "bg-zinc-800/50 border-l-2 border-blue-500" : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-lg font-bold text-zinc-400">
                        {client.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-white flex items-center gap-2">
                          {client.name}
                          <span className={`px-2 py-0.5 text-xs rounded-full border ${CATEGORY_COLORS[client.category]}`}>
                            {CATEGORY_LABELS[client.category]}
                          </span>
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5">
                          {client.phone || "Sin teléfono"}
                          {client.dni_cuit && ` • ${client.dni_cuit}`}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {client.phone && (
                        <button
                          onClick={(e) => { e.stopPropagation(); openWhatsApp(client.phone!, client.name, 0); }}
                          className="p-2 hover:bg-emerald-500/10 rounded-lg transition-colors"
                          title="Enviar WhatsApp"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="#25D366" className="text-emerald-400">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                          </svg>
                        </button>
                      )}
                      <button
                        onClick={(e) => { e.stopPropagation(); openEditModal(client); }}
                        className="p-2 hover:bg-blue-500/10 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-400">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(client); }}
                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Eliminar"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-400">
                          <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Panel de detalle del cliente */}
        <div className="lg:col-span-1">
          {selectedClient ? (
            <div className="backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl shadow-lg overflow-hidden sticky top-20">
              <div className="p-5 bg-zinc-900/80 border-b border-zinc-800">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center text-2xl font-bold text-zinc-400">
                    {selectedClient.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white">{selectedClient.name}</h3>
                    <span className={`px-2 py-0.5 text-xs rounded-full border ${CATEGORY_COLORS[selectedClient.category]}`}>
                      {CATEGORY_LABELS[selectedClient.category]}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Contacto</div>
                  <div className="text-sm text-zinc-300">
                    {selectedClient.phone || "Sin teléfono"}
                  </div>
                  {selectedClient.email && (
                    <div className="text-sm text-zinc-300">{selectedClient.email}</div>
                  )}
                  {selectedClient.dni_cuit && (
                    <div className="text-sm text-zinc-400 text-xs mt-1">DNI/CUIT: {selectedClient.dni_cuit}</div>
                  )}
                </div>

                {selectedClient.address && (
                  <div>
                    <div className="text-xs text-zinc-500 mb-1">Dirección</div>
                    <div className="text-sm text-zinc-300">{selectedClient.address}</div>
                  </div>
                )}

                {/* Notas en tiempo real */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-xs text-zinc-500">Notas</div>
                    {!editingNotes && (
                      <button
                        onClick={handleNotesEdit}
                        className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        Editar
                      </button>
                    )}
                  </div>
                  {editingNotes ? (
                    <div className="space-y-2">
                      <textarea
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 h-20 resize-none"
                        placeholder="Agregar notas sobre el cliente..."
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={handleNotesCancel}
                          className="flex-1 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 rounded-lg text-xs transition-colors"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={handleNotesSave}
                          className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium transition-colors"
                        >
                          Guardar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className={`text-sm ${selectedClient.notes ? "text-zinc-400" : "text-zinc-600 italic"}`}>
                      {selectedClient.notes || "Sin notas"}
                    </div>
                  )}
                </div>

                <div className="border-t border-zinc-800 pt-4">
                  <div className="text-xs text-zinc-500 mb-2">Estadísticas</div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-2 bg-zinc-800/50 rounded-lg">
                      <div className="text-lg font-bold text-white">{selectedClient.stats?.totalBudgets || 0}</div>
                      <div className="text-xs text-zinc-500">Trabajos</div>
                    </div>
                    <div className="text-center p-2 bg-zinc-800/50 rounded-lg">
                      <div className="text-lg font-bold text-yellow-400">{selectedClient.stats?.activeBudgets || 0}</div>
                      <div className="text-xs text-zinc-500">En taller</div>
                    </div>
                    <div className="text-center p-2 bg-zinc-800/50 rounded-lg">
                      <div className="text-lg font-bold text-emerald-400">
                        {window.formatter.format(selectedClient.stats?.totalSpent || 0)}
                      </div>
                      <div className="text-xs text-zinc-500">Total</div>
                    </div>
                  </div>
                </div>

                {/* Historial reciente */}
                {clientBudgets.length > 0 && (
                  <div className="border-t border-zinc-800 pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-xs text-zinc-500">Trabajos ({clientBudgets.length})</div>
                      {onNavigateToHistory && (
                        <button
                          onClick={handleViewAllWork}
                          className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                        >
                          Ver todos
                        </button>
                      )}
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {clientBudgets.slice(0, 5).map((budget: Budget) => (
                        <div 
                          key={budget.id} 
                          onClick={() => handleSelectWork(budget.id)}
                          className="p-3 bg-zinc-800/30 rounded-lg border border-zinc-800/50 hover:bg-zinc-800/50 hover:border-blue-500/30 cursor-pointer transition-all"
                        >
                          <div className="flex justify-between items-start">
                            <div className="text-xs text-zinc-400">
                              {new Date(budget.date).toLocaleDateString()}
                            </div>
                            <span className={`px-2 py-0.5 text-xs rounded-full ${STATUS_COLORS[budget.status] || ""}`}>
                              {STATUS_LABELS[budget.status as BudgetStatus]}
                            </span>
                          </div>
                          <div className="text-sm font-medium text-white mt-1">
                            {budget.services.length} servicio(s)
                          </div>
                          <div className="text-sm text-emerald-400">
                            {window.formatter.format(budget.total_with_margin)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedClient.phone && (
                  <button
                    onClick={handleWhatsApp}
                    className="w-full mt-4 py-3 bg-linear-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-medium rounded-xl shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    WhatsApp
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl shadow-lg p-8 text-center">
              <div className="text-6xl mb-4 opacity-50">👤</div>
              <p className="text-zinc-400">Selecciona un cliente para ver sus detalles</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Crear Cliente */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-2xl p-6 max-w-md w-full shadow-2xl border border-zinc-800">
            <h3 className="text-lg font-bold text-white mb-4">Nuevo Cliente</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Nombre *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Teléfono</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">DNI / CUIT</label>
                <input
                  type="text"
                  value={formData.dni_cuit}
                  onChange={(e) => setFormData({ ...formData, dni_cuit: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Categoría</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as ClientCategory })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  <option value="persona">Persona</option>
                  <option value="empresa">Empresa</option>
                  <option value="temporal">Temporal (se borra al finalizar)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Notas</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 h-20 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowCreateModal(false); resetForm(); }}
                className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreate}
                disabled={!formData.name.trim()}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-colors disabled:opacity-50"
              >
                Crear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Cliente */}
      {showEditModal && selectedClient && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-2xl p-6 max-w-md w-full shadow-2xl border border-zinc-800">
            <h3 className="text-lg font-bold text-white mb-4">Editar Cliente</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Nombre *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-zinc-400 mb-1">Teléfono</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm text-zinc-400 mb-1">DNI/CUIT</label>
                  <input
                    type="text"
                    value={formData.dni_cuit}
                    onChange={(e) => setFormData({ ...formData, dni_cuit: e.target.value })}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Dirección</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Categoría</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as ClientCategory })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  <option value="persona">Persona</option>
                  <option value="empresa">Empresa</option>
                  <option value="temporal">Temporal (se borra al finalizar)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Notas</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 h-20 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowEditModal(false); resetForm(); }}
                className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleEdit}
                disabled={!formData.name.trim()}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-colors disabled:opacity-50"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Selección de Presupuestos para WhatsApp */}
      {showWhatsAppModal && selectedClient && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-zinc-800 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">
                Seleccionar presupuestos
              </h3>
              <button
                onClick={() => setShowWhatsAppModal(false)}
                className="text-zinc-400 hover:text-white text-2xl transition-colors"
              >
                &times;
              </button>
            </div>
            <p className="text-sm text-zinc-400 mb-4">
              Seleccioná los presupuestos que querés enviar por WhatsApp a {selectedClient.name}
            </p>
            
            <div className="flex-1 overflow-y-auto space-y-2 max-h-64">
              {clientBudgetSummaries.length === 0 ? (
                <div className="text-center py-8 text-zinc-500">
                  Este cliente no tiene presupuestos registrados
                </div>
              ) : (
                clientBudgetSummaries.map((budget) => (
                  <BudgetSelectionItem
                    key={budget.id}
                    budget={budget}
                    onSelect={(id, selected) => {
                      if (selected) {
                        setSelectedBudgetIds(prev => [...prev, id]);
                      } else {
                        setSelectedBudgetIds(prev => prev.filter(bid => bid !== id));
                      }
                    }}
                    selected={selectedBudgetIds.includes(budget.id)}
                  />
                ))
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-zinc-800 flex gap-3">
              <button
                onClick={() => setShowWhatsAppModal(false)}
                className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleSendWhatsApp(selectedBudgetIds)}
                disabled={selectedBudgetIds.length === 0}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Enviar ({selectedBudgetIds.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Popup de Trabajos del Cliente */}
      {showWorkPopup && selectedClient && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-2xl p-6 max-w-2xl w-full shadow-2xl border border-zinc-800 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">
                Trabajos de {selectedClient.name}
              </h3>
              <button
                onClick={() => setShowWorkPopup(false)}
                className="text-zinc-400 hover:text-white text-2xl transition-colors"
              >
                &times;
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-2">
              {clientBudgets.length === 0 ? (
                <div className="text-center py-8 text-zinc-500">
                  Este cliente no tiene trabajos registrados
                </div>
              ) : (
                clientBudgets.map((budget: Budget) => (
                  <div
                    key={budget.id}
                    onClick={() => handleSelectWork(budget.id)}
                    className="p-4 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700 hover:border-blue-500/50 rounded-xl cursor-pointer transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-zinc-400">
                          {new Date(budget.date).toLocaleDateString()}
                        </span>
                        <span className={`px-2 py-0.5 text-xs rounded-full ${STATUS_COLORS[budget.status] || ""}`}>
                          {budget.status}
                        </span>
                      </div>
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-500">
                        <path d="M9 18l6-6-6-6"/>
                      </svg>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-zinc-300">
                        {budget.services.length} servicio(s) • {budget.services.reduce((sum: number, s: { parts: unknown[] }) => sum + s.parts.length, 0)} pieza(s)
                      </div>
                      <div className="text-lg font-bold text-emerald-400">
                        {window.formatter.format(budget.total_with_margin)}
                      </div>
                    </div>
                    {budget.services.map((svc: { type: string; parts: { name: string }[] }, i: number) => (
                      <div key={i} className="mt-2 text-xs text-zinc-500">
                        <span className="text-blue-400">{svc.type}</span>: {svc.parts.map((p: { name: string }) => p.name).join(", ")}
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

type BudgetSelectionItemProps = {
  budget: BudgetSummary;
  selected: boolean;
  onSelect: (id: string, selected: boolean) => void;
};

const BudgetSelectionItem = ({ budget, selected, onSelect }: BudgetSelectionItemProps) => {
  const STATUS_COLORS: Record<string, string> = {
    pending: "bg-yellow-500/20 text-yellow-400",
    active: "bg-blue-500/20 text-blue-400",
    completed: "bg-emerald-500/20 text-emerald-400",
    cancelled: "bg-red-500/20 text-red-400",
    paused: "bg-zinc-500/20 text-zinc-400",
  };

  const date = new Date(budget.date).toLocaleDateString("es-AR");

  return (
    <div
      onClick={() => onSelect(budget.id, !selected)}
      className={`p-4 rounded-xl cursor-pointer transition-all border ${
        selected
          ? "bg-emerald-500/10 border-emerald-500/50"
          : "bg-zinc-800/50 border-zinc-700 hover:border-zinc-600"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
          selected
            ? "bg-emerald-500 border-emerald-500"
            : "border-zinc-500"
        }`}>
          {selected && (
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-300">{date}</span>
            <span className={`px-2 py-0.5 text-xs rounded-full ${STATUS_COLORS[budget.status] || ""}`}>
              {STATUS_LABELS[budget.status as BudgetStatus]}
            </span>
          </div>
          <div className="text-sm text-zinc-400 mt-1 line-clamp-1">
            {budget.services.join(" • ")}
          </div>
        </div>
        <div className="text-lg font-bold text-emerald-400">
          {window.formatter.format(budget.total)}
        </div>
      </div>
    </div>
  );
};
