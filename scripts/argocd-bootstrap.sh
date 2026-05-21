#!/bin/bash
# ============================================================
# Claude-Kart ArgoCD Bootstrap Script
# Run this ONCE to bootstrap App-of-Apps into your cluster
# Prerequisites: kubectl configured, argocd CLI installed
# Usage: bash scripts/argocd-bootstrap.sh
# ============================================================

set -e

ARGOCD_NS="argocd"
REPO_URL="https://github.com/bhuv01/Claude-Kart.git"
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "🚀 Claude-Kart ArgoCD Bootstrap"
echo "================================"
echo ""

# Check ArgoCD is installed
echo "Checking ArgoCD installation..."
kubectl get ns $ARGOCD_NS > /dev/null 2>&1 || {
  echo "❌ ArgoCD namespace not found. Install ArgoCD first:"
  echo "   kubectl create namespace argocd"
  echo "   kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml"
  exit 1
}
echo "✅ ArgoCD namespace exists"

# Apply AppProject
echo ""
echo "📋 Creating ArgoCD AppProject..."
kubectl apply -f argocd/projects/claude-kart-project.yaml
echo "✅ AppProject created"

# Apply root app
echo ""
echo "🌳 Applying root App-of-Apps..."
kubectl apply -f argocd/root-app.yaml
echo "✅ Root application created"

echo ""
echo "⏳ Waiting for root app to sync..."
sleep 5

# Print status
echo ""
echo "📊 Application Status:"
kubectl get applications -n $ARGOCD_NS -l app.kubernetes.io/part-of=claude-kart 2>/dev/null || true

echo ""
echo -e "${GREEN}════════════════════════════════════════${NC}"
echo -e "${GREEN}✅ Bootstrap complete!${NC}"
echo -e "${GREEN}════════════════════════════════════════${NC}"
echo ""
echo "ArgoCD will now automatically deploy:"
echo "  wave 1 → Namespaces + RBAC"
echo "  wave 2 → OpenBao (secrets manager)"
echo "  wave 3 → PostgreSQL (database)"
echo "  wave 4 → Backend API"
echo "  wave 5 → Frontend UI"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "  1. Watch sync: argocd app list"
echo "  2. Init OpenBao: bash scripts/openbao-init.sh"
echo "  3. Port-forward: bash scripts/port-forward.sh"
echo ""
echo "ArgoCD UI:"
echo "  kubectl port-forward svc/argocd-server -n argocd 8080:443"
echo "  https://localhost:8080"
echo "  Password: kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath='{.data.password}' | base64 -d"
