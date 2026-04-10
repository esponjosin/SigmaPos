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
 * @fileoverview Dashboard overview component.
 * Displays system statistics and quick actions.
 * @module features/dashboard/components
 */

import { useEffect } from "react";
import { BudgetStatus, useBudget } from "../../budgets/hooks/use-budgets";
import { useInventory } from "../../inventory/hooks/use-inventory";

type DashboardHomeProps = {
  onNavigate?: (page: "presupuestos" | "inventario" | "clientes") => void;
};

const STATUS_LABELS: Record<BudgetStatus, string> = {
  pending: "En espera",
  active: "Activo",
  completed: "Terminado",
  cancelled: "Cancelado",
  paused: "Pausado",
};

export const DashboardHome = ({ onNavigate }: DashboardHomeProps) => {
  const { history, loadHistory } = useBudget();
  const { totalValue, totalItems } = useInventory();

  useEffect(() => {
    loadHistory().catch(console.error);
  }, [loadHistory]);

  const byStatus = history.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const stats = [
    {
      label: "Presupuestos Activos",
      value: (byStatus.pending || 0) + (byStatus.active || 0),
      change: "+12%",
      trend: "up",
      color: "from-blue-500 to-blue-400",
      bg: "bg-blue-500/10 border-blue-500/30",
      icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
      label: "Trabajos Terminados",
      value: byStatus.completed || 0,
      change: "+8%",
      trend: "up",
      color: "from-emerald-500 to-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/30",
      icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
      label: "Items en Inventario",
      value: totalItems(),
      change: "",
      trend: "neutral",
      color: "from-amber-500 to-amber-400",
      bg: "bg-amber-500/10 border-amber-500/30",
      icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
    },
    {
      label: "Valor del Inventario",
      value: `${window.formatter.format(totalValue())}`,
      change: "",
      trend: "neutral",
      color: "from-cyan-500 to-cyan-400",
      bg: "bg-cyan-500/10 border-cyan-500/30",
      icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    },
  ];

  const recentBudgets = history.slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className={`backdrop-blur-xl bg-zinc-900/60 border ${stat.bg} rounded-2xl p-5 shadow-lg hover:scale-[1.02] transition-all duration-300 animate-fade-in`}
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            <div className="flex justify-between items-start mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400">
                <path d={stat.icon} />
              </svg>
              {stat.trend === "up" && (
                <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full">
                  {stat.change}
                </span>
              )}
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
            <div className="text-sm text-zinc-400">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2 backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-linear-to-b from-blue-500 to-cyan-400 rounded-full"></span>
            Acciones Rápidas
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <button
              onClick={() => onNavigate?.("presupuestos")}
              className="p-6 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700 hover:border-blue-500/50 rounded-xl transition-all duration-300 hover:scale-[1.02] group text-left"
            >
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">📋</div>
              <div className="font-medium text-zinc-100">Nuevo Presupuesto</div>
              <div className="text-xs text-zinc-500 mt-1">Crear para cliente</div>
            </button>
            <button
              onClick={() => onNavigate?.("inventario")}
              className="p-6 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700 hover:border-emerald-500/50 rounded-xl transition-all duration-300 hover:scale-[1.02] group text-left"
            >
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">📦</div>
              <div className="font-medium text-zinc-100">Gestionar Inventario</div>
              <div className="text-xs text-zinc-500 mt-1">Ver stock</div>
            </button>
            <button
              onClick={() => onNavigate?.("clientes")}
              className="p-6 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700 hover:border-purple-500/50 rounded-xl transition-all duration-300 hover:scale-[1.02] group text-left"
            >
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">👥</div>
              <div className="font-medium text-zinc-100">Clientes</div>
              <div className="text-xs text-zinc-500 mt-1">Historial</div>
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-linear-to-b from-emerald-500 to-cyan-400 rounded-full"></span>
            Actividad Reciente
          </h3>
          {recentBudgets.length === 0 ? (
            <div className="text-center py-8 text-zinc-500">
              <div className="text-4xl mb-2 opacity-50">📭</div>
              <p className="text-sm">No hay actividad aún</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {recentBudgets.map((budget) => (
                <li key={budget.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 border border-zinc-800/50 hover:border-zinc-700 transition-colors">
                  <div>
                    <div className="font-medium text-zinc-200">{budget.client_name || "Sin cliente"}</div>
                    <div className="text-xs text-zinc-500">
                      {new Date(budget.date).toLocaleDateString()} • {budget.services.length} servicio(s)
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-emerald-400">{window.formatter.format(budget.total_with_margin)}</div>
                    <div className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400 capitalize">
                      {STATUS_LABELS[budget.status]}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
