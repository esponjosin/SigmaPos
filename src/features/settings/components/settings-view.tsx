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
 * @fileoverview Settings and configuration view.
 * Manages store branding, contact info, and PDF preview.
 * @module features/settings/components
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { getStoreConfig, updateStoreConfig, StoreConfig } from "../../../lib/database";
import { 
  generateBudgetPdfBytes, 
  getSampleBudget, 
  PdfStoreData
} from "../../../lib/pdf-generator";

export const SettingsView = () => {
  const [config, setConfig] = useState<StoreConfig>({
    company_name: "SigmaPos",
    contact_email: null,
    contact_phone: null,
    logo: null,
    logoPreviewUrl: null
  });
  const [formData, setFormData] = useState({
    company_name: "",
    contact_email: "",
    contact_phone: "",
  });
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<Uint8Array | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    const stored = await getStoreConfig();
    setConfig(stored);
    setFormData({
      company_name: stored.company_name,
      contact_email: stored.contact_email || "",
      contact_phone: stored.contact_phone || "",
    });
    setLogoPreview(stored.logoPreviewUrl || null);
  };

  const generatePreview = useCallback(() => {
    setPdfLoading(true);
    try {
      const sampleBudget = getSampleBudget();
      const storeData: PdfStoreData = {
        company_name: formData.company_name || "SigmaPos",
        contact_email: formData.contact_email || "",
        contact_phone: formData.contact_phone || "",
        logo: config.logo
      };

      const pdfBytes = generateBudgetPdfBytes(sampleBudget, storeData);
      setPdfUrl(pdfBytes);
    } catch (error) {
      console.error("Error generating preview:", error);
    } finally {
      setPdfLoading(false);
    }
  }, [formData, config.logo]);

  useEffect(() => {
    if (formData.company_name || config.logo) {
      const timeoutId = setTimeout(() => {
        generatePreview();
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [formData.company_name, formData.contact_email, formData.contact_phone, config.logo, generatePreview]);

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      
      img.onload = () => {
        URL.revokeObjectURL(img.src);
        
        const maxSize = 150;
        let width = img.width;
        let height = img.height;
        
        if (width > height) {
          if (width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }
        }
        
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, width, height);
        
        const compressedBase64 = canvas.toDataURL('image/png', 0.85);
        const base64Data = compressedBase64.split(',')[1];
        
        const binaryString = atob(base64Data);
        const logoArray = Array.from(binaryString).map(c => c.charCodeAt(0));
        
        setConfig((prev) => ({ ...prev, logo: logoArray }));
        setLogoPreview(compressedBase64);
      };
    }
  };

  const handleRemoveLogo = () => {
    setConfig((prev) => ({ ...prev, logo: null }));
    setLogoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateStoreConfig({
        company_name: formData.company_name,
        contact_email: formData.contact_email || null,
        contact_phone: formData.contact_phone || null,
        logo: config.logo,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Error saving config:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-zinc-800 bg-zinc-900/80">
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-purple-400">
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Configuración de la Empresa
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Estos datos aparecen en los presupuestos PDF generados
            </p>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Nombre de la Empresa
              </label>
              <input
                type="text"
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                placeholder="Nombre de tu empresa"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
              />
              <p className="text-xs text-zinc-500 mt-1">
                Aparece como título principal en el PDF
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Correo Electrónico
              </label>
              <input
                type="email"
                value={formData.contact_email}
                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                placeholder="contacto@tuempresa.com"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Teléfono de Contacto
              </label>
              <input
                type="tel"
                value={formData.contact_phone}
                onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                placeholder="+54 9 351 000-0000"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Logo para PDF
              </label>
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoChange}
                    className="hidden"
                    id="logo-upload"
                  />
                  <label
                    htmlFor="logo-upload"
                    className="flex items-center justify-center w-full h-32 border-2 border-dashed border-zinc-700 rounded-xl cursor-pointer hover:border-purple-500/50 hover:bg-zinc-800/50 transition-all"
                  >
                    {logoPreview ? (
                      <img src={logoPreview} alt="Logo" className="h-28 object-contain" />
                    ) : (
                      <div className="text-center text-zinc-500">
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-2">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                          <circle cx="8.5" cy="8.5" r="1.5"></circle>
                          <polyline points="21 15 16 10 5 21"></polyline>
                        </svg>
                        <span className="text-sm">Click para subir logo</span>
                      </div>
                    )}
                  </label>
                </div>
                {logoPreview && (
                  <button
                    onClick={handleRemoveLogo}
                    className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all text-sm"
                  >
                    Eliminar
                  </button>
                )}
              </div>
              <p className="text-xs text-zinc-500 mt-1">
                PNG, JPG o WebP. Se muestra en la marca de agua del PDF.
              </p>
            </div>

            <div className="pt-4 border-t border-zinc-800">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleSave}
                  disabled={isSaving || !formData.company_name.trim()}
                  className="px-6 py-3 bg-linear-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white font-semibold rounded-xl shadow-lg hover:shadow-purple-500/30 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Guardando...
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                        <polyline points="17 21 17 13 7 13 7 21"></polyline>
                        <polyline points="7 3 7 8 15 8"></polyline>
                      </svg>
                      Guardar Cambios
                    </>
                  )}
                </button>
                
                {saved && (
                  <span className="text-emerald-400 flex items-center gap-2 animate-fade-in">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                      <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                    ¡Guardado!
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="backdrop-blur-xl bg-zinc-900/60 border border-zinc-800 rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-zinc-800 bg-zinc-900/80">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-purple-400">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              Vista Previa del PDF
            </h3>
            <p className="text-sm text-zinc-400 mt-1">
              Así se verá tu presupuesto con los datos configurados
            </p>
          </div>
          <div className="p-4 h-[600px] bg-zinc-950/50">
            {pdfLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="flex flex-col items-center gap-3">
                  <svg className="animate-spin h-8 w-8 text-purple-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="text-zinc-400 text-sm">Generando previsualización...</span>
                </div>
              </div>
            ) : pdfUrl ? (
              <embed
                src={URL.createObjectURL(new Blob([pdfUrl], { type: 'application/pdf' }))}
                className="w-full h-full rounded-lg border border-zinc-700"
                title="Vista previa del PDF"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-zinc-500">
                <span>Configura los datos para ver la previsualización</span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 text-center text-zinc-500 text-xs">
          <p className="mb-1">© 2026 Esponjosin. Todos los derechos reservados.</p>
          <p>
            Basado en <span className="text-purple-400 font-medium">SigmaPos</span> - 
            Licenciado bajo{" "}
            <a 
              href="https://www.gnu.org/licenses/agpl-3.0.html" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 underline"
            >
              GNU AGPL v3
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};
