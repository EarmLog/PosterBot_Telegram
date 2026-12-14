"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Send,
  Users,
  CheckCircle2,
  XCircle,
  CalendarClock,
  Plus,
  Radio,
  ArrowRight,
} from "lucide-react";
import { api } from "@/lib/api";
import { formatearRelativo } from "@/lib/format";
import EstadoBadge from "@/components/EstadoBadge";

function Tarjeta({ titulo, valor, Icono, color }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
        <Icono className="h-6 w-6" />
      </span>
      <div>
        <p className="text-2xl font-extrabold leading-none text-slate-800">{valor ?? "—"}</p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{titulo}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [estado, setEstado] = useState(null);
  const [proximas, setProximas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([
      api("/api/stats"),
      api("/api/telegram/status").catch(() => ({})),
      api("/api/posts").catch(() => []),
    ])
      .then(([s, st, posts]) => {
        setStats(s);
        setEstado(st);
        setProximas((posts || []).filter((p) => p.estado === "activa").slice(0, 6));
      })
      .catch(() => {})
      .finally(() => setCargando(false));
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">Panel de control</h1>
          <p className="mt-1 text-sm text-slate-500">Resumen de tu automatización de Telegram.</p>
        </div>
        <Link href="/publicaciones" className="btn-primary">
          <Plus className="h-4 w-4" /> Nueva publicación
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tarjeta titulo="Publicaciones activas" valor={stats?.publicaciones_activas} Icono={Send} color="bg-blue-50 text-blue-600" />
        <Tarjeta titulo="Grupos activos" valor={stats?.grupos_activos} Icono={Users} color="bg-violet-50 text-violet-600" />
        <Tarjeta titulo="Envíos exitosos" valor={stats?.envios_exitosos} Icono={CheckCircle2} color="bg-emerald-50 text-emerald-600" />
        <Tarjeta titulo="Envíos fallidos" valor={stats?.envios_fallidos} Icono={XCircle} color="bg-red-50 text-red-600" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-800">
              <CalendarClock className="h-5 w-5 text-blue-600" /> Próximas publicaciones
            </h2>
            <Link href="/publicaciones" className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">
              Ver todas <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {cargando ? (
            <p className="text-sm text-slate-400">Cargando…</p>
          ) : proximas.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-slate-200 py-10 text-center">
              <p className="text-sm text-slate-500">No hay publicaciones programadas.</p>
              <Link href="/publicaciones" className="mt-2 inline-block text-sm font-semibold text-blue-600">
                Crear la primera
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {proximas.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{p.contenido || "(sin texto)"}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {p.destinos?.length || 0} destino(s) · cada {p.frecuencia_horas} h
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-xs font-semibold text-slate-600">{formatearRelativo(p.proxima_ejecucion)}</span>
                    <EstadoBadge estado={p.estado} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
            <Radio className="h-5 w-5 text-blue-600" /> Estado de Telegram
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <span className="text-sm font-medium text-slate-600">Conexión</span>
              <span className={`text-sm font-bold ${estado?.conectado ? "text-emerald-600" : "text-red-600"}`}>
                {estado?.conectado ? "Conectado" : "Desconectado"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <span className="text-sm font-medium text-slate-600">Sesión</span>
              <span className={`text-sm font-bold ${estado?.autorizado ? "text-emerald-600" : "text-amber-600"}`}>
                {estado?.autorizado ? "Autenticada" : "Pendiente"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <span className="text-sm font-medium text-slate-600">Cuenta</span>
              <span className="text-sm font-bold text-slate-700">
                {estado?.usuario ? `@${estado.usuario}` : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <span className="text-sm font-medium text-slate-600">Tareas programadas</span>
              <span className="text-sm font-bold text-slate-700">{stats?.tareas_programadas ?? 0}</span>
            </div>
            {!estado?.autorizado && (
              <Link href="/ajustes" className="btn-primary w-full">
                Configurar sesión
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
