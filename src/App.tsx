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
 * @fileoverview Main application component.
 * Handles routing between views and layout structure.
 * @module App
 */

import { useCallback, useState } from "react";
import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { DashboardHome } from "./features/dashboard/components/dashboard-home";
import { PresupuestosView } from "./features/budgets/components/presupuestos-view";
import { InventoryView } from "./features/inventory/components/inventory-view";
import { ClientsView } from "./features/clients/components/clients-view";
import { SettingsView } from "./features/settings/components/settings-view";
import "./App.css";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Minus, Square, X } from "lucide-react";

const CustomHeader = ({ title = 'SigmaPos' }) => {
  const appWindow = getCurrentWindow();

  const handleMinimize = useCallback(() => {
    appWindow.minimize().catch(console.error);
  }, []);

  const handleMaximize = useCallback(() => {
    appWindow.toggleMaximize().catch(console.error);
  }, []);

  const handleClose = useCallback(() => {
    appWindow.close().catch(console.error);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 h-10 z-50 flex items-center
                 bg-zinc-900/95 backdrop-blur-xl border-b border-zinc-800"
    >
      <div className="w-64 flex items-center px-6 shrink-0">
        <span className="text-sm font-bold bg-clip-text text-transparent bg-linear-to-r from-blue-400 to-cyan-300">
          {title}
        </span>
      </div>
      {/* Zona de drag — ocupa todo el espacio libre */}
      <div data-tauri-drag-region className="flex-1 h-full" />

      {/* Botones de ventana */}
      <div className="flex items-center h-full px-2 gap-1">
        <button
          onClick={handleMinimize}
          title="Minimizar"
          className="w-8 h-8 flex items-center justify-center rounded-lg
                     text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50
                     transition-all duration-200"
        >
          <Minus size={14} />
        </button>
        <button
          onClick={handleMaximize}
          title="Maximizar"
          className="w-8 h-8 flex items-center justify-center rounded-lg
                     text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50
                     transition-all duration-200"
        >
          <Square size={13} />
        </button>
        <button
          onClick={handleClose}
          title="Cerrar"
          className="w-8 h-8 flex items-center justify-center rounded-lg
                     text-zinc-400 hover:text-red-400 hover:bg-red-500/10
                     transition-all duration-200"
        >
          <X size={14} />
        </button>
      </div>
    </header>
  );
};

type View = "dashboard" | "presupuestos" | "inventario" | "clientes" | "settings";

type HistoryFilter = {
  clientId?: string;
  clientName?: string;
  status?: string;
  budgetId?: string;
};

function AppContent() {
  const [currentView, setCurrentView] = useState<View>("dashboard");
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter | null>(null);
  const [openInHistory, setOpenInHistory] = useState(false);
  const [presupuestosKey, setPresupuestosKey] = useState(0);

  const getViewTitle = () => {
    switch (currentView) {
      case "dashboard":
        return "Dashboard";
      case "presupuestos":
        return "Presupuestos";
      case "inventario":
        return "Inventario";
      case "clientes":
        return "Clientes";
      case "settings":
        return "Configuración";
      default:
        return "";
    }
  };

  const getViewSubtitle = () => {
    switch (currentView) {
      case "dashboard":
        return "Resumen del sistema";
      case "presupuestos":
        return "Crear y gestionar presupuestos de reparación";
      case "inventario":
        return "Control de stock y repuestos";
      case "clientes":
        return "Gestionar clientes y su historial";
      case "settings":
        return "Configuración de la empresa";
      default:
        return "";
    }
  };

  const handleNavigateToHistory = (clientId?: string, clientName?: string, budgetId?: string) => {
    const filter = budgetId 
      ? { budgetId }
      : clientId ? { clientId, clientName } : null;
    setHistoryFilter(filter);
    setOpenInHistory(true);
    setCurrentView("presupuestos");
    setPresupuestosKey(prev => prev + 1);
  };

  const handleClearFilter = () => {
    setHistoryFilter(null);
    setOpenInHistory(false);
  };

  const handleViewChange = (view: View) => {
    if (view !== "presupuestos") {
      setHistoryFilter(null);
      setOpenInHistory(false);
    }
    setCurrentView(view);
  };

  const renderView = () => {
    switch (currentView) {
      case "dashboard":
        return <DashboardHome onNavigate={handleViewChange} />;
      case "presupuestos":
        return (
          <PresupuestosView 
            key={presupuestosKey}
            historyFilter={historyFilter} 
            onClearFilter={handleClearFilter} 
            openInHistory={openInHistory} 
          />
        );
      case "inventario":
        return <InventoryView />;
      case "clientes":
        return <ClientsView onNavigateToHistory={handleNavigateToHistory} />;
      case "settings":
        return <SettingsView />;
      default:
        return null;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-zinc-950">
      <CustomHeader />
      <div className="flex flex-1 overflow-hidden pt-10">
        <Sidebar current={currentView} onNavigate={handleViewChange} />
        <main className="ml-64 flex-1 overflow-auto">
          <Header title={getViewTitle()} subtitle={getViewSubtitle()} />
          <div className="container mx-auto px-6 py-6">{renderView()}</div>
        </main>
      </div>
    </div>
  );
}

declare global {
  interface Window {
    formatter: Intl.NumberFormat
  }
}

function App() {
  window.formatter = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    useGrouping: true
  });

  return <AppContent />;
}

export default App;
