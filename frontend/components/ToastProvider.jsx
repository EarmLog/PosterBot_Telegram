"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

export function useToast() {
  return useContext(ToastContext);
}

const ESTILOS = {
  exito: { borde: "border-emerald-200", fondo: "bg-emerald-50", texto: "text-emerald-700", Icono: CheckCircle2 },
  error: { borde: "border-red-200", fondo: "bg-red-50", texto: "text-red-700", Icono: XCircle },
  info: { borde: "border-blue-200", fondo: "bg-blue-50", texto: "text-blue-700", Icono: Info },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const cerrar = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const mostrar = useCallback(
    (mensaje, tipo = "info") => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, mensaje, tipo }]);
      setTimeout(() => cerrar(id), 4500);
    },
    [cerrar]
  );

  return (
    <ToastContext.Provider value={{ mostrar }}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {toasts.map(({ id, mensaje, tipo }) => {
          const estilo = ESTILOS[tipo] || ESTILOS.info;
          const Icono = estilo.Icono;
          return (
            <div
              key={id}
              className={`flex items-start gap-3 rounded-xl border ${estilo.borde} ${estilo.fondo} p-3.5 shadow-lg animate-fade-in`}
            >
              <Icono className={`h-5 w-5 shrink-0 ${estilo.texto}`} />
              <p className={`flex-1 text-sm font-medium ${estilo.texto}`}>{mensaje}</p>
              <button onClick={() => cerrar(id)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
