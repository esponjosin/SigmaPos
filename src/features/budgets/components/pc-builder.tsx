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
 * @fileoverview PC component builder for custom builds.
 * Allows selecting parts from inventory and building custom PC configurations.
 * @module features/budgets/components
 */

import { useState, useMemo } from "react";
import { useBudget, PartType as Part, ServiceBudgetType as ServiceBudget } from "../hooks/use-budgets";
import { useInventory, InventoryItem } from "../../inventory/hooks/use-inventory";
import { Icons } from "../../../components/ui/icons";

interface PCBuilderProps {
  serviceIndex: number;
  service: ServiceBudget;
}

type PCComponentCategory = 'cpu' | 'gpu' | 'ram' | 'storage' | 'motherboard' | 'psu' | 'cooling' | 'case' | 'maintenance';

const PC_CATEGORIES: PCComponentCategory[] = ['cpu', 'gpu', 'ram', 'storage', 'motherboard', 'psu', 'cooling', 'case', 'maintenance'];

const maintenance: InventoryItem[]   = [
    { id: '1', name: "Formateo completo", category: 'maintenance', price: 1500, quantity: 1 },
    { id: '2', name: "Reemplazo de pasta térmica", category: 'maintenance', price: 800, quantity: 1 },
    { id: '3', name: "Instalación de SSD", category: 'maintenance', price: 1200, quantity: 1 },
    { id: '4', name: "Reemplazo de RAM", category: 'maintenance', price: 1000, quantity: 1 },
    { id: '5', name: "Limpieza interna", category: 'maintenance', price: 600, quantity: 1 },
    { id: '6', name: "Reinstalación de SO", category: 'maintenance', price: 1800, quantity: 1 },
  ]

const COMPONENT_ICONS: Record<PCComponentCategory, keyof typeof Icons> = {
  cpu: "Cpu",
  gpu: "Monitor",
  ram: "Memory",
  motherboard: "Board",
  psu: "Power",
  cooling: "Fan",
  case: "Box",
  storage: "HardDrive",
  maintenance: 'Package'
};

const COMPONENT_LABELS: Record<PCComponentCategory, string> = {
  cpu: 'Procesador (CPU)',
  gpu: 'Tarjeta de Video (GPU)',
  ram: 'Memoria RAM',
  storage: 'Almacenamiento',
  motherboard: 'Motherboard',
  psu: 'Fuente de Poder (PSU)',
  cooling: 'Refrigeración',
  case: 'Gabinete',
  maintenance: 'Mantenimiento'
};

