export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

function obtenerClave() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("glidepost_api_key") || "";
}

export function urlArchivo(ruta) {
  if (!ruta) return "";
  if (ruta.startsWith("http")) return ruta;
  return `${API_BASE}${ruta}`;
}

export async function api(path, { method = "GET", body, headers = {} } = {}) {
  const esFormData = body instanceof FormData;
  const cabeceras = { ...headers };
  if (!esFormData && body !== undefined) {
    cabeceras["Content-Type"] = "application/json";
  }
  const clave = obtenerClave();
  if (clave) cabeceras["Authorization"] = `Bearer ${clave}`;

  const resp = await fetch(`${API_BASE}${path}`, {
    method,
    headers: cabeceras,
    body: body === undefined ? undefined : esFormData ? body : JSON.stringify(body),
    cache: "no-store",
  });

  let datos = null;
  try {
    datos = await resp.json();
  } catch {
    datos = null;
  }

  if (!resp.ok) {
    const mensaje = datos?.message || `Error ${resp.status}`;
    const error = new Error(mensaje);
    error.status = resp.status;
    throw error;
  }
  return datos;
}
