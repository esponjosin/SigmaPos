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
 * @fileoverview Application entry point.
 * Initializes providers and renders the root component.
 * @module main
 */

import React from "react";
import ReactDOM from "react-dom/client";
import { BudgetProvider } from "./features/budgets/hooks/use-budgets";
import { InventoryProvider } from "./features/inventory/hooks/use-inventory";
import { ClientProvider } from "./features/clients/hooks/use-clients";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ClientProvider>
      <BudgetProvider>
        <InventoryProvider>
          <App />
        </InventoryProvider>
      </BudgetProvider>
    </ClientProvider>
  </React.StrictMode>
);
