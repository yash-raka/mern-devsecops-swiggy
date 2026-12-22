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

`swiggy-devops-platform` automates a full-stack MERN food-ordering app (5-page React + Nginx SPA, Node.js/Express API, MongoDB Atlas) through a complete DevSecOps and GitOps lifecycle:

- **Shift-left security:** SonarQube SAST and Trivy container CVE scanning run before any image is published.
- **Immutable versioning:** Jenkins tags every build with `${BUILD_NUMBER}` and pushes to Docker Hub (`yashraka/swiggy-frontend`, `yashraka/swiggy-backend`).
- **True GitOps separation:** Jenkins handles CI and commits updated image tags to Git with `[skip ci]`; ArgoCD reconciles Kubernetes—avoiding manual `kubectl` drift.
- **Monitoring-as-code:** Prometheus `ServiceMonitor` and Grafana dashboard `ConfigMap` manifests are versioned in Git and deployed into the `monitoring` namespace.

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

- **GitOps handoff over `kubectl apply`:** Automated manifest updates prevent ArgoCD Self-Heal from reverting new builds back to stale Git tags.
- **Numbered tags over `:latest`:** Every build uses `${env.BUILD_NUMBER}` for predictable rollbacks and auditable commits.
- **Namespace isolation:** App workloads (`k8s/` → `default`) and observability (`k8s/monitoring/` → `monitoring`) run as independent ArgoCD apps.
- **Least-privilege credentials:** Fine-grained GitHub PAT scoped to this repo (`Contents: Read and write`), Docker login via `--password-stdin`, and `docker logout` in `post { always }`.

---

## Tech Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React, Nginx | 5-page SPA (Home, Restaurant, Offers, Cart, Orders) with `try_files` SPA routing (`:8080` container / `:3000` host) |
| **Backend** | Node.js `20-alpine`, Express, Mongoose, `prom-client` | Restaurants & Orders REST API, `/health` probe, and `/metrics` exporter (`:5000`) |
| **Database** | MongoDB Atlas | Managed cloud database (`swiggy_clone` cluster) |
| **Containers** | Docker (multi-stage), Docker Compose | Lean non-root images and single-command local orchestration |
| **CI Server** | Jenkins `2.580.3` (Windows service) | 7-stage declarative `Jenkinsfile` pipeline |
| **Security** | SonarQube Community Build, Trivy | Static code analysis (SAST) and container CVE scanning |
| **Registry** | Docker Hub (`yashraka`) | Public repos for `swiggy-frontend` and `swiggy-backend` |
| **Cluster & CD** | Kubernetes (Docker Desktop), ArgoCD `v3.6.7` | Local cluster with Auto-Sync and Self-Heal from `master` |
| **Observability** | Prometheus, Grafana, `kube-state-metrics`, `node-exporter` | `ServiceMonitor` scraping and provisioned Grafana dashboard |

---

## Containerization

Multi-stage builds keep images lean for faster CI pushes (snapshot from commit `cd6cadc`):

| Image | Build Context | Exposed Port | Disk Usage | Content Size |
| :--- | :--- | :--- | :--- | :--- |
| `devops-project-swiggy-frontend:latest` | `.` (`Dockerfile`) | `8080` (`3000:8080`) | `96MB` | `27.8MB` |
| `devops-project-swiggy-backend:latest` | `./backend` (`backend/Dockerfile`) | `5000` (`5000:5000`) | `221MB` | `53.9MB` |

---

## CI/CD & DevSecOps Pipeline

Defined in [`Jenkinsfile`](Jenkinsfile) on Jenkins `2.580.3` (`agent any`), with `docker logout` enforced in `post { always }`.

| # | Stage | Action | Tool / Credential |
| :--- | :--- | :--- | :--- |
| 1 | **Checkout** | Pulls source via `checkout scm` | Git SCM |
| 2 | **SonarQube Analysis** | Runs `sonar-scanner.bat` (`DevOps-Project-Swiggy`, excluding `node_modules`/`build`) | `sonar-server`, `sonar-token` |
| 3 | **Quality Gate** | Waits up to 5 min for SonarQube webhook (`abortPipeline: false` baseline) | SonarQube webhook |
| 4 | **Build Docker Images** | Builds frontend and backend images tagged with `%IMAGE_TAG%` | Docker CLI |
| 5 | **Trivy Security Scan** | Scans both images for `HIGH,CRITICAL` CVEs (`--exit-code 0` baseline) | Trivy CLI |
| 6 | **Push to Docker Hub** | Logs in via `--password-stdin`, pushes `yashraka/swiggy-*:%IMAGE_TAG%` | `dockerhub-credentials` |
| 7 | **Update Manifests (GitOps)** | Updates tags in `k8s\backend.yaml` & `k8s\frontend.yaml`, commits `[skip ci]` to `master` | `github-credentials` |

**Required Jenkins Credentials** (*Manage Jenkins → Credentials → Global*): `dockerhub-credentials`, `sonar-token`, and `github-credentials` (fine-grained PAT for `swiggy-devops-platform`, `Contents: Read and write`).

