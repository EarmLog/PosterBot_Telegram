"use client";

import { useCallback, useEffect, useState } from "react";
import { Users, Plus, Trash2, Power, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import { formatearFecha } from "@/lib/format";
import { useToast } from "@/components/ToastProvider";
import Modal from "@/components/Modal";

export default function GruposPage() {
  const { mostrar } = useToast();
  const [grupos, setGrupos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ titulo: "", destino: "", tipo: "grupo" });
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setGrupos(await api("/api/groups"));
    } catch (e) {
      mostrar(e.message, "error");
    } finally {
      setCargando(false);
    }
  }, [mostrar]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const abrirModal = () => {
    setForm({ titulo: "", destino: "", tipo: "grupo" });
    setModal(true);
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.destino.trim()) return mostrar("El destino es obligatorio", "error");
    setGuardando(true);
    try {
      await api("/api/groups", { method: "POST", body: form });
      mostrar("Grupo agregado", "exito");
      setModal(false);
      cargar();
    } catch (err) {
      mostrar(err.message, "error");
    } finally {
      setGuardando(false);
    }
  };

  const alternar = async (grupo) => {
    try {
      await api(`/api/groups/${grupo.id}`, { method: "PUT", body: { activo: !grupo.activo } });
      cargar();
    } catch (e) {
      mostrar(e.message, "error");
    }
  };

  const eliminar = async (grupo) => {
    if (!window.confirm(`¿Eliminar "${grupo.titulo}"?`)) return;
    try {
      await api(`/api/groups/${grupo.id}`, { method: "DELETE" });
      mostrar("Grupo eliminado", "info");
      cargar();
    } catch (e) {
      mostrar(e.message, "error");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">Grupos y canales</h1>
          <p className="mt-1 text-sm text-slate-500">Destinos disponibles para tus publicaciones.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={cargar} className="btn-ghost" title="Actualizar">
            <RefreshCw className="h-4 w-4" />
          </button>
          <button onClick={abrirModal} className="btn-primary">
            <Plus className="h-4 w-4" /> Agregar grupo
          </button>
        </div>
      </div>

      {cargando ? (
        <p className="text-sm text-slate-400">Cargando…</p>
      ) : grupos.length === 0 ? (
        <div className="card border-2 border-dashed p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-600">No hay grupos registrados.</p>
          <p className="mt-1 text-xs text-slate-400">Usa @usuario, un enlace de invitación o el ID del chat.</p>
          <button onClick={abrirModal} className="btn-primary mx-auto mt-4">
            <Plus className="h-4 w-4" /> Agregar el primero
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Título</th>
                <th className="px-5 py-3">Destino</th>
                <th className="px-5 py-3">Tipo</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Creado</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {grupos.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-semibold text-slate-800">{g.titulo}</td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-600">{g.destino}</td>
                  <td className="px-5 py-3 capitalize text-slate-600">{g.tipo}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${g.activo ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-100 text-slate-500"}`}>
                      {g.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500">{formatearFecha(g.creado_en)}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => alternar(g)} className="btn-ghost px-3 py-2" title="Activar/Desactivar">
                        <Power className={`h-4 w-4 ${g.activo ? "text-emerald-600" : "text-slate-400"}`} />
                      </button>
                      <button onClick={() => eliminar(g)} className="btn-ghost px-3 py-2" title="Eliminar">
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        abierto={modal}
        onCerrar={() => setModal(false)}
        titulo="Agregar grupo"
        descripcion="Registra un destino de Telegram para publicar."
        ancho="max-w-lg"
      >
        <form onSubmit={guardar} className="space-y-4">
          <div>
            <label className="label">Título</label>
            <input
              className="input"
              placeholder="Ej. Mi canal de ofertas"
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Destino *</label>
            <input
              className="input font-mono"
              placeholder="@mi_canal / https://t.me/... / -1001234567890"
              value={form.destino}
              onChange={(e) => setForm({ ...form, destino: e.target.value })}
              required
            />
            <p className="mt-1 text-xs text-slate-400">
              Debes ser miembro del grupo/canal con la cuenta configurada.
            </p>
          </div>
          <div>
            <label className="label">Tipo</label>
            <select className="input" value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
              <option value="grupo">Grupo</option>
              <option value="canal">Canal</option>
              <option value="chat">Chat</option>
            </select>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={guardando} className="btn-primary flex-1">
              {guardando ? "Guardando…" : "Agregar"}
            </button>
            <button type="button" onClick={() => setModal(false)} className="btn-ghost flex-1">
              Cancelar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