export const PCBuilder: React.FC<PCBuilderProps> = ({ serviceIndex, service }) => {
  const {
    updatePartDescription,
    updatePartPrice,
    updatePartMargin,
    updatePartName,
    setPartQuantity,
    removePart,
    addPart,
  } = useBudget();

  const { items: inventoryItems } = useInventory();

  const [selectedCategory, setSelectedCategory] = useState<PCComponentCategory>(PC_CATEGORIES[0]);
  const [searchTerm, setSearchTerm] = useState('');

  // Filtrar items del inventario que son componentes de PC
  const pcInventoryItems = useMemo(() => {
    return inventoryItems.filter(item =>
      PC_CATEGORIES.includes(item.category as PCComponentCategory)
    );
  }, [inventoryItems]);

  // Filtrar por categoría y búsqueda
  const filteredItems = useMemo(() => {
    return selectedCategory == 'maintenance' ? maintenance : pcInventoryItems.filter(item => {
      const matchesCategory = item.category === selectedCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (item.description?.toLowerCase().includes(searchTerm.toLowerCase()));
      const notAlreadyAdded = !service.parts.some((p: Part) => p.name === item.name);
      return matchesCategory && matchesSearch && notAlreadyAdded;
    });
  }, [pcInventoryItems, selectedCategory, searchTerm, service.parts]);

  const handleRemovePart = (partId: string) => {
    removePart(serviceIndex, partId);
  };

  const handleAddFromInventory = (item: InventoryItem) => {
    const newPart: Part = {
      id: item.id + '-' + Date.now().toString() + Math.random().toString(36).slice(2),
      name: COMPONENT_LABELS[item.category as PCComponentCategory],
      description: item.name || '',
      price: item.price,
      quantity: 1,
      margin: 20,
    };
    addPart(serviceIndex, newPart);
  };

  const handleAddCustomPart = () => {
    const customPart: Part = {
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      name: "Nueva parte",
      description: "",
      price: 0,
      quantity: 1,
      margin: 20,
    };
    addPart(serviceIndex, customPart);
  };

  // Calcular totales del servicio
  const calculateServiceTotals = () => {
    let baseTotal = 0;
    let marginTotal = 0;
    service.parts.forEach((p: Part) => {
      const price = Number.parseFloat(p.price.toString() || "0") || 0;
      const quantity = Number.parseInt(p.quantity.toString() || "0") || 0;
      const margin = Number.parseFloat(p.margin?.toString() || "0") || 0;
      const subtotalBase = price * quantity;
      const subtotalMargin = subtotalBase * (1 + margin / 100);
      baseTotal += subtotalBase;
      marginTotal += subtotalMargin - subtotalBase;
    });
    return { baseTotal, marginTotal, totalWithMargin: baseTotal + marginTotal };
  };

  const { marginTotal, totalWithMargin } = calculateServiceTotals();

  return (
    <div className="space-y-6">
      {/* Panel de selección desde inventario */}
      <div className="backdrop-blur-xl bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h5 className="text-sm font-semibold text-purple-300 uppercase tracking-wide">
            Componentes del Inventario
          </h5>
          <span className="text-xs text-zinc-400">
            {filteredItems.length} disponible(s)
          </span>
        </div>

        {/* Categorías */}
        <div className="flex flex-wrap gap-2 mb-4">
          {PC_CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                  : 'bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 border border-zinc-700'
              }`}
            >
              {COMPONENT_LABELS[cat]}
            </button>
          ))}
        </div>

        {/* Buscador */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Buscar componente en inventario..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
          />
        </div>

        {/* Grid de componentes */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-80 overflow-y-auto p-1">
            {filteredItems.map(item => {
              const IconComponent = Icons[COMPONENT_ICONS[item.category as PCComponentCategory]];
              return (
                <button
                  key={item.id}
                  onClick={() => handleAddFromInventory(item)}
                  className="p-4 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700 hover:border-purple-500/50 rounded-xl transition-all duration-300 hover:scale-[1.02] text-left group"
                >
                  {IconComponent && <IconComponent className="h-6 w-6 mb-2 text-purple-400" />}
                  <div className="text-sm font-medium line-clamp-2">{item.name}</div>
                  {item.description && (
                    <div className="text-xs text-zinc-500 mt-1 line-clamp-1">{item.description}</div>
                  )}
                  <div className="text-xs text-zinc-400 mt-2 font-mono">${item.price.toFixed(2)}</div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-zinc-500 text-sm">
            No hay componentes en inventario para esta categoría
          </div>
        )}
      </div>

      {/* Lista de componentes agregados */}
      {service.parts.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Componentes seleccionados ({service.parts.length})
            </h5>
          </div>

          <div className="space-y-3">
            {service.parts.map((part: Part) => {
              // Intentar encontrar ícono desde catálogo o desde inventario
              const fromInventory = pcInventoryItems.find(i => i.id === part.id || i.name === part.name);
              const iconCategory = (fromInventory?.category as PCComponentCategory) || Object.keys(COMPONENT_LABELS).find(c =>
                COMPONENT_LABELS[c as PCComponentCategory].toLowerCase().split(' ')[0] === part.name.toLowerCase().split(' ')[0]
              ) as PCComponentCategory | undefined;
              const IconComponent = iconCategory ? Icons[COMPONENT_ICONS[iconCategory]] : null;

              const price = Number.parseFloat(part.price.toString() || "0") || 0;
              const quantity = Number.parseInt(part.quantity.toString() || "0") || 0;
              const margin = Number.parseFloat(part.margin?.toString() || "0") || 0;
              const subtotalBase = price * quantity;
              const subtotalMargin = subtotalBase * (1 + margin / 100);
              const gain = subtotalMargin - subtotalBase;

              return (
                <div
                  key={part.id}
                  className="bg-zinc-800/40 border border-zinc-700/60 rounded-xl p-4 hover:border-purple-500/30 transition-all duration-300 group"
                >
                  <div className="flex items-start gap-3">
                    {IconComponent && (
                      <div className="mt-1">
                        <IconComponent className="h-5 w-5 text-purple-400" />
                      </div>
                    )}
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-3">
                      <div className="md:col-span-3">
                        <label className="text-xs text-purple-300 mb-1 block">Componente</label>
                        <input
                          type="text"
                          value={part.name}
                          onChange={(e) => updatePartName(serviceIndex, part.id, e.target.value)}
                          placeholder="Nombre"
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="text-xs text-purple-300 mb-1 block">Descripción / Modelo / Marca</label>
                        <input
                          type="text"
                          value={part.description}
                          onChange={(e) => updatePartDescription(serviceIndex, part.id, e.target.value)}
                          placeholder="Ej: Ryzen 5 5600X, Kingston DDR4 3200MHz..."
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-xs text-purple-300 mb-1 block">Precio</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={part.price}
                          onChange={(e) => updatePartPrice(serviceIndex, part.id, parseFloat(e.target.value) || 0)}
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                        />
                      </div>
                      <div className="md:col-span-1">
                        <label className="text-xs text-purple-300 mb-1 block">Cant.</label>
                        <input
                          type="number"
                          min="1"
                          value={part.quantity}
                          onChange={(e) => setPartQuantity(serviceIndex, part.id, parseInt(e.target.value) || 1)}
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                        />
                      </div>
                      <div className="md:col-span-1 flex items-end">
                        <button
                          onClick={() => handleRemovePart(part.id)}
                          className="w-full h-9 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/50 text-red-400 hover:text-red-300 rounded-lg transition-all duration-300 flex items-center justify-center"
                          title="Eliminar"
                        >
                          {Icons.Trash({})}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-end gap-4 text-sm border-t border-zinc-700/50 pt-2">
                    <div className="text-zinc-400">
                      <span className="text-xs">Margen %: </span>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={part.margin}
                        onChange={(e) => updatePartMargin(serviceIndex, part.id, parseFloat(e.target.value) || 0)}
                        className="w-16 bg-zinc-900 border border-zinc-700 rounded px-2 py-0.5 text-center text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/50 inline-block"
                      />
                    </div>
                    <div className="text-zinc-400">
                      Subtotal: <span className="font-mono text-zinc-300">{window.formatter.format(subtotalBase)}</span>
                    </div>
                    <div className="text-emerald-400 font-semibold">
                      Total: {window.formatter.format(subtotalMargin)}
                    </div>
                    <div className="text-xs text-emerald-500">
                      +{window.formatter.format(gain)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mensaje cuando no hay nada agregado */}
      {service.parts.length === 0 && (
        <div className="text-center py-12 text-zinc-500 bg-zinc-900/20 border border-dashed border-zinc-700 rounded-2xl">
          <div className="text-4xl mb-3 opacity-50">🔧</div>
          <p className="text-base mb-1">No hay componentes agregados aún</p>
          <p className="text-sm opacity-70">Selecciona componentes del inventario arriba o agrega piezas manualmente</p>
        </div>
      )}

      {/* Botón para agregar parte personalizada */}
      <div className="flex gap-3 pt-2 border-t border-zinc-800">
        <button
          onClick={handleAddCustomPart}
          className="flex-1 py-3 bg-linear-to-r from-purple-600/20 to-purple-500/20 hover:from-purple-600/30 hover:to-purple-500/30 border border-purple-500/50 rounded-xl text-purple-300 font-medium transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2"
        >
          {Icons.Plus({})} Agregar pieza personalizada
        </button>
      </div>

      {/* Resumen del servicio */}
      {service.parts.length > 0 && (
        <div className="border-t border-purple-500/20 mt-6 pt-4 bg-purple-900/5 rounded-2xl p-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div className="text-sm text-zinc-400">
              <div>{service.parts.length} componente(s)</div>
              <div className="text-xs text-zinc-500 mt-0.5">
                {service.parts.reduce((sum: number, p: Part) => sum + p.quantity, 0)} unidad(es) en total
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-zinc-500">Total con margen</div>
              <div className="text-2xl font-bold bg-clip-text text-transparent bg-linear-to-r from-emerald-400 to-cyan-300">
                {window.formatter.format(totalWithMargin)}
              </div>
              <div className="text-xs text-emerald-400 flex items-center justify-end gap-1 mt-0.5">
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8 4-4 6 6" />
                </svg>
                + {window.formatter.format(marginTotal)} ganancia
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