---

## GitOps Deployment with ArgoCD

ArgoCD `v3.6.7` tracks `master` on `https://github.com/yash-raka/swiggy-devops-platform.git` with **Auto-Sync** and **Self-Heal** enabled:

| Application | Repo Path | Target Namespace | Managed Resources |
| :--- | :--- | :--- | :--- |
| **`swiggy-app`** | `k8s` | `default` | `swiggy-backend` & `swiggy-frontend` Deployments and Services |
| **`swiggy-monitoring`** | `k8s/monitoring` | `monitoring` | `swiggy-backend-monitor` (`ServiceMonitor`), `swiggy-backend-dashboard` (`ConfigMap`) |

- **Self-Heal Verified:** Manually scaling `swiggy-backend` to `3` replicas triggered immediate drift detection, reverting it to `1/1`.
- **Auto-Sync Verified:** Changing `replicas: 1` → `2` in `k8s/backend.yaml` (commit `92eef99`) automatically rolled out `2/2` pods before being reverted to `1/1`.
- *Local polling:* Because Docker Desktop runs on `localhost`, ArgoCD polls GitHub roughly every 3 minutes unless refreshed manually.

---

## Security & Code Quality Baseline

Both scanners run in audit mode while baseline findings are triaged:

- **SonarQube Community Build (`391` LOC):** Quality Gate **Passed** · Security: `3` (`D`) · Reliability: `2` (`C`) · Maintainability: `0` (`A`) · Hotspots: `0` (`A`) · Coverage/Duplications: `0.0%` / `0.0%`.
- **Trivy Scan (`swiggy-backend:4`, `alpine 3.23.4`):** `20` findings (**`HIGH: 20`**, **`CRITICAL: 0`**) — primarily `busybox` / `busybox-binsh` (`1.37.0-r30`, e.g., `CVE-2026-124747`, `CVE-2026-140044`, `CVE-2026-38754`).

---

## Observability & Monitoring

The backend exposes Node.js runtime metrics via `prom-client` on `/metrics`. Prometheus scrapes `swiggy-backend-service:5000` via `ServiceMonitor` to power the provisioned **`Swiggy Backend Monitoring`** Grafana dashboard:

| Grafana Panel | Metric Source | Idle Snapshot (15m window) |
| :--- | :--- | :--- |
| **CPU Usage** | Process CPU rate (`swiggy-backend-service`) | ~`0.68%` – `0.89%` |
| **Memory Usage** | `process_resident_memory_bytes` | ~`74.9` – `76.2 MiB` |
| **Event Loop Lag (p99)** | `nodejs_eventloop_lag_p99_seconds` | ~`10.43` – `10.59 ms` |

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

### 3. DevSecOps Pipeline, Quality & Security Scans

![Jenkins CI/CD Pipeline](docs/screenshots/10-jenkins-pipeline.png)
*7-stage Jenkins CI/DevSecOps pipeline (Build #8) passing Checkout, SonarQube, Quality Gate, Docker Build, Trivy Scan, Docker Hub Push, and GitOps manifest update.*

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
│   └── screenshots/              # Verified README visuals (01–10)
└── README.md
```

---

## Quick Start & Local Access

### Option A: Docker Compose

Ensure Docker Desktop is running and `backend/.env` is configured with your MongoDB Atlas URI:

```powershell
git clone [https://github.com/yash-raka/swiggy-devops-platform.git](https://github.com/yash-raka/swiggy-devops-platform.git)
cd swiggy-devops-platform
docker compose up --build -d
docker compose ps
```

- **Frontend:** `http://localhost:3000` · **Backend Health:** `http://localhost:5000/health` · **Metrics:** `http://localhost:5000/metrics`

### Option B: Kubernetes & Local Services

| Service | Local URL | How It Runs |
| :--- | :--- | :--- |
| **Swiggy Frontend / Backend** | `http://localhost:3000` / `:5000` | Kubernetes `LoadBalancer` or Docker Compose |
| **Jenkins** | `http://localhost:8080` | Native Windows service |
| **SonarQube** | `http://localhost:9000` | Docker container (`9000:9000`) |
| **Prometheus** | `http://localhost:9090` | K8s `port-forward` (`monitoring` namespace) |
| **Grafana** | `http://localhost:3001` | K8s `port-forward` (`svc/monitoring-grafana`) |
| **ArgoCD UI** | `https://localhost:8085` | K8s `port-forward` (`svc/argocd-server`, `8085:443`) |

```powershell
# Inspect workloads
kubectl get deploy,svc,pods -n default
kubectl get pods,servicemonitor -n monitoring
kubectl get pods -n argocd

# Port-forward ArgoCD & Grafana
kubectl port-forward svc/argocd-server -n argocd 8085:443
kubectl port-forward svc/monitoring-grafana -n monitoring 3001:80
```

<div align="center">

Built by **Yash Raka** · [GitHub](https://github.com/yash-raka) · [Docker Hub](https://hub.docker.com/u/yashraka)

</div>