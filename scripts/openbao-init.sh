#!/bin/bash
# ============================================================
# OpenBao (Vault) Init & Unseal Script
# Run this ONCE after OpenBao pod starts for the first time
# Usage: bash scripts/openbao-init.sh
# ============================================================

set -e

NAMESPACE="claude-kart-vault"
BAO_POD="openbao-0"
BAO_ADDR="http://localhost:8200"

echo "🔐 Claude-Kart OpenBao Initialization"
echo "======================================"
echo ""

# Port-forward to OpenBao
echo "📡 Starting port-forward to OpenBao..."
kubectl port-forward -n $NAMESPACE pod/$BAO_POD 8200:8200 &
PF_PID=$!
sleep 3

export BAO_ADDR="http://127.0.0.1:8200"

# Check if already initialized
INIT_STATUS=$(curl -s $BAO_ADDR/v1/sys/init | python3 -c "import sys,json; print(json.load(sys.stdin)['initialized'])" 2>/dev/null || echo "false")

if [ "$INIT_STATUS" = "True" ] || [ "$INIT_STATUS" = "true" ]; then
  echo "⚠️  OpenBao is already initialized. Skipping init step."
  echo "   If sealed, run: kubectl exec -n $NAMESPACE $BAO_POD -- bao operator unseal <key>"
  kill $PF_PID 2>/dev/null
  exit 0
fi

echo "🔑 Initializing OpenBao with 5 key shares, threshold 3..."
INIT_OUTPUT=$(curl -s --request POST \
  --data '{"secret_shares": 5, "secret_threshold": 3}' \
  $BAO_ADDR/v1/sys/init)

echo ""
echo "════════════════════════════════════════"
echo "  ⚠️  SAVE THESE KEYS SECURELY!"
echo "════════════════════════════════════════"
echo "$INIT_OUTPUT" | python3 -m json.tool
echo ""

ROOT_TOKEN=$(echo $INIT_OUTPUT | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['root_token'])")
KEY1=$(echo $INIT_OUTPUT | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['keys'][0])")
KEY2=$(echo $INIT_OUTPUT | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['keys'][1])")
KEY3=$(echo $INIT_OUTPUT | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['keys'][2])")

echo "🔓 Unsealing OpenBao (3 of 5 keys)..."
curl -s --request POST --data "{\"key\": \"$KEY1\"}" $BAO_ADDR/v1/sys/unseal > /dev/null
curl -s --request POST --data "{\"key\": \"$KEY2\"}" $BAO_ADDR/v1/sys/unseal > /dev/null
curl -s --request POST --data "{\"key\": \"$KEY3\"}" $BAO_ADDR/v1/sys/unseal > /dev/null
echo "✅ OpenBao unsealed!"

export BAO_TOKEN=$ROOT_TOKEN

echo ""
echo "🏗️  Enabling KV secrets engine..."
curl -s --header "X-Vault-Token: $BAO_TOKEN" \
  --request POST \
  --data '{"type": "kv", "options": {"version": "2"}}' \
  $BAO_ADDR/v1/sys/mounts/secret > /dev/null
echo "✅ KV v2 secrets engine enabled at secret/"

echo ""
echo "🔒 Writing Claude-Kart secrets..."

# DB secrets
curl -s --header "X-Vault-Token: $BAO_TOKEN" \
  --request POST \
  --data '{
    "data": {
      "POSTGRES_PASSWORD": "SuperSecurePass2024!",
      "POSTGRES_USER": "claudekart",
      "POSTGRES_DB": "claudekart",
      "DB_HOST": "postgres.claude-kart.svc.cluster.local",
      "DB_PORT": "5432"
    }
  }' \
  $BAO_ADDR/v1/secret/data/claude-kart/db > /dev/null
echo "✅ DB secrets written to secret/claude-kart/db"

# App secrets
curl -s --header "X-Vault-Token: $BAO_TOKEN" \
  --request POST \
  --data '{
    "data": {
      "JWT_SECRET": "your-super-secret-jwt-key-min-32-chars-long!",
      "SESSION_SECRET": "your-session-secret-key-here"
    }
  }' \
  $BAO_ADDR/v1/secret/data/claude-kart/app > /dev/null
echo "✅ App secrets written to secret/claude-kart/app"

echo ""
echo "🔐 Enabling Kubernetes auth method..."
curl -s --header "X-Vault-Token: $BAO_TOKEN" \
  --request POST \
  --data '{"type": "kubernetes"}' \
  $BAO_ADDR/v1/sys/auth/kubernetes > /dev/null

# Get K8s cluster info
K8S_HOST=$(kubectl config view --raw --minify --flatten -o jsonpath='{.clusters[0].cluster.server}')
K8S_CA=$(kubectl get secret -n claude-kart-vault \
  $(kubectl get serviceaccount claude-kart-openbao -n claude-kart-vault -o jsonpath='{.secrets[0].name}' 2>/dev/null || echo "default") \
  -o jsonpath='{.data.ca\.crt}' 2>/dev/null || kubectl get cm kube-root-ca.crt -n claude-kart-vault -o jsonpath='{.data.ca\.crt}' | base64 -w0)

curl -s --header "X-Vault-Token: $BAO_TOKEN" \
  --request POST \
  --data "{
    \"kubernetes_host\": \"$K8S_HOST\",
    \"kubernetes_ca_cert\": \"$(kubectl get cm kube-root-ca.crt -n kube-system -o jsonpath='{.data.ca\.crt}')\"
  }" \
  $BAO_ADDR/v1/auth/kubernetes/config > /dev/null
echo "✅ Kubernetes auth configured"

echo ""
echo "📜 Creating policy for backend..."
curl -s --header "X-Vault-Token: $BAO_TOKEN" \
  --request POST \
  --data '{
    "policy": "path \"secret/data/claude-kart/*\" { capabilities = [\"read\"] }\npath \"secret/metadata/claude-kart/*\" { capabilities = [\"list\"] }"
  }' \
  $BAO_ADDR/v1/sys/policies/acl/claude-kart-backend > /dev/null
echo "✅ Policy claude-kart-backend created"

echo ""
echo "🔗 Creating Kubernetes auth role..."
curl -s --header "X-Vault-Token: $BAO_TOKEN" \
  --request POST \
  --data '{
    "bound_service_account_names": ["claude-kart-backend"],
    "bound_service_account_namespaces": ["claude-kart"],
    "policies": ["claude-kart-backend"],
    "ttl": "1h",
    "max_ttl": "24h"
  }' \
  $BAO_ADDR/v1/auth/kubernetes/role/claude-kart-backend > /dev/null
echo "✅ Kubernetes role claude-kart-backend created"

echo ""
echo "📝 Saving root token to K8s secret (for reference)..."
kubectl create secret generic openbao-root-token \
  --from-literal=token="$ROOT_TOKEN" \
  -n claude-kart-vault \
  --dry-run=client -o yaml | kubectl apply -f - > /dev/null
echo "✅ Root token saved to secret/openbao-root-token in claude-kart-vault"

kill $PF_PID 2>/dev/null

echo ""
echo "════════════════════════════════════════"
echo "✅ OpenBao initialization COMPLETE!"
echo "════════════════════════════════════════"
echo ""
echo "Access OpenBao UI:"
echo "  kubectl port-forward -n $NAMESPACE pod/$BAO_POD 8200:8200"
echo "  Open: http://localhost:8200"
echo "  Token: $ROOT_TOKEN"
echo ""
echo "⚠️  Store unseal keys & root token securely!"
