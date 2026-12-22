<div align="center">

# 🍔 Swiggy Clone — End-to-End DevSecOps & GitOps Platform

**Full-stack MERN food-ordering app automated with a 7-stage Jenkins CI/DevSecOps pipeline, SonarQube SAST, Trivy container scanning, ArgoCD GitOps delivery on Kubernetes, and Prometheus + Grafana observability.**

[![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=flat-square&logo=react&logoColor=black)](#tech-stack)
[![Node.js](https://img.shields.io/badge/Node.js-20_Alpine-339933?style=flat-square&logo=nodedotjs&logoColor=white)](#tech-stack)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)](#tech-stack)
[![Docker](https://img.shields.io/badge/Docker-Multi--Stage-2496ED?style=flat-square&logo=docker&logoColor=white)](#containerization)
[![Jenkins](https://img.shields.io/badge/Jenkins-2.580.3-D24939?style=flat-square&logo=jenkins&logoColor=white)](#cicd--devsecops-pipeline)
[![SonarQube](https://img.shields.io/badge/SonarQube-SAST-4E9BCD?style=flat-square&logo=sonarqube&logoColor=white)](#security--code-quality-baseline)
[![Trivy](https://img.shields.io/badge/Trivy-Container_Scan-1904DA?style=flat-square&logo=aquasecurity&logoColor=white)](#security--code-quality-baseline)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-Docker_Desktop-326CE5?style=flat-square&logo=kubernetes&logoColor=white)](#gitops-deployment-with-argocd)
[![ArgoCD](https://img.shields.io/badge/ArgoCD-v3.6.7_GitOps-EF7B4D?style=flat-square&logo=argo&logoColor=white)](#gitops-deployment-with-argocd)
[![Prometheus](https://img.shields.io/badge/Prometheus-Metrics-E6522C?style=flat-square&logo=prometheus&logoColor=white)](#observability--monitoring)
[![Grafana](https://img.shields.io/badge/Grafana-Dashboards-F46800?style=flat-square&logo=grafana&logoColor=white)](#observability--monitoring)

[Architecture](#architecture) · [Pipeline](#cicd--devsecops-pipeline) · [GitOps](#gitops-deployment-with-argocd) · [Security Baseline](#security--code-quality-baseline) · [Observability](#observability--monitoring) · [Screenshots](#screenshots-walkthrough) · [Local Setup](#quick-start--local-access)

</div>

---

## Overview

`swiggy-devops-platform` takes a full-stack restaurant browsing application (React + Nginx frontend, Node.js/Express backend, MongoDB Atlas) through a full local DevSecOps lifecycle:

* **Shift-left static analysis & CVE scanning** via SonarQube Community Build and Trivy before images are published.
* **Immutable, traceable image versioning** using Jenkins `BUILD_NUMBER` tags pushed to Docker Hub (`yashraka/swiggy-frontend`, `yashraka/swiggy-backend`).
* **True GitOps separation of concerns:** Jenkins handles CI and commits updated image tags back to Git with `[skip ci]`, while ArgoCD handles CD—avoiding direct `kubectl` edits that clash with Self-Heal.
* **Monitoring-as-code:** Prometheus `ServiceMonitor` and Grafana dashboard `ConfigMap` manifests live alongside application manifests in Git and reconcile into their own `monitoring` namespace.

---

## Architecture

```mermaid
flowchart LR
    Dev["Developer Push<br/>(master branch)"] --> GH["GitHub Repo<br/>yash-raka/swiggy-devops-platform"]

    subgraph CI ["CI & DevSecOps (Jenkins 2.580.3 on Windows)"]
        direction TB
        S1["1. Checkout"] --> S2["2. SonarQube Analysis"]
        S2 --> S3["3. Quality Gate"]
        S3 --> S4["4. Build Docker Images<br/>(tag: BUILD_NUMBER)"]
        S4 --> S5["5. Trivy Scan<br/>(HIGH / CRITICAL)"]
        S5 --> S6["6. Push to Docker Hub"]
        S6 --> S7["7. Update k8s/ Manifests<br/>(GitOps commit [skip ci])"]
    end

    GH --> S1
    S6 --> DH["Docker Hub<br/>yashraka/swiggy-*"]
    S7 -->|"Push updated tags"| GH

    subgraph CD ["Kubernetes Cluster (Docker Desktop)"]
        direction TB
        Argo["ArgoCD v3.6.7<br/>(Auto-Sync + Self-Heal)"]
        subgraph NS_App ["Namespace: default"]
            FE["swiggy-frontend<br/>(React + Nginx)"]
            BE["swiggy-backend<br/>(Node.js 20 + Express)<br/>/health | /metrics"]
        end
        subgraph NS_Mon ["Namespace: monitoring"]
            Prom["Prometheus<br/>(ServiceMonitor)"]
            Graf["Grafana<br/>(Dashboard ConfigMap)"]
        end
        Argo -->|"k8s/"| NS_App
        Argo -->|"k8s/monitoring/"| NS_Mon
        Prom -->|"scrape :5000/metrics"| BE
        Graf --> Prom
    end

    GH -.->|"Poll (~3 min)"| Argo
    DH -->|"Pull image:BUILD_NUMBER"| NS_App
    BE --> Atlas[("MongoDB Atlas<br/>swiggy_clone.restaurants")]
```

### Key Engineering Decisions

* **GitOps handoff over direct `kubectl apply`:** Replacing `kubectl set image` inside `Jenkinsfile` with automated YAML updates prevents ArgoCD Self-Heal from reverting newly deployed builds back to stale tags in Git.
* **Numbered tags over `:latest`:** Every build tags images with `${env.BUILD_NUMBER}`, keeping rollbacks predictable and commits auditable.
* **Namespace & path isolation:** Application resources (`k8s/`) deploy to `default`, while monitoring resources (`k8s/monitoring/`) deploy to `monitoring` as two independent ArgoCD applications.
* **Least-privilege credentials:** Jenkins uses a fine-grained GitHub PAT (`github-credentials`) scoped only to `yash-raka/swiggy-devops-platform` (`Contents: Read and write`), passes Docker Hub credentials via `--password-stdin`, and runs `docker logout` in `post { always }`.

---

## Tech Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React, Nginx | Restaurant browsing UI, promo banners, search bar, cart counter (`:8080` in container, `:3000` locally) |
| **Backend** | Node.js `20-alpine`, Express, Mongoose, `cors`, `dotenv`, `prom-client` | REST API, `/health` probe, and `/metrics` Prometheus exporter (`:5000`) |
| **Database** | MongoDB Atlas | Managed cloud database (`swiggyadmin` cluster → `swiggy_clone.restaurants`, 4 seeded documents) |
| **Containerization** | Docker (multi-stage builds), Docker Compose | Optimized frontend and backend images plus single-command local orchestration |
| **CI Server** | Jenkins `2.580.3` (native Windows service) | 7-stage declarative `Jenkinsfile` pipeline running `bat` + inline PowerShell |
| **SAST & Security** | SonarQube Community Build, Trivy | Static source code quality gates and container OS/library CVE scanning |
| **Image Registry** | Docker Hub (`yashraka`) | Public repositories for `swiggy-backend` and `swiggy-frontend` |
| **Orchestration** | Kubernetes (Docker Desktop) | Local cluster hosting app workloads, ArgoCD, and monitoring stack |
| **GitOps CD** | ArgoCD `v3.6.7` | Continuous reconciliation from `master` with Auto-Sync and Self-Heal |
| **Observability** | Prometheus, Grafana, `kube-state-metrics`, `node-exporter`, Alertmanager | Metrics scraping via `ServiceMonitor` and provisioned dashboard `ConfigMap` |

---

## Containerization

Multi-stage builds keep container images lean for local iteration and faster CI pushes (build snapshot from commit `cd6cadc` via `docker images devops-project-swiggy*`):

| Image | Build Context | Exposed Port | Disk Usage | Content Size |
| :--- | :--- | :--- | :--- | :--- |
| `devops-project-swiggy-frontend:latest` | `.` (`Dockerfile`) | `8080` (mapped `3000:8080`) | `96MB` | `27.8MB` |
| `devops-project-swiggy-backend:latest` | `./backend` (`backend/Dockerfile`) | `5000` (mapped `5000:5000`) | `221MB` | `53.9MB` |

---

## CI/CD & DevSecOps Pipeline

Defined declaratively in [`Jenkinsfile`](Jenkinsfile) and executed on Jenkins `2.580.3` (`agent any`, Windows service).

| # | Stage | Key Action | Credential / Tool |
| :--- | :--- | :--- | :--- |
| 1 | **Checkout** | Pulls repository source via `checkout scm` | Git SCM |
| 2 | **SonarQube Analysis** | Runs `sonar-scanner.bat` with key `DevOps-Project-Swiggy` (excludes `node_modules`, `dist`, `build`) | `sonar-server`, `sonar-token`, `sonar-scanner` |
| 3 | **Quality Gate** | Waits up to 5 minutes for SonarQube webhook (`abortPipeline: false` during baseline rollout) | SonarQube webhook |
| 4 | **Build Docker Images** | Builds `swiggy-frontend:%IMAGE_TAG%` from `.` and `swiggy-backend:%IMAGE_TAG%` from `./backend` | Docker CLI |
| 5 | **Trivy Security Scan** | Scans both images for `HIGH,CRITICAL` CVEs (`--exit-code 0` during baseline rollout) | Trivy CLI |
| 6 | **Push to Docker Hub** | Logs in via `--password-stdin`, tags & pushes `yashraka/swiggy-*:%IMAGE_TAG%` | `dockerhub-credentials` |
| 7 | **Update Manifests (GitOps)** | Updates image tags in `k8s\backend.yaml` and `k8s\frontend.yaml`, commits with `[skip ci]` as `Jenkins CI`, and pushes to `HEAD:master` with `credential.helper=` disabled | `github-credentials` |

**Post-build cleanup:** `post { always { bat 'docker logout' } }` clears cached Docker Hub credentials after every run regardless of build outcome.

### Required Jenkins Credentials

Configure these under **Manage Jenkins → Credentials → System → Global credentials**:

* `dockerhub-credentials` — Username with password (Docker Hub user `yashraka`)
* `sonar-token` — Secret text (SonarQube analysis token paired with `sonar-server`)
* `github-credentials` — Username with password (`yash-raka` + fine-grained PAT scoped to `swiggy-devops-platform`, `Contents: Read and write`)

---

## GitOps Deployment with ArgoCD

ArgoCD `v3.6.7` monitors the `master` branch of `https://github.com/yash-raka/swiggy-devops-platform.git` with **Auto-Sync** and **Self-Heal** enabled on two applications:

| Application | Repo Path | Target Namespace | Managed Kubernetes Resources |
| :--- | :--- | :--- | :--- |
| **`swiggy-app`** | `k8s` | `default` | Deployments (`swiggy-backend`, `swiggy-frontend`), Services (`swiggy-backend-service`, `swiggy-frontend-service`) |
| **`swiggy-monitoring`** | `k8s/monitoring` | `monitoring` *(set inside manifests)* | ServiceMonitor (`swiggy-backend-monitor`), Dashboard ConfigMap (`swiggy-backend-dashboard`) |

### Verified GitOps Tests

* **Self-Heal (Drift Detection):** Manually running `kubectl scale deployment swiggy-backend --replicas=3` created live cluster drift away from `k8s/backend.yaml` (`replicas: 1`). ArgoCD detected the mismatch and automatically reverted the deployment back to **`1/1`**.
* **Auto-Sync (Git-Driven Rollout):** Updating `replicas: 1` → `replicas: 2` in `k8s/backend.yaml` and pushing commit `92eef99` to `master` scaled `swiggy-backend` to **`2/2`** via ArgoCD with zero manual `kubectl apply` commands. It was subsequently reverted back to `1/1`.

> **Note:** Because the cluster runs locally on Docker Desktop, GitHub cannot send webhooks to `localhost`, so ArgoCD polls GitHub roughly every 3 minutes unless refreshed manually from the UI.

---

## Security & Code Quality Baseline

Transparency matters in DevSecOps—both scanners currently run in audit mode while baseline findings are triaged before switching gates to blocking mode.

### SonarQube Community Build (`391` LOC)

* **Quality Gate:** Passed
* **Security:** `3` open issues (Rating `D`)
* **Reliability:** `2` open issues (Rating `C`)
* **Maintainability:** `0` open issues (Rating `A`)
* **Security Hotspots:** `0` (Rating `A`)
* **Coverage / Duplications:** `0.0%` (on `79` lines to cover) / `0.0%` (on `698` lines)
* *Scope note:* SonarQube Community Build excludes certain deeper injection/taint rules (e.g., SQL injection, XSS).

### Trivy Container Scan (`swiggy-backend:4`, `alpine 3.23.4`)

* **Summary:** `20` total findings (**`HIGH: 20`**, **`CRITICAL: 0`**)
* **Sample findings visible in Jenkins build `#4`:** `busybox` / `busybox-binsh` (`1.37.0-r30`), including `CVE-2026-124747` (fixed `1.37.0-r34`), `CVE-2026-140044` (fixed `1.37.0-r31`), and `CVE-2026-38754` (fixed `1.37.0-r32`).

---

## Observability & Monitoring

The backend exports Node.js runtime metrics via `prom-client` on `/metrics`. In Kubernetes, `swiggy-backend-monitor` (`ServiceMonitor`) tells Prometheus to scrape `swiggy-backend-service:5000`, feeding the provisioned **`Swiggy Backend Monitoring`** Grafana dashboard (`swiggy-backend-dashboard` ConfigMap).

| Grafana Panel | Metric Source | Idle Snapshot Range (15m window) |
| :--- | :--- | :--- |
| **Swiggy Backend - CPU Usage** | Process CPU rate (`swiggy-backend-service`) | ~`0.68%` – `0.89%` |
| **Swiggy Backend - Memory Usage** | `process_resident_memory_bytes` | ~`74.9` – `76.2 MiB` |
| **Swiggy Backend - Event Loop Lag (p99)** | `nodejs_eventloop_lag_p99_seconds` | ~`10.43` – `10.59 ms` |

---

## Screenshots Walkthrough

### 1. Application UI & Cloud Database

| Swiggy Clone Frontend (`localhost:3000`) | MongoDB Atlas Data Explorer (`swiggy_clone.restaurants`) |
| :---: | :---: |
| ![Swiggy Clone UI](docs/screenshots/01-swiggy-app-ui.png) | ![MongoDB Atlas](docs/screenshots/02-mongodb-atlas.png) |

### 2. Multi-Stage Containers & Registry

![Docker Compose startup and multi-stage image sizes](docs/screenshots/03-docker-compose-images.png)
*Local Docker Compose deployment showing container port mappings and multi-stage image sizes (`96MB` frontend, `221MB` backend).*

![Docker Hub repositories](docs/screenshots/06-dockerhub-repos.png)
*Automated builds published to public Docker Hub repositories under `yashraka`.*

### 3. DevSecOps Quality & Security Scans

| SonarQube Quality Gate & Ratings | Trivy Scan (`swiggy-backend:4`) |
| :---: | :---: |
| ![SonarQube Quality Gate](docs/screenshots/04-sonarqube-quality-gate.png) | ![Trivy Backend Scan](docs/screenshots/05-trivy-scan-backend.png) |

### 4. ArgoCD GitOps Control Plane

![ArgoCD Applications Overview](docs/screenshots/07-argocd-applications.png)
*Both `swiggy-app` (`k8s`) and `swiggy-monitoring` (`k8s/monitoring`) showing **Healthy** and **Synced** on ArgoCD `v3.6.7`.*

![ArgoCD swiggy-app Resource Tree](docs/screenshots/08-argocd-swiggy-app-tree.png)
*Live Kubernetes resource graph for `swiggy-app`: Services, Deployments, ReplicaSets, and active pods.*

### 5. Prometheus + Grafana Observability

![Grafana Swiggy Backend Monitoring Dashboard](docs/screenshots/09-grafana-backend-dashboard.png)
*Live 15-minute dashboard tracking CPU usage, resident memory (`MiB`), and p99 Node.js event loop lag (`ms`).*

---

## Repository Structure

```text
DevOps-Project-Swiggy/
├── .dockerignore
├── Dockerfile                    # Multi-stage React + Nginx image (port 8080)
├── docker-compose.yml            # Local full-stack container setup
├── Jenkinsfile                   # 7-stage CI/DevSecOps + GitOps pipeline
├── backend/
│   ├── .dockerignore
│   └── Dockerfile                # Node.js 20-alpine API image (port 5000)
├── k8s/                          # Tracked by ArgoCD 'swiggy-app' -> namespace: default
│   ├── backend.yaml              # Deployment & Service (updated by Jenkins GitOps stage)
│   ├── frontend.yaml             # Deployment & Service (updated by Jenkins GitOps stage)
│   └── monitoring/               # Tracked by ArgoCD 'swiggy-monitoring' -> namespace: monitoring
│       ├── backend-servicemonitor.yaml
│       └── swiggy-backend-dashboard-cm.yaml
├── docs/
│   └── screenshots/              # Verified README visuals (01–09)
└── README.md
```

---

## Quick Start & Local Access

### Option A: Run with Docker Compose

Ensure Docker Desktop is running and your backend MongoDB Atlas environment variables (`.env`) are configured locally, then run:

```powershell
git clone [https://github.com/yash-raka/swiggy-devops-platform.git](https://github.com/yash-raka/swiggy-devops-platform.git)
cd swiggy-devops-platform
docker compose up --build -d
docker compose ps
```

* Frontend UI: `http://localhost:3000`
* Backend API health check: `http://localhost:5000/health`
* Prometheus metrics exporter: `http://localhost:5000/metrics`

### Option B: Inspect Kubernetes & Local Services

| Service | Local URL | How It Runs |
| :--- | :--- | :--- |
| **Swiggy Frontend** | `http://localhost:3000` | Docker Compose (`3000:8080`) |
| **Swiggy Backend** | `http://localhost:5000` | Docker Compose (`5000:5000`) |
| **Jenkins** | `http://localhost:8080` | Native Windows service |
| **SonarQube** | `http://localhost:9000` | Docker container (`9000:9000`) |
| **Prometheus** | `http://localhost:9090` | Kubernetes `port-forward` (`monitoring` namespace) |
| **Grafana** | `http://localhost:3001` | Kubernetes `port-forward` (`svc/monitoring-grafana`) |
| **ArgoCD UI** | `https://localhost:8085` | Kubernetes `port-forward` (`svc/argocd-server`, `8085:443`) |

```powershell
# Check workloads across namespaces
kubectl get deploy,svc,pods -n default
kubectl get pods,servicemonitor -n monitoring
kubectl get pods -n argocd

# Port-forward ArgoCD & Grafana (verify Prometheus service name with kubectl get svc -n monitoring)
kubectl port-forward svc/argocd-server -n argocd 8085:443
kubectl port-forward svc/monitoring-grafana -n monitoring 3001:80
```

---

## Roadmap & Hardening Plan

* [ ] **Remediate container CVEs:** Run `apk upgrade --no-cache` in `backend/Dockerfile` (or update base Alpine image) to patch the `20` `HIGH` `busybox` findings, then switch Trivy to `--exit-code 1`.
* [ ] **Resolve SonarQube issues & enforce gate:** Fix the `3` Security (`D`) and `2` Reliability (`C`) findings, add automated tests to raise coverage above `0.0%`, and switch `waitForQualityGate` to `abortPipeline: true`.
* [ ] **Next-phase verification captures:** Trigger an end-to-end build against the updated GitOps `Jenkinsfile` (`8ee84b2`) to capture the 7-stage Jenkins Pipeline view, the automated `[skip ci]` commit, Prometheus `/targets` showing `swiggy-backend-service` as `UP`, and `kubectl get` terminal output.
* [ ] **Production-grade GitOps & secrets:** Add a Kubernetes Ingress with TLS, replace polling with GitHub webhooks, and manage secrets using Sealed Secrets or External Secrets Operator.
* [ ] **Alerting rules:** Define `PrometheusRule` alerts for pod restarts, elevated p99 event loop lag, and `/health` probe failures routed through Alertmanager.

---

<div align="center">

Built by **Yash Raka** · [GitHub](https://github.com/yash-raka) · [Docker Hub](https://hub.docker.com/u/yashraka)

</div>
