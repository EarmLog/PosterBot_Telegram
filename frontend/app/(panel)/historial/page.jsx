"use client";

import { useCallback, useEffect, useState } from "react";
import { History, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import { formatearFecha } from "@/lib/format";
import { useToast } from "@/components/ToastProvider";
import EstadoBadge from "@/components/EstadoBadge";

export default function HistorialPage() {
  const { mostrar } = useToast();
  const [logs, setLogs] = useState([]);
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    try {
      setLogs(await api("/api/logs?limit=200"));
    } catch (e) {
      mostrar(e.message, "error");
    } finally {
      setCargando(false);
    }
  }, [mostrar]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">Historial de envíos</h1>
          <p className="mt-1 text-sm text-slate-500">Registro de entregas por destino.</p>
        </div>
        <button onClick={cargar} className="btn-ghost">
          <RefreshCw className="h-4 w-4" /> Actualizar
        </button>
      </div>

      {cargando ? (
        <p className="text-sm text-slate-400">Cargando…</p>
      ) : logs.length === 0 ? (
        <div className="card border-2 border-dashed p-12 text-center">
          <History className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-600">Todavía no hay envíos registrados.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Fecha</th>
                <th className="px-5 py-3">Publicación</th>
                <th className="px-5 py-3">Destino</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 text-xs text-slate-500">{formatearFecha(log.creado_en)}</td>
                  <td className="px-5 py-3 font-semibold text-slate-700">#{log.publicacion_id}</td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-600">{log.destino}</td>
                  <td className="px-5 py-3">
                    <EstadoBadge estado={log.estado} />
                  </td>
                  <td className="max-w-xs truncate px-5 py-3 text-xs text-slate-500" title={log.detalle}>
                    {log.detalle || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
