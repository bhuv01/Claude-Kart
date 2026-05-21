# 🛒 Claude-Kart

> **Enterprise-grade e-commerce platform** built for learning GitOps, Kubernetes, and zero-trust secret management — running entirely on an on-prem K8s cluster.

[![ArgoCD](https://img.shields.io/badge/GitOps-ArgoCD-orange?style=flat-square&logo=argo)](https://argoproj.github.io/cd/)
[![OpenBao](https://img.shields.io/badge/Secrets-OpenBao-green?style=flat-square)](https://openbao.org)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL_16-blue?style=flat-square&logo=postgresql)](https://postgresql.org)
[![Kubernetes](https://img.shields.io/badge/Platform-Kubernetes-326CE5?style=flat-square&logo=kubernetes)](https://kubernetes.io)

---

## 📐 Architecture Overview

```
GitHub Repo (Source of Truth)
        │
        ▼
   ArgoCD (GitOps)
        │  App-of-Apps pattern
        ├──── wave 1: Namespaces + RBAC
        ├──── wave 2: OpenBao (secret store)
        ├──── wave 3: PostgreSQL (StatefulSet)
        ├──── wave 4: Backend API (Deployment + HPA)
        └──── wave 5: Frontend UI (Deployment + HPA)

Kubernetes Cluster (on-prem)
┌─────────────────────────────────────────────────────┐
│  namespace: claude-kart                              │
│  ┌─────────────┐   ┌──────────────┐  ┌──────────┐  │
│  │  Frontend   │──▶│   Backend    │─▶│ Postgres │  │
│  │  (nginx)    │   │  (Node.js)   │  │(StatefulS│  │
│  │  :3000      │   │  :3001       │  │ et) :5432│  │
│  └─────────────┘   └──────┬───────┘  └──────────┘  │
│                           │ vault auth               │
│  namespace: claude-kart-vault                        │
│  ┌─────────────────────────────────────────────────┐ │
│  │  OpenBao (StatefulSet) :8200                    │ │
│  │  KV secrets: db creds, JWT secret, app keys     │ │
│  └─────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────┘
```

## 🗂️ Repository Structure

```
claude-kart/
├── argocd/
│   ├── root-app.yaml              # App-of-Apps root (apply this once)
│   ├── projects/
│   │   └── claude-kart-project.yaml   # ArgoCD AppProject
│   └── apps/
│       ├── namespace-app.yaml     # wave 1
│       ├── rbac-app.yaml          # wave 1
│       ├── openbao-app.yaml       # wave 2
│       ├── database-app.yaml      # wave 3
│       ├── backend-app.yaml       # wave 4
│       └── frontend-app.yaml      # wave 5
│
├── k8s/
│   ├── namespace/                 # Namespace definitions
│   ├── rbac/                      # ServiceAccounts, Roles, Bindings
│   ├── openbao/                   # OpenBao StatefulSet + Services
│   ├── database/                  # PostgreSQL StatefulSet + Services
│   ├── backend/                   # Backend Deployment, Service, HPA
│   └── frontend/                  # Frontend Deployment, Service, HPA
│
├── backend/                       # Node.js Express API
│   ├── src/
│   │   ├── index.js
│   │   ├── config/                # DB, logger
│   │   ├── middleware/            # JWT auth
│   │   └── routes/                # auth, products, cart, orders, health
│   ├── Dockerfile
│   └── package.json
│
├── frontend/                      # React + Vite + Tailwind
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/            # Layout, ProductCard
│   │   ├── pages/                 # Home, Products, Cart, Login, Orders
│   │   ├── context/               # Zustand stores (auth, cart)
│   │   └── hooks/                 # axios API client
│   ├── Dockerfile
│   └── package.json
│
├── scripts/
│   ├── argocd-bootstrap.sh        # One-time ArgoCD setup
│   ├── openbao-init.sh            # One-time OpenBao init & unseal
│   └── port-forward.sh            # Local access helper
│
└── .github/workflows/
    └── build-push.yml             # Build + push images + update K8s tags
```

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version |
|------|---------|
| `kubectl` | 1.28+ |
| `argocd` CLI | 2.10+ |
| ArgoCD | Installed in cluster |
| Container registry | GHCR (configured via GH Actions) |

### Step 1 — Fork & Clone

```bash
git clone https://github.com/bhuv01/Claude-Kart.git
cd Claude-Kart
```

### Step 2 — Update repo URL

Edit `argocd/root-app.yaml` and all files in `argocd/apps/` — replace `repoURL` if you forked:

```yaml
repoURL: https://github.com/YOUR_USERNAME/Claude-Kart.git
```

### Step 3 — Bootstrap ArgoCD

```bash
bash scripts/argocd-bootstrap.sh
```

This applies the AppProject and the root App-of-Apps. ArgoCD then automatically deploys all child apps in sync-wave order.

### Step 4 — Initialize OpenBao

Wait for the OpenBao pod to be `Running`:

```bash
kubectl get pods -n claude-kart-vault -w
```

Then initialize:

```bash
bash scripts/openbao-init.sh
```

> ⚠️ **Save the unseal keys and root token** — you'll need them if the pod restarts.

### Step 5 — Access Locally (Port-Forward)

```bash
# All services at once
bash scripts/port-forward.sh

# Or individually
bash scripts/port-forward.sh frontend   # http://localhost:3000
bash scripts/port-forward.sh backend    # http://localhost:3001
bash scripts/port-forward.sh openbao    # http://localhost:8200
bash scripts/port-forward.sh postgres   # localhost:5432
```

---

## 🔐 Secret Management Flow

OpenBao (open-source Vault fork) manages all secrets:

```
Secret Path                  Contents
─────────────────────────────────────────────────────
secret/claude-kart/db        POSTGRES_PASSWORD, DB_HOST, etc.
secret/claude-kart/app       JWT_SECRET, SESSION_SECRET
```

**Kubernetes Auth Flow:**
```
Backend Pod
  │
  ├── Mounts ServiceAccount token (claude-kart-backend)
  │
  └──▶ OpenBao /auth/kubernetes/login
           │  validates SA token with K8s API
           └──▶ Returns Vault token
                    │
                    └──▶ Backend reads secret/claude-kart/*
```

For production, use the [OpenBao Agent Injector](https://openbao.org/docs/platform/k8s/injector/) sidecar to auto-inject secrets as env vars or files.

---

## 🎯 ArgoCD App-of-Apps Pattern Explained

```
argocd/root-app.yaml
│   (watches argocd/apps/ directory)
│
└── argocd/apps/
    ├── namespace-app.yaml    ──▶ k8s/namespace/     (sync-wave: 1)
    ├── rbac-app.yaml         ──▶ k8s/rbac/          (sync-wave: 1)
    ├── openbao-app.yaml      ──▶ k8s/openbao/       (sync-wave: 2)
    ├── database-app.yaml     ──▶ k8s/database/      (sync-wave: 3)
    ├── backend-app.yaml      ──▶ k8s/backend/       (sync-wave: 4)
    └── frontend-app.yaml     ──▶ k8s/frontend/      (sync-wave: 5)
```

**How sync-waves work:** ArgoCD waits for each wave to be healthy before proceeding to the next. This ensures PostgreSQL is ready before backend starts, and OpenBao is available before secrets are needed.

---

## 🔄 CI/CD Pipeline

```
git push → GitHub Actions
              │
              ├── Build backend Docker image
              ├── Build frontend Docker image
              ├── Push to GHCR (ghcr.io/bhuv01/claude-kart-*)
              └── Update image tags in k8s/*/yaml
                         │
                         └── git commit [skip ci]
                                    │
                                    └── ArgoCD detects drift
                                               │
                                               └── Auto-sync → Rolling update
```

---

## 🧩 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + Vite + Tailwind | UI, SPA |
| State | Zustand + React Query | Global state, server cache |
| Backend | Node.js + Express | REST API |
| Database | PostgreSQL 16 | Persistent data store |
| Secrets | OpenBao 2.x | Zero-trust secret management |
| GitOps | ArgoCD | Declarative K8s deployments |
| Runtime | Kubernetes | Container orchestration |
| CI/CD | GitHub Actions | Build, push, update tags |
| Registry | GHCR | Container images |
| Autoscaling | HPA | CPU/memory-based scaling |

---

## 📡 API Endpoints

```
GET  /api/health                   Health check
POST /api/auth/register            Register user
POST /api/auth/login               Login → JWT
GET  /api/auth/me                  Current user (auth required)

GET  /api/products                 List products (?search=&category=&featured=)
GET  /api/products/categories      List categories
GET  /api/products/:id             Product detail

GET  /api/cart                     Get cart (auth required)
POST /api/cart                     Add item to cart
PATCH /api/cart/:itemId            Update quantity
DELETE /api/cart/:itemId           Remove item

POST /api/orders                   Checkout (auth required)
GET  /api/orders                   Order history (auth required)
```

---

## 🛠️ Local Development (without K8s)

```bash
# Start PostgreSQL locally
docker run -d \
  --name claudekart-db \
  -e POSTGRES_DB=claudekart \
  -e POSTGRES_USER=claudekart \
  -e POSTGRES_PASSWORD=changeme \
  -p 5432:5432 \
  postgres:16-alpine

# Backend
cd backend
cp .env.example .env
npm install
npm run dev

# Frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm run dev
# → http://localhost:3000
```

---

## 🧠 Key Concepts to Learn

1. **ArgoCD App-of-Apps** — one root app manages all child apps declaratively
2. **Sync Waves** — ordered deployment of interdependent resources
3. **StatefulSets** — for PostgreSQL and OpenBao (persistent identity + storage)
4. **Kubernetes RBAC** — ServiceAccounts, Roles, ClusterRoles, Bindings
5. **HPA** — auto-scale pods based on CPU/memory metrics
6. **OpenBao Kubernetes Auth** — pods authenticate using ServiceAccount tokens
7. **GitOps Loop** — every change flows through Git → ArgoCD → K8s
8. **Pod Anti-Affinity** — spread replicas across nodes for HA

---

## 📋 Useful Commands

```bash
# Watch all claude-kart pods
kubectl get pods -n claude-kart -w

# Check ArgoCD apps
kubectl get applications -n argocd

# View backend logs
kubectl logs -n claude-kart -l app=claude-kart-backend -f

# Exec into postgres
kubectl exec -it -n claude-kart postgres-0 -- psql -U claudekart claudekart

# Check HPA status
kubectl get hpa -n claude-kart

# Describe OpenBao pod
kubectl describe pod -n claude-kart-vault openbao-0

# Check sync status
argocd app sync claude-kart-root
argocd app list
```

---

## 🔮 Production Improvements

- [ ] Enable TLS on OpenBao listener
- [ ] Use OpenBao Agent Injector sidecar (remove secrets from K8s)
- [ ] Add cert-manager for internal mTLS
- [ ] Add Prometheus + Grafana monitoring
- [ ] Use NetworkPolicy to restrict pod-to-pod traffic
- [ ] Add PodDisruptionBudgets (PDB)
- [ ] Use external-secrets-operator with OpenBao provider
- [ ] Set up OpenBao HA with Raft storage
- [ ] Add Redis for session/cart caching

---

## 📄 License

MIT — learn, fork, and build your own enterprise stack.
