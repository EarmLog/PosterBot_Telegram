#!/usr/bin/env bash
set -e

# PosterBot - Script de control portable (Docker Compose)

ACTION=${1:-up}

case "$ACTION" in
  up)
    echo "🚀 Iniciando PosterBot..."
    docker-compose up -d --build
    echo "--------------------------------------------------------"
    echo "✅ PosterBot está en ejecución:"
    echo "   💻 Panel Visual (Frontend): http://localhost:3010"
    echo "   🔌 API Backend:             http://localhost:5001/api/health"
    echo "--------------------------------------------------------"
    ;;
  down)
    echo "🛑 Deteniendo PosterBot..."
    docker-compose down
    echo "✅ PosterBot detenido correctamente."
    ;;
  logs)
    docker-compose logs -f --tail=100
    ;;
  restart)
    echo "🔄 Reiniciando PosterBot..."
    docker-compose down
    docker-compose up -d --build
    echo "✅ PosterBot reiniciado."
    ;;
  *)
    echo "Uso: ./run.sh [up|down|logs|restart]"
    exit 1
    ;;
esac
