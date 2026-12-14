"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Send,
  Trash2,
  Ban,
  ImagePlus,
  Clock,
  RefreshCw,
  Users,
  X,
} from "lucide-react";
import { api, urlArchivo } from "@/lib/api";
import { formatearFecha, formatearRelativo } from "@/lib/format";
import { useToast } from "@/components/ToastProvider";
import Modal from "@/components/Modal";
import EstadoBadge from "@/components/EstadoBadge";

const FORM_INICIAL = {
  contenido: "",
  grupoIds: [],
  frecuencia: "",
  enviarAhora: false,
};

export default function PublicacionesPage() {
  const { mostrar } = useToast();
  const [posts, setPosts] = useState([]);
  const [grupos, setGrupos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(FORM_INICIAL);
  const [imagen, setImagen] = useState(null);
  const [preview, setPreview] = useState("");
  const [enviando, setEnviando] = useState(false);
  const archivoRef = useRef(null);

  const cargar = useCallback(async () => {
    try {
      const [p, g] = await Promise.all([api("/api/posts"), api("/api/groups")]);
      setPosts(p);
      setGrupos(g);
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
    setForm(FORM_INICIAL);
    setImagen(null);
    setPreview("");
    setModal(true);
  };

  const seleccionarImagen = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImagen(file);
    setPreview(URL.createObjectURL(file));
  };

  const limpiarImagen = () => {
    setImagen(null);
    setPreview("");
    if (archivoRef.current) archivoRef.current.value = "";
  };

  const alternarGrupo = (id) => {
    setForm((prev) => ({
      ...prev,
      grupoIds: prev.grupoIds.includes(id)
        ? prev.grupoIds.filter((g) => g !== id)
        : [...prev.grupoIds, id],
    }));
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.contenido.trim()) return mostrar("Escribe el contenido", "error");
    if (form.grupoIds.length === 0) return mostrar("Selecciona al menos un grupo", "error");
    if (!form.enviarAhora && !(Number(form.frecuencia) > 0)) {
      return mostrar("Indica un intervalo o marca 'enviar ahora'", "error");
    }

    setEnviando(true);
    try {
      const data = new FormData();
      data.append("contenido", form.contenido);
      data.append("grupo_ids", form.grupoIds.join(","));
      data.append("frecuencia_horas", form.frecuencia || "0");
      data.append("enviar_ahora", form.enviarAhora ? "true" : "false");
      if (imagen) data.append("imagen", imagen);

      await api("/api/posts", { method: "POST", body: data });
      mostrar("Publicación creada correctamente", "exito");
      setModal(false);
      cargar();
    } catch (err) {
      mostrar(err.message, "error");
    } finally {
      setEnviando(false);
    }
  };

  const accion = async (id, tipo) => {
    try {
      if (tipo === "cancelar") {
        await api(`/api/posts/${id}/cancel`, { method: "POST" });
        mostrar("Publicación cancelada", "info");
      } else if (tipo === "enviar") {
        await api(`/api/posts/${id}/send-now`, { method: "POST" });
        mostrar("Envío iniciado", "exito");
      } else if (tipo === "eliminar") {
        if (!window.confirm("¿Eliminar esta publicación?")) return;
        await api(`/api/posts/${id}`, { method: "DELETE" });
        mostrar("Publicación eliminada", "info");
      }
      cargar();
    } catch (e) {
      mostrar(e.message, "error");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">Publicaciones</h1>
          <p className="mt-1 text-sm text-slate-500">Programa y controla tus anuncios en Telegram.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={cargar} className="btn-ghost" title="Actualizar">
            <RefreshCw className="h-4 w-4" />
          </button>
          <button onClick={abrirModal} className="btn-primary">
            <Plus className="h-4 w-4" /> Nueva publicación
          </button>
        </div>
      </div>

      {cargando ? (
        <p className="text-sm text-slate-400">Cargando…</p>
      ) : posts.length === 0 ? (
        <div className="card border-2 border-dashed p-12 text-center">
          <Send className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-600">Aún no tienes publicaciones.</p>
          <button onClick={abrirModal} className="btn-primary mx-auto mt-4">
            <Plus className="h-4 w-4" /> Crear publicación
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {posts.map((p) => (
            <div key={p.id} className="card p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {p.imagen_url && (
                  <img
                    src={urlArchivo(p.imagen_url)}
                    alt="adjunto"
                    className="h-24 w-24 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <EstadoBadge estado={p.estado} />
                    <span className="flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5" /> cada {p.frecuencia_horas || 0} h
                    </span>
                    <span className="flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Users className="h-3.5 w-3.5" /> {p.destinos?.length || 0} destinos
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-700 line-clamp-3">
                    {p.contenido}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(p.destinos || []).map((d) => (
                      <span key={d.id} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {d.titulo}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    Próxima ejecución: <span className="font-semibold text-slate-600">{formatearRelativo(p.proxima_ejecucion)}</span>
                    {p.creada_en && ` · creada ${formatearFecha(p.creada_en)}`}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <button onClick={() => accion(p.id, "enviar")} className="btn-ghost" title="Enviar ahora">
                    <Send className="h-4 w-4 text-blue-600" />
                  </button>
                  <button onClick={() => accion(p.id, "cancelar")} className="btn-ghost" title="Cancelar">
                    <Ban className="h-4 w-4 text-amber-600" />
                  </button>
                  <button onClick={() => accion(p.id, "eliminar")} className="btn-ghost" title="Eliminar">
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        abierto={modal}
        onCerrar={() => setModal(false)}
        titulo="Nueva publicación"
        descripcion="Redacta el mensaje, elige destinos y define el intervalo."
        ancho="max-w-3xl"
      >
        <form onSubmit={guardar} className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className="label">Contenido</label>
              <textarea
                className="input min-h-[120px] resize-y"
                placeholder="Escribe tu mensaje…"
                value={form.contenido}
                onChange={(e) => setForm({ ...form, contenido: e.target.value })}
              />
            </div>

            <div>
              <label className="label">Grupos / Canales</label>
              {grupos.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">
                  No tienes grupos.{" "}
                  <Link href="/grupos" className="font-semibold text-blue-600">
                    Agregar grupos
                  </Link>
                </div>
              ) : (
                <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2">
                  {grupos.map((g) => (
                    <label
                      key={g.id}
                      className="flex cursor-pointer items-center gap-3 rounded-lg bg-white px-3 py-2 text-sm hover:bg-blue-50"
                    >
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300 text-blue-600"
                        checked={form.grupoIds.includes(g.id)}
                        onChange={() => alternarGrupo(g.id)}
                        disabled={!g.activo}
                      />
                      <span className={`flex-1 ${g.activo ? "text-slate-700" : "text-slate-400 line-through"}`}>
                        {g.titulo}
                      </span>
                      <span className="text-xs text-slate-400">{g.destino}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Intervalo (horas)</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="input"
                  placeholder="Ej. 24"
                  value={form.frecuencia}
                  onChange={(e) => setForm({ ...form, frecuencia: e.target.value })}
                />
              </div>
              <div className="flex items-end">
                <label className="flex cursor-pointer select-none items-center gap-2 pb-3">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                    checked={form.enviarAhora}
                    onChange={(e) => setForm({ ...form, enviarAhora: e.target.checked })}
                  />
                  <span className="text-sm font-semibold text-slate-700">Enviar ahora</span>
                </label>
              </div>
            </div>

            <div>
              <label className="label">Imagen (opcional)</label>
              {preview ? (
                <div className="relative inline-block">
                  <img src={preview} alt="preview" className="h-24 w-24 rounded-xl object-cover ring-1 ring-slate-200" />
                  <button
                    type="button"
                    onClick={limpiarImagen}
                    className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white shadow"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => archivoRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 py-4 text-sm font-semibold text-slate-500 hover:border-blue-300 hover:text-blue-600"
                >
                  <ImagePlus className="h-5 w-5" /> Seleccionar imagen
                </button>
              )}
              <input ref={archivoRef} type="file" accept="image/*" onChange={seleccionarImagen} className="hidden" />
            </div>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-4">
            <p className="mb-3 text-center text-xs font-bold uppercase tracking-wider text-slate-400">
              Vista previa
            </p>
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-md">
              {preview && <img src={preview} alt="preview" className="max-h-52 w-full object-cover" />}
              <div className="p-4">
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
                  {form.contenido || <span className="italic text-slate-400">El mensaje aparecerá aquí…</span>}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <button type="submit" disabled={enviando} className="btn-primary w-full">
                {enviando ? "Guardando…" : "Programar publicación"}
              </button>
              <button type="button" onClick={() => setModal(false)} className="btn-ghost w-full">
                Cancelar
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
