const ESTILOS = {
  activa: "bg-emerald-50 text-emerald-700 border-emerald-200",
  programada: "bg-blue-50 text-blue-700 border-blue-200",
  enviada: "bg-slate-100 text-slate-600 border-slate-200",
  cancelada: "bg-amber-50 text-amber-700 border-amber-200",
  error: "bg-red-50 text-red-700 border-red-200",
  Éxito: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Error: "bg-red-50 text-red-700 border-red-200",
  Omitido: "bg-amber-50 text-amber-700 border-amber-200",
};

export default function EstadoBadge({ estado }) {
  const estilo = ESTILOS[estado] || "bg-slate-100 text-slate-600 border-slate-200";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${estilo}`}>
      {estado || "—"}
    </span>
  );
}
