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
 * @fileoverview Inventory management view.
 * Manages parts, stock levels, and pricing.
 * @module features/inventory/components
 */

import React, { useState } from "react";
import { useInventory, InventoryItem } from "../hooks/use-inventory";

const CATEGORIES = [
  // Componentes PC
  { value: "cpu", label: "Procesador (CPU)" },
  { value: "gpu", label: "Tarjeta de Video (GPU)" },
  { value: "ram", label: "Memoria RAM" },
  { value: "storage", label: "Almacenamiento" },
  { value: "motherboard", label: "Motherboard" },
  { value: "psu", label: "Fuente de Poder (PSU)" },
  { value: "cooling", label: "Refrigeración" },
  { value: "case", label: "Gabinete" },
  // Otros
  { value: "pantalla", label: "Pantalla" },
  { value: "ssd", label: "SSD" },
  { value: "pasta_termica", label: "Pasta térmica" },
  { value: "otro", label: "Otro" },
];

export const InventoryView = () => {
  const { items, addItem, updateQuantity, removeItem, totalValue, totalItems } = useInventory();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<InventoryItem["category"]>("otro");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price) return;

    setSaving(true);
    try {
      const item: InventoryItem = {
        id: Date.now().toString(),
        name: name.trim(),
        category,
        quantity,
        price: parseFloat(price) || 0,
      };
      await addItem(item);
      setName("");
      setPrice("");
      setQuantity(1);
      showMessage("success", "Item agregado correctamente");
    } catch (error) {
      showMessage("error", "Error al guardar el item");
      console.error("Error adding item:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este item?")) return;
    try {
      await removeItem(id);
      showMessage("success", "Item eliminado");
    } catch (error) {
      showMessage("error", "Error al eliminar el item");
    }
  };

  // Filtrar items
  const filteredItems = items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === "all" || item.category === filterCategory;
    const matchesLowStock = !lowStockOnly || item.quantity < 5; // ejemplo: bajo stock < 5
    return matchesSearch && matchesCategory && matchesLowStock;
  });

  const getCategoryBadge = (cat: string) => {
    const map: Record<string, string> = {
      pantalla: "bg-red-500/10 text-red-400 border-red-500/30",
      ssd: "bg-orange-500/10 text-orange-400 border-orange-500/30",
      pasta_termica: "bg-blue-500/10 text-blue-400 border-blue-500/30",
      otro: "bg-zinc-500/10 text-zinc-400 border-zinc-500/30",
    };
    return map[cat] || map["otro"];
  };

  return (
    <div className="animate-fade-in">
      {/* Mensaje de feedback */}
      {message && (
        <div className={`mb-4 p-4 rounded-xl border ${
          message.type === "success"
            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
            : "bg-red-500/10 border-red-500/30 text-red-300"
        } animate-fade-in transition-all`}>
          {message.text}
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-emerald-500/30 rounded-2xl p-5">
          <div className="text-3xl font-bold text-emerald-400 mb-1">{totalItems()}</div>
          <div className="text-sm text-zinc-400">Total items en stock</div>
        </div>
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-cyan-500/30 rounded-2xl p-5">
          <div className="text-3xl font-bold text-cyan-400 mb-1">{window.formatter.format(totalValue())}</div>
          <div className="text-sm text-zinc-400">Valor total del inventario</div>
        </div>
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-blue-500/30 rounded-2xl p-5">
          <div className="text-3xl font-bold text-blue-400 mb-1">{items.length}</div>
          <div className="text-sm text-zinc-400">Productos distintos</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulario */}
        <div className="lg:col-span-1 backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-linear-to-b from-emerald-400 to-cyan-300 rounded-full"></span>
            Agregar Item
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Nombre</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Pantalla iPhone 11"
                required
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as InventoryItem["category"])}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Precio costo</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                required
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Cantidad</label>
              <input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                required
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-linear-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-emerald-500/30 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {saving ? "Guardando..." : "Agregar Item"}
            </button>
          </form>
        </div>

        {/* Tabla de inventario */}
        <div className="lg:col-span-2 backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl shadow-lg overflow-hidden">
          {/* Filtros y búsqueda */}
          <div className="p-4 border-b border-zinc-800 bg-zinc-900/80 flex flex-col md:flex-row gap-3">
            <input
              type="text"
              placeholder="Buscar items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
            >
              <option value="all">Todas las categorías</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
            <label className="flex items-center gap-2 px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl cursor-pointer select-none">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => setLowStockOnly(e.target.checked)}
                className="accent-blue-500"
              />
              <span className="text-sm text-zinc-300">Bajo stock</span>
            </label>
          </div>

          {/* Tabla */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-zinc-800/80 backdrop-blur text-left">
                <tr>
                  <th className="p-4 font-semibold text-zinc-300">Nombre</th>
                  <th className="p-4 font-semibold text-zinc-300">Categoría</th>
                  <th className="p-4 font-semibold text-zinc-300 text-right">Cant.</th>
                  <th className="p-4 font-semibold text-zinc-300 text-right">Precio</th>
                  <th className="p-4 font-semibold text-zinc-300 text-right">Total</th>
                  <th className="p-4 w-20"></th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item, idx) => (
                  <tr
                    key={item.id}
                    className={`border-t border-zinc-800/50 hover:bg-zinc-800/30 transition-colors ${idx % 2 === 0 ? "bg-zinc-900/40" : "bg-zinc-900/20"}`}
                  >
                    <td className="p-4 font-medium">{item.name}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs border ${getCategoryBadge(item.category)}`}>
                        {CATEGORIES.find(c => c.value === item.category)?.label || item.category}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-8 h-8 flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 rounded-lg border border-zinc-700 transition-colors"
                        >
                          −
                        </button>
                        <span className="w-10 text-center font-mono font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-8 h-8 flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 rounded-lg border border-zinc-700 transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="p-4 text-right font-mono">{window.formatter.format(item.price)}</td>
                    <td className="p-4 text-right font-mono font-semibold text-cyan-300">
                      {window.formatter.format((item.price * item.quantity))}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-red-400 hover:text-red-300 p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Eliminar"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredItems.length === 0 && (
              <div className="p-8 text-center text-zinc-500">
                {items.length === 0 ? "No hay items en el inventario" : "No se encontraron resultados"}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
