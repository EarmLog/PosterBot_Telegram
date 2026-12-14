"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({ abierto, onCerrar, titulo, descripcion, children, ancho = "max-w-2xl" }) {
  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (e) => e.key === "Escape" && onCerrar();
    document.addEventListener("keydown", alPresionar);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", alPresionar);
      document.body.style.overflow = "";
    };
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-md"
        onClick={onCerrar}
        aria-hidden
      />
      <div className={`relative z-10 w-[95%] ${ancho} max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl animate-fade-in`}>
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            <h3 className="text-lg font-extrabold text-slate-800">{titulo}</h3>
            {descripcion && <p className="mt-0.5 text-sm text-slate-500">{descripcion}</p>}
          </div>
          <button
            onClick={onCerrar}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
