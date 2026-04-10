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

use tauri_plugin_sql::{Migration, MigrationKind};

pub fn run() {
    let migrations = vec![
        Migration { version: 1, description: "create_clients_table", sql: "CREATE TABLE IF NOT EXISTS clients (id TEXT PRIMARY KEY, name TEXT NOT NULL, dni_cuit TEXT, phone TEXT, email TEXT, address TEXT, category TEXT DEFAULT 'persona', notes TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)", kind: MigrationKind::Up },
        Migration { version: 2, description: "create_budgets_table", sql: "CREATE TABLE IF NOT EXISTS budgets (id TEXT PRIMARY KEY, code TEXT NOT NULL, date TEXT NOT NULL, services TEXT NOT NULL, totalBase REAL NOT NULL, total_with_margin REAL NOT NULL, client_id TEXT, client_name TEXT, status TEXT NOT NULL, FOREIGN KEY (client_id) REFERENCES clients(id))", kind: MigrationKind::Up },
        Migration { version: 3, description: "create_store_config_table", sql: "CREATE TABLE IF NOT EXISTS store_config (id INTEGER PRIMARY KEY, company_name TEXT NOT NULL DEFAULT 'SigmaPos', contact_email TEXT, contact_phone TEXT, logo BLOB)", kind: MigrationKind::Up },
    ];
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:sigmapos.db", migrations)
                .build(),
        )
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
