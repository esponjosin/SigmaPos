# SigmaPOS

<div align="center">

![Version](https://img.shields.io/badge/version-0.1.0-purple?style=for-the-badge)
![React](https://img.shields.io/badge/React-19.1-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript)
![Tauri](https://img.shields.io/badge/Tauri-2.0-FFC131?style=for-the-badge&logo=tauri)
![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)

**Professional Point of Sale System for Electronics Repair Shops**

A modern, cross-platform desktop application for managing budgets, inventory, and customers in electronics repair businesses.

[Features](#features) • [Tech Stack](#tech-stack) • [Project Structure](#project-structure) • [Getting Started](#getting-started) • [API Reference](#api-reference)

</div>

---

## Features

### Budget Management
- Create detailed budgets with multiple service types (PC, Mobile, Printer)
- Custom PC builder with inventory integration
- Automatic profit margin calculations
- PDF generation with professional styling
- Budget status workflow (Pending → Active → Completed)

### Inventory Control
- Track parts and components with categories
- Stock level management
- Cost price tracking
- Integration with budget creation
- Low stock indicators

### Client Management
- Customer database with categories (Individual, Business, Temporary)
- Contact information storage
- Work history per client
- WhatsApp integration for notifications
- Global statistics dashboard

### Professional PDF Output
- Dark-themed branded invoices
- Company logo support
- Detailed service breakdown
- Automatic pricing with margins
- 30-day validity period

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19 + TypeScript |
| **Styling** | Tailwind CSS 4 |
| **Desktop** | Tauri 2.0 |
| **Database** | SQLite (via tauri-plugin-sql) |
| **PDF** | jsPDF |
| **Icons** | Lucide React |
| **Build** | Vite 7 |

---

## Project Structure

```
SigmaPos/
├── src/
│   ├── types/                    # TypeScript type definitions
│   │   └── index.ts             # Central type exports
│   │
│   ├── lib/                     # Core library modules
│   │   ├── database.ts         # Client & budget CRUD operations
│   │   ├── pdf-generator.ts     # PDF document generation
│   │   └── inventory-database.ts # Inventory management
│   │
│   ├── components/
│   │   ├── ui/                  # Reusable UI atoms
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── modal.tsx
│   │   │   ├── input.tsx
│   │   │   └── icons.tsx
│   │   └── layout/
│   │       ├── Header.tsx
│   │       └── Sidebar.tsx
│   │
│   ├── features/                # Feature modules
│   │   ├── budgets/
│   │   │   ├── hooks/
│   │   │   │   └── use-budgets.tsx    # Budget state management
│   │   │   └── components/
│   │   │       ├── presupuestos-view.tsx
│   │   │       └── pc-builder.tsx
│   │   │
│   │   ├── clients/
│   │   │   ├── hooks/
│   │   │   │   └── use-clients.tsx    # Client state management
│   │   │   └── components/
│   │   │       ├── clients-view.tsx
│   │   │       └── client-selector.tsx
│   │   │
│   │   ├── inventory/
│   │   │   ├── hooks/
│   │   │   │   └── use-inventory.tsx  # Inventory state management
│   │   │   └── components/
│   │   │       └── inventory-view.tsx
│   │   │
│   │   ├── settings/
│   │   │   └── components/
│   │   │       └── settings-view.tsx
│   │   │
│   │   └── dashboard/
│   │       └── components/
│   │           └── dashboard-home.tsx
│   │
│   ├── App.tsx                  # Main application component
│   ├── main.tsx                 # Entry point with providers
│   └── App.css
│
├── src-tauri/                   # Tauri/Rust backend
│   ├── src/
│   └── Cargo.toml
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Rust 1.70+ (for Tauri)
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd SigmaPos

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

### Tauri Development

```bash
# Run with Tauri (desktop mode)
npm run tauri dev

# Build Tauri application
npm run tauri build
```

---

## API Reference

### Database Operations (`src/lib/database.ts`)

#### Client Functions

| Function | Description |
|----------|-------------|
| `getClients()` | Retrieve all clients sorted by name |
| `getClient(id)` | Get single client by ID |
| `searchClients(query)` | Search by name, DNI, or phone |
| `createClient(data)` | Create new client |
| `updateClient(client)` | Update existing client |
| `deleteClient(id)` | Delete client |
| `getClientStats(clientId)` | Get statistics for a client |
| `getGlobalStats()` | Get system-wide statistics |

#### Budget Functions

| Function | Description |
|----------|-------------|
| `getBudgets()` | Get all budgets |
| `getBudgetsByClient(id)` | Get budgets for specific client |
| `saveBudget(data)` | Create new budget |
| `updateBudget(budget)` | Update existing budget |
| `updateBudgetStatus(id, status)` | Change budget status |
| `deleteBudget(id)` | Delete budget |
| `calculateTotals(services)` | Calculate pricing |

#### Store Configuration

| Function | Description |
|----------|-------------|
| `getStoreConfig()` | Get store settings |
| `updateStoreConfig(config)` | Update store settings |

### PDF Generation (`src/lib/pdf-generator.ts`)

```typescript
// Generate PDF bytes
const pdfBytes = generateBudgetPdfBytes(budgetData, storeData);

// Convert to displayable format
const blob = new Blob([pdfBytes], { type: 'application/pdf' });
const url = URL.createObjectURL(blob);
```

### Context Hooks

#### useBudget
```typescript
const {
  current,           // Currently edited services
  currentClient,     // Associated client
  history,          // Saved budgets
  addService,       // Add service type
  addPart,          // Add part to service
  getTotal,         // Calculate base total
  getTotalWithMargin, // Calculate with margins
  saveToHistory,     // Persist budget
  generatePdf,      // Create PDF
  updateBudgetStatus // Change status
} = useBudget();
```

#### useClient
```typescript
const {
  clients,
  selectedClient,
  searchResults,
  globalStats,
  loadClients,
  addClient,
  editClient,
  removeClient,
  getStats,
  openWhatsApp,
  openWhatsAppWithBudget
} = useClient();
```

#### useInventory
```typescript
const {
  items,
  addItem,
  updateQuantity,
  setQuantity,
  removeItem,
  updateItem,
  totalValue,
  totalItems
} = useInventory();
```

---

## Data Models

### Client
```typescript
interface Client {
  id: string;
  name: string;
  dni_cuit: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  category: "persona" | "empresa" | "temporal";
  notes: string | null;
  created_at: string;
}
```

### Budget
```typescript
interface Budget {
  id: string;
  code: string;           // e.g., "PRE-0001"
  date: string;
  services: ServiceBudget[];
  totalBase: number;
  total_with_margin: number;
  client_id: string | null;
  client_name: string | null;
  status: "pending" | "active" | "completed" | "cancelled" | "paused";
}
```

### ServiceBudget
```typescript
interface ServiceBudget {
  type: string;           // "PC" | "Celular" | "Impresora"
  parts: Part[];
  isPcBuild?: boolean;
}
```

### Part
```typescript
interface Part {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  margin: number;          // Profit margin percentage
}
```

---

## Component Architecture

The application follows a **feature-based modular architecture**:

```
┌─────────────────────────────────────────────────────────┐
│                        App.tsx                          │
│  ┌─────────────┐  ┌─────────────────────────────────┐  │
│  │   Sidebar  │  │          Header                  │  │
│  └─────────────┘  └─────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────┐│
│  │                                                     ││
│  │              Feature Views                           ││
│  │                                                     ││
│  │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐   ││
│  │  │Dashboard │ │ Budgets  │ │    Clients       │   ││
│  │  └──────────┘ └──────────┘ └──────────────────┘   ││
│  │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐   ││
│  │  │Inventory │ │ Settings │ │                  │   ││
│  │  └──────────┘ └──────────┘ └──────────────────┘   ││
│  │                                                     ││
│  └─────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────┘
```

Each feature module contains:
- `hooks/` - State management with React Context
- `components/` - UI components specific to the feature

---

## Budget Status Workflow

```
┌──────────┐    ┌─────────┐    ┌───────────┐
│ Pending  │───▶│ Active  │───▶│ Completed │
└──────────┘    └─────────┘    └───────────┘
     │              │
     │              ▼
     │        ┌────────┐
     └───────▶│Cancelled│
               └────────┘
                    │
                    ▼
              ┌────────┐
              │ Paused │
              └────────┘
```

Temporary clients (`category: "temporal"`) are automatically deleted when all their associated budgets reach "completed" or "cancelled" status.

---

## PDF Output Preview

The generated PDFs feature:
- Dark theme with violet/pink accents
- Diagonal watermark with company name
- Client information section
- Itemized service breakdown
- Unit prices, quantities, and subtotals
- Total with applied margins
- Footer with contact information

---

## License

This project is licensed under **GNU AGPL v3**. See the [LICENSE](./LICENSE) file for full details.

### Resumen de Permisos

| ✅ Puedes | ❌ No puedes |
|-----------|--------------|
| Usar y modificar el código | Eliminar el aviso de copyright |
| Distribuir con atribución | Usar sin licencia válida |
| Crear derivados | Usar comercialmente sin acuerdo |

### Atribución Requerida

Cuando uses este software, debes mantener visible:
- "SigmaPos" como nombre del producto
- "Esponjosin" como desarrollador original
- Referencia a la licencia GNU AGPL

---

<div align="center">

**© 2026 Esponjosin. Todos los derechos reservados.**

</div>
