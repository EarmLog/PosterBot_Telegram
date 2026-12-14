"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Send,
  Users,
  History,
  Settings,
  Menu,
  X,
  Radio,
} from "lucide-react";
import { api } from "@/lib/api";

const NAV = [
  { href: "/dashboard", label: "Panel", Icono: LayoutDashboard },
  { href: "/publicaciones", label: "Publicaciones", Icono: Send },
  { href: "/grupos", label: "Grupos", Icono: Users },
  { href: "/historial", label: "Historial", Icono: History },
  { href: "/ajustes", label: "Ajustes", Icono: Settings },
];

export default function Shell({ children }) {
  const pathname = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [estado, setEstado] = useState(null);

  useEffect(() => {
    let activo = true;
    api("/api/telegram/status")
      .then((d) => activo && setEstado(d))
      .catch(() => activo && setEstado({ conectado: false, autorizado: false }));
    return () => {
      activo = false;
    };
  }, [pathname]);

  const conectado = estado?.autorizado;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100">
      {abierto && (
        <div
          onClick={() => setAbierto(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between bg-slate-900 p-5 text-white shadow-2xl transition-transform duration-300 lg:static lg:translate-x-0 ${
          abierto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 font-black">G</span>
              <div>
                <h1 className="text-lg font-extrabold leading-none tracking-tight text-white">GlidePost</h1>
                <p className="mt-0.5 text-[11px] font-medium text-slate-400">Automatización Telegram</p>
              </div>
            </div>
            <button onClick={() => setAbierto(false)} className="p-1 text-slate-400 hover:text-white lg:hidden">
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-1.5">
            {NAV.map(({ href, label, Icono }) => {
              const activo = pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setAbierto(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                    activo
                      ? "bg-blue-600 font-semibold text-white shadow-lg shadow-blue-600/30"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icono className={`h-5 w-5 ${activo ? "text-white" : "text-slate-400"}`} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-slate-800 bg-slate-800/50 p-3">
            <div className="flex items-center gap-2">
              <span className={`relative flex h-2.5 w-2.5 ${conectado ? "" : "opacity-70"}`}>
                <span className={`absolute inline-flex h-full w-full ${conectado ? "animate-ping" : ""} rounded-full ${conectado ? "bg-emerald-400" : "bg-red-400"} opacity-75`} />
                <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${conectado ? "bg-emerald-400" : "bg-red-400"}`} />
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Radio className="h-3.5 w-3.5" />
                {conectado ? "Telegram conectado" : "Telegram desconectado"}
              </span>
            </div>
            <p className="mt-1 truncate text-[11px] text-slate-400">
              {estado?.usuario ? `@${estado.usuario}` : "Configura tu sesión en Ajustes"}
            </p>
          </div>
          <p className="text-center text-[11px] text-slate-500">GlidePost © 2026</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <button onClick={() => setAbierto(true)} className="rounded-xl p-2 text-slate-600 hover:bg-slate-100">
            <Menu className="h-6 w-6" />
          </button>
          <span className="text-lg font-extrabold text-blue-600">GlidePost</span>
          <div className="w-10" />
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
