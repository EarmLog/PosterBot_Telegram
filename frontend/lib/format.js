export function formatearFecha(iso) {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("es", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatearRelativo(iso) {
  if (!iso) return "Sin programar";
  try {
    const diff = new Date(iso).getTime() - Date.now();
    const minutos = Math.round(diff / 60000);
    if (minutos < 0) return "Ejecutada";
    if (minutos < 60) return `en ${minutos} min`;
    const horas = Math.round(minutos / 60);
    if (horas < 24) return `en ${horas} h`;
    return `en ${Math.round(horas / 24)} días`;
  } catch {
    return "—";
  }
}
