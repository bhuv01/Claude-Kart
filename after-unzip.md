# 1. Bootstrap ArgoCD (once)
bash scripts/argocd-bootstrap.sh

# 2. Init OpenBao (once, after pod is Running)
bash scripts/openbao-init.sh

# 3. Access everything
bash scripts/port-forward.sh
# → App: http://localhost:3000
