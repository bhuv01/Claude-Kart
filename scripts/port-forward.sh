#!/bin/bash
# ============================================================
# Claude-Kart Port-Forward Helper
# Run this to access all services locally
# Usage: bash scripts/port-forward.sh [service]
# ============================================================

NS="claude-kart"
NS_VAULT="claude-kart-vault"

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

cleanup() {
  echo ""
  echo "🛑 Stopping all port-forwards..."
  kill $(jobs -p) 2>/dev/null
  exit 0
}
trap cleanup SIGINT SIGTERM

SERVICE=${1:-all}

if [ "$SERVICE" = "frontend" ] || [ "$SERVICE" = "all" ]; then
  echo -e "${GREEN}🌐 Frontend${NC}  → http://localhost:3000"
  kubectl port-forward -n $NS svc/claude-kart-frontend 3000:3000 &
fi

if [ "$SERVICE" = "backend" ] || [ "$SERVICE" = "all" ]; then
  echo -e "${GREEN}⚙️  Backend${NC}   → http://localhost:3001"
  echo -e "   Health: http://localhost:3001/api/health"
  kubectl port-forward -n $NS svc/claude-kart-backend 3001:3001 &
fi

if [ "$SERVICE" = "postgres" ] || [ "$SERVICE" = "all" ]; then
  echo -e "${GREEN}🗄️  Postgres${NC}  → localhost:5432"
  kubectl port-forward -n $NS svc/postgres 5432:5432 &
fi

if [ "$SERVICE" = "openbao" ] || [ "$SERVICE" = "all" ]; then
  echo -e "${GREEN}🔐 OpenBao${NC}   → http://localhost:8200"
  kubectl port-forward -n $NS_VAULT svc/openbao 8200:8200 &
fi

echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all port-forwards${NC}"
echo ""

if [ "$SERVICE" = "all" ]; then
  echo -e "${CYAN}Quick links:${NC}"
  echo "  App:      http://localhost:3000"
  echo "  API:      http://localhost:3001/api/health"
  echo "  OpenBao:  http://localhost:8200/ui"
  echo "  DB:       psql -h localhost -U claudekart claudekart"
fi

# Wait
wait
