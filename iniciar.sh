#!/usr/bin/env bash
set -e

# PosterBot - Script único de inicio y apagado automático (Cierra contenedores al salir)

cleanup() {
    echo ""
    echo "🛑 Cerrando PosterBot y deteniendo contenedores..."
    docker compose down
    echo "✅ PosterBot detenido correctamente."
    exit 0
}

# Capturar Ctrl+C (INT), término (TERM) o cierre de terminal (EXIT)
trap cleanup INT TERM EXIT

echo "🚀 Iniciando PosterBot..."
docker compose up -d --build

echo "--------------------------------------------------------"
echo "✅ PosterBot está en ejecución:"
echo "   💻 Panel Visual (Frontend): http://localhost:3010"
echo "   🔌 API Backend:             http://localhost:5001/api/health"
echo "--------------------------------------------------------"
echo "ℹ️  Esta ventana mostrará los registros en tiempo real."
echo "   Para apagar PosterBot, simplemente presiona Ctrl+C o cierra esta ventana."
echo ""

# Mantener la terminal abierta mostrando logs en tiempo real
docker compose logs -f
