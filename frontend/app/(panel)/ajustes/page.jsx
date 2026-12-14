"use client";

import { useCallback, useEffect, useState } from "react";
import {
  KeyRound,
  ShieldCheck,
  LogIn,
  LogOut,
  PlugZap,
  Phone,
  Hash,
  Lock,
  Save,
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/components/ToastProvider";

export default function AjustesPage() {
  const { mostrar } = useToast();
  const [status, setStatus] = useState(null);
  const [cred, setCred] = useState({ tg_api_id: "", tg_api_hash: "", tg_phone: "" });
  const [paso, setPaso] = useState("idle"); // idle | codigo
  const [codigo, setCodigo] = useState("");
  const [password, setPassword] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const cargarStatus = useCallback(async () => {
    try {
      setStatus(await api("/api/telegram/status"));
    } catch {
      setStatus({ conectado: false, autorizado: false });
    }
  }, []);

  useEffect(() => {
    api("/api/settings")
      .then((s) =>
        setCred({
          tg_api_id: s.tg_api_id || "",
          tg_api_hash: s.tg_api_hash || "",
          tg_phone: s.tg_phone || "",
        })
      )
      .catch(() => {});
    setApiKey(localStorage.getItem("glidepost_api_key") || "");
    cargarStatus();
  }, [cargarStatus]);

  const guardarCredenciales = async () => {
    setOcupado(true);
    try {
      await api("/api/settings", { method: "POST", body: cred });
      mostrar("Credenciales guardadas", "exito");
    } catch (e) {
      mostrar(e.message, "error");
    } finally {
      setOcupado(false);
    }
  };

  const enviarCodigo = async () => {
    if (!cred.tg_api_id || !cred.tg_api_hash || !cred.tg_phone) {
      return mostrar("Completa API ID, API Hash y teléfono", "error");
    }
    setOcupado(true);
    try {
      await api("/api/settings", { method: "POST", body: cred });
      await api("/api/telegram/send-code", {
        method: "POST",
        body: { phone: cred.tg_phone, api_id: cred.tg_api_id, api_hash: cred.tg_api_hash },
      });
      setPaso("codigo");
      mostrar("Código enviado a tu Telegram", "exito");
    } catch (e) {
      mostrar(e.message, "error");
    } finally {
      setOcupado(false);
    }
  };

  const iniciarSesion = async () => {
    if (!codigo) return mostrar("Ingresa el código", "error");
    setOcupado(true);
    try {
      const res = await api("/api/telegram/sign-in", {
        method: "POST",
        body: { code: codigo, password: password || undefined },
      });
      if (res.requiere_password) {
        mostrar("Ingresa tu contraseña 2FA", "info");
      } else {
        mostrar("Sesión de Telegram iniciada", "exito");
        setPaso("idle");
        setCodigo("");
        setPassword("");
        cargarStatus();
      }
    } catch (e) {
      mostrar(e.message, "error");
    } finally {
      setOcupado(false);
    }
  };

  const probar = async () => {
    setOcupado(true);
    try {
      const res = await api("/api/settings/test", { method: "POST" });
      mostrar(res.message, "exito");
    } catch (e) {
      mostrar(e.message, "error");
    } finally {
      setOcupado(false);
      cargarStatus();
    }
  };

  const cerrarSesion = async () => {
    if (!window.confirm("¿Cerrar la sesión de Telegram en este servidor?")) return;
    setOcupado(true);
    try {
      await api("/api/telegram/logout", { method: "POST" });
      mostrar("Sesión cerrada", "info");
      cargarStatus();
    } catch (e) {
      mostrar(e.message, "error");
    } finally {
      setOcupado(false);
    }
  };

  const guardarApiKey = () => {
    if (apiKey.trim()) localStorage.setItem("glidepost_api_key", apiKey.trim());
    else localStorage.removeItem("glidepost_api_key");
    mostrar("Clave de API guardada localmente", "exito");
  };

  const conectado = status?.autorizado;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">Ajustes</h1>
        <p className="mt-1 text-sm text-slate-500">Configura tu cuenta de Telegram y la conexión con la API.</p>
      </div>

      <div className={`card flex flex-wrap items-center justify-between gap-4 p-5 ${conectado ? "border-emerald-200" : "border-amber-200"}`}>
        <div className="flex items-center gap-3">
          <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${conectado ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
            <ShieldCheck className="h-6 w-6" />
          </span>
          <div>
            <p className="font-bold text-slate-800">
              {conectado ? "Telegram conectado" : "Telegram no conectado"}
            </p>
            <p className="text-sm text-slate-500">
              {status?.usuario ? `@${status.usuario}` : "Inicia sesión para poder publicar"}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={probar} disabled={ocupado} className="btn-ghost">
            <PlugZap className="h-4 w-4" /> Probar conexión
          </button>
          {conectado && (
            <button onClick={cerrarSesion} disabled={ocupado} className="btn-danger">
              <LogOut className="h-4 w-4" /> Cerrar sesión
            </button>
          )}
        </div>
      </div>

      <div className="card p-6">
        <h2 className="mb-1 flex items-center gap-2 text-lg font-bold text-slate-800">
          <KeyRound className="h-5 w-5 text-blue-600" /> Credenciales de Telegram
        </h2>
        <p className="mb-4 text-sm text-slate-500">
          Obtén tu API ID y API Hash en <span className="font-semibold">my.telegram.org</span>.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label flex items-center gap-1.5"><Hash className="h-3.5 w-3.5" /> API ID</label>
            <input className="input" placeholder="12345678" value={cred.tg_api_id}
              onChange={(e) => setCred({ ...cred, tg_api_id: e.target.value })} />
          </div>
          <div>
            <label className="label flex items-center gap-1.5"><KeyRound className="h-3.5 w-3.5" /> API Hash</label>
            <input className="input font-mono" placeholder="abcdef123456…" value={cred.tg_api_hash}
              onChange={(e) => setCred({ ...cred, tg_api_hash: e.target.value })} />
          </div>
          <div>
            <label className="label flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> Teléfono</label>
            <input className="input" placeholder="+58414…" value={cred.tg_phone}
              onChange={(e) => setCred({ ...cred, tg_phone: e.target.value })} />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={guardarCredenciales} disabled={ocupado} className="btn-ghost">
            <Save className="h-4 w-4" /> Guardar credenciales
          </button>
          {paso === "idle" ? (
            <button onClick={enviarCodigo} disabled={ocupado} className="btn-primary">
              <LogIn className="h-4 w-4" /> Enviar código de acceso
            </button>
          ) : null}
        </div>

        {paso === "codigo" && (
          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <p className="mb-3 text-sm font-semibold text-blue-800">
              Ingresa el código que llegó a tu Telegram.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="label">Código</label>
                <input className="input" placeholder="12345" value={codigo}
                  onChange={(e) => setCodigo(e.target.value)} />
              </div>
              <div>
                <label className="label flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> Contraseña 2FA (si aplica)</label>
                <input className="input" type="password" placeholder="••••••" value={password}
                  onChange={(e) => setPassword(e.target.value)} />
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={iniciarSesion} disabled={ocupado} className="btn-primary">
                <LogIn className="h-4 w-4" /> Iniciar sesión
              </button>
              <button onClick={() => setPaso("idle")} className="btn-ghost">
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="card p-6">
        <h2 className="mb-1 flex items-center gap-2 text-lg font-bold text-slate-800">
          <Lock className="h-5 w-5 text-slate-600" /> Clave de la API
        </h2>
        <p className="mb-4 text-sm text-slate-500">
          Solo necesaria si tu backend define <code className="rounded bg-slate-100 px-1">API_KEY</code>. Se guarda en este navegador.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            className="input flex-1 font-mono"
            type="password"
            placeholder="Clave de API (opcional)"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
          <button onClick={guardarApiKey} className="btn-ghost">
            <Save className="h-4 w-4" /> Guardar
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-500">
        <strong className="text-slate-700">Aviso:</strong> publicar de forma masiva puede provocar restricciones
        de Telegram. El sistema aplica retardos aleatorios y un límite de envíos por hora para reducir el riesgo.
      </div>
    </div>
  );
}
