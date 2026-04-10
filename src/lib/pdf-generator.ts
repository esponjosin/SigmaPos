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
 * @fileoverview PDF generation utilities for budget documents.
 * Creates professional PDF invoices with company branding.
 * @module lib/pdf-generator
 */

import jsPDF from "jspdf";
import type { PdfBudgetData, PdfStoreData } from "../types";

export type { PdfBudgetData, PdfStoreData };

/**
 * Color theme for PDF styling.
 */
const THEME = {
  black: "#0f0f14",
  surface: "#191923",
  violet: "#8a2be2",
  pink: "#ff007f",
  white: "#ffffff",
  gray: "#a0a0aa"
} as const;

/**
 * Generates a professional PDF budget document.
 * Creates a dark-themed PDF with company branding and detailed service breakdown.
 * 
 * @param budget - Budget data including services and client information
 * @param store - Store configuration with company details and logo
 * @returns Uint8Array containing the PDF binary data
 * 
 * @example
 * ```typescript
 * const pdfBytes = generateBudgetPdfBytes(budgetData, storeConfig);
 * // Display in embed or download
 * ```
 */
export function generateBudgetPdfBytes(
  budget: PdfBudgetData,
  store: PdfStoreData
): Uint8Array {
  const doc = new jsPDF();
  const pageWidth = 210;
  const pageHeight = 297;

  // Background
  doc.setFillColor(THEME.black);
  doc.rect(0, 0, 210, 297, 'F');

  // Watermark - diagonal company name
  doc.saveGraphicsState();
  doc.setGState(doc.GState({ opacity: 0.05 }));
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");

  const angle = Math.atan2(pageHeight, pageWidth) * (180 / Math.PI);
  const diagonalLength = Math.sqrt(Math.pow(pageWidth, 2) + Math.pow(pageHeight, 2));

  let testFontSize = 100;
  doc.setFontSize(testFontSize);
  const textWidth = doc.getTextWidth(store.company_name);
  const targetWidth = diagonalLength * 0.85;
  const finalFontSize = (targetWidth / textWidth) * testFontSize;
  doc.setFontSize(finalFontSize);

  doc.text(store.company_name, pageWidth / 1.1, pageHeight / 1.1, {
    align: "center",
    baseline: "middle",
    angle: angle
  });
  doc.restoreGraphicsState();

  // Left accent bar
  doc.setDrawColor(THEME.violet);
  doc.setLineWidth(1.5);
  doc.line(5, 0, 5, 297);

  // Logo placeholder or image
  if (store.logo && store.logo.length > 0) {
    try {
      const logoBase64 = store.logo;
      const logoData = typeof logoBase64 === 'string' ? logoBase64 : new Uint8Array(logoBase64);
      doc.addImage(logoData, 'PNG', 15, 15, 22, 22);
    } catch(e) {
      doc.setDrawColor(THEME.pink);
      doc.rect(15, 15, 20, 20);
    }
  } else {
    doc.setDrawColor(THEME.pink);
    doc.rect(15, 15, 20, 20);
  }

  // Company name header
  doc.setTextColor(THEME.white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.text(store.company_name, 42, 28);

  // Budget code badge
  doc.setFillColor(THEME.surface);
  doc.roundedRect(145, 15, 50, 12, 2, 2, 'F');
  doc.setTextColor(THEME.pink);
  doc.setFontSize(10);
  doc.text(budget.code || 'PRE-0001', 155, 23);

  // Client information section
  let currentY = 55;
  doc.setFillColor(THEME.surface);
  doc.roundedRect(15, currentY, 180, 35, 3, 3, 'F');

  doc.setFontSize(7);
  doc.setTextColor(THEME.gray);
  doc.text("CLIENTE", 25, currentY + 8);
  doc.text("DNI / CUIT", 85, currentY + 8);
  doc.text("TELÉFONO", 145, currentY + 8);
  doc.text("FECHA EMISIÓN", 25, currentY + 22);
  doc.text("VALIDEZ", 85, currentY + 22);

  doc.setFontSize(10);
  doc.setTextColor(THEME.white);
  doc.text(budget.client_name || '', 25, currentY + 14);
  doc.text(budget.client_dni || '', 85, currentY + 14);
  doc.text(budget.client_phone || '', 145, currentY + 14);
  doc.text(budget.date, 25, currentY + 28);
  doc.text('30 días', 85, currentY + 28);

  // Services section header
  currentY += 50;
  doc.setFontSize(12);
  doc.setTextColor(THEME.pink);
  doc.text("DETALLES DEL PRESUPUESTO", 15, currentY);

  currentY += 8;
  doc.setFillColor(THEME.violet);
  doc.rect(15, currentY, 180, 0.5, 'F');

  // Table headers
  currentY += 10;
  doc.setFontSize(9);
  doc.setTextColor(THEME.gray);
  doc.text("DESCRIPCIÓN", 20, currentY);
  doc.text("P. UNITARIO", 110, currentY);
  doc.text("CANT.", 150, currentY);
  doc.text("SUBTOTAL", 175, currentY);

  currentY += 12;

  // Service line items
  budget.services.forEach((service) => {
    currentY += 8;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(THEME.pink);
    doc.setFontSize(11);
    doc.text(service.type.toUpperCase(), 20, currentY);
    currentY += 10;

    service.parts.forEach((part) => {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(THEME.white);
      doc.setFontSize(10);
      doc.text(part.name, 20, currentY);

      doc.setFontSize(8);
      doc.setTextColor(THEME.gray);
      doc.text(part.description || "", 20, currentY + 4);

      doc.setFontSize(10);
      doc.setTextColor(THEME.white);

      const pUnit = new Intl.NumberFormat('es-AR').format(part.price);
      const subtotal = new Intl.NumberFormat('es-AR').format(part.price * part.quantity);

      doc.text(`$${pUnit}`, 110, currentY);
      doc.text(part.quantity.toString(), 153, currentY);
      doc.text(`$${subtotal}`, 175, currentY);

      currentY += 16;

      // Add new page if content exceeds page height
      if (currentY > 240) {
        doc.addPage();
        doc.setFillColor(THEME.black);
        doc.rect(0, 0, 210, 297, 'F');
        currentY = 20;
      }
    });
  });

  // Total section
  currentY = 245;
  doc.setFillColor(THEME.surface);
  doc.rect(110, currentY, 100, 35, 'F');

  doc.setFontSize(11);
  doc.setTextColor(THEME.gray);
  doc.text("TOTAL NETO", 120, currentY + 12);

  doc.setFontSize(22);
  doc.setTextColor(THEME.pink);
  doc.setFont("helvetica", "bold");
  const totalFormatted = new Intl.NumberFormat('es-AR').format(budget.total_with_margin);
  doc.text(`$${totalFormatted}`, 120, currentY + 25);

  // Footer
  const footerY = 285;
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(THEME.gray);

  doc.setDrawColor(THEME.violet);
  doc.setLineWidth(0.5);
  doc.line(15, footerY - 5, 60, footerY - 5);

  const contactInfo = `${store.contact_email}  |  ${store.contact_phone}`;
  doc.text(contactInfo, 15, footerY);

  doc.setFontSize(7);
  doc.setTextColor(THEME.gray);
  doc.text("Powered by ", 181, footerY);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(THEME.pink);
  doc.text("SigmaPos", 195, footerY);

  const arrayBuffer = doc.output('arraybuffer');
  return new Uint8Array(arrayBuffer);
}

/**
 * Converts byte array to Base64 string.
 * Used for embedding binary data in data URLs.
 * 
 * @param data - Array of bytes
 * @returns Base64 encoded string
 */
export function bytesToBase64(data: number[]): string {
  const chunks: string[] = [];
  const chunkSize = 8192;
  for (let i = 0; i < data.length; i += chunkSize) {
    const chunk = data.slice(i, i + chunkSize);
    const binary = String.fromCharCode(...chunk);
    chunks.push(btoa(binary));
  }
  return chunks.join('');
}

/**
 * Generates a sample budget for PDF preview.
 * Used in settings to demonstrate PDF appearance.
 * 
 * @returns Sample budget data structure
 */
export function getSampleBudget(): PdfBudgetData {
  return {
    code: "PRE-0001",
    date: new Date().toISOString().split("T")[0],
    services: [
      {
        type: "PC",
        parts: [
          {
            id: "1",
            name: "Motherboard ASUS ROG",
            description: "Z790-E Gaming WiFi",
            price: 450000,
            quantity: 1,
            margin: 15
          },
          {
            id: "2",
            name: "Procesador Intel Core i7",
            description: "13700K 13th Gen",
            price: 380000,
            quantity: 1,
            margin: 12
          },
          {
            id: "3",
            name: "Memoria RAM DDR5",
            description: "32GB (2x16GB) Corsair Vengeance",
            price: 120000,
            quantity: 1,
            margin: 10
          }
        ]
      },
      {
        type: "Celular",
        parts: [
          {
            id: "4",
            name: "Reparación de pantalla",
            description: "Samsung Galaxy S23",
            price: 85000,
            quantity: 1,
            margin: 20
          }
        ]
      }
    ],
    total_with_margin: 1161500,
    client_name: "Juan Pérez",
    client_email: "juan@email.com",
    client_phone: "+54 9 351 555-1234",
    client_dni: "20-12345678-9"
  };
}
