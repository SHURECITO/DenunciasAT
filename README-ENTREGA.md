# DenunciasAT — Entrega parcial (Minikube)

## Qué es

DenunciasAT es un sistema de gestión de denuncias ciudadanas para un concejo municipal: los ciudadanos denuncian por WhatsApp, el equipo las gestiona desde un dashboard web y se genera un oficio oficial firmado digitalmente. Este repositorio contiene el núcleo del sistema desplegado en Minikube para la entrega parcial — no el sistema de producción completo.

## Qué corre en el cluster

| Componente | Descripción |
|------------|-------------|
| **Frontend** (Next.js 14) | Dashboard web de gestión — `namespace: denunciasat` |
| **dashboard-api** (NestJS 11 + PostgreSQL 16) | API REST, autenticación JWT, lógica de negocio |
| **PostgreSQL 16** | Persistencia con PVC de 5 Gi |
| **Grafana 10 + Loki + Promtail** | Observabilidad: logs de pods en tiempo real — `namespace: monitoring` |

## Modo demo

`DEMO_MODE=true` reemplaza los servicios externos por mocks sin modificar la lógica de producción:

- **WhatsApp / Evolution API** → mock (no se envían mensajes reales)
- **Vertex AI / Gemini** → mock (clasificación y resúmenes simulados)
- **Google Cloud Storage** → mock (documentos no se suben a GCS)
- **document-service** → no se generan .docx reales

Los datos de ejemplo se cargan automáticamente al arrancar (`SEED_ENABLED=true`). En producción todos los flags están en `false` y los servicios reales están activos.

## CI/CD y GitOps

- **GitHub Actions** (`.github/workflows/demo-ci.yml`): pruebas unitarias (Jest, 30 tests) → build → push de las imágenes `:demo` a DockerHub, en cada push a `entrega-u`.
- **ArgoCD** (`k8s/argocd/denunciasat-app.yaml`): sincronización manual de `k8s/app/` desde este repositorio; la aplicación aparece como `Synced / Healthy` en la UI.

## Cómo levantarlo

Los comandos completos están en [`k8s/app/RUNBOOK.md`](k8s/app/RUNBOOK.md).

Port-forwards clave una vez el cluster esté listo:

| Servicio | Comando | URL |
|----------|---------|-----|
| Frontend | `kubectl port-forward -n denunciasat svc/frontend 8742:3001` | http://localhost:8742 |
| API | `kubectl port-forward -n denunciasat svc/dashboard-api 8741:3000` | http://localhost:8741 |
| Grafana | `kubectl port-forward -n monitoring svc/grafana 3000:3000` | http://localhost:3000 |
| ArgoCD | `kubectl port-forward -n argocd svc/argocd-server 8090:443` | https://localhost:8090 |

## Credenciales de DEMO local — datos ficticios, no producción

| Sistema | Usuario | Contraseña |
|---------|---------|------------|
| App (admin) | `admin@denunciasat.co` | `Demo1234*DemoK8s` |
| Grafana | `admin` | `GrafanaDemo1` |
| ArgoCD | `admin` | `wm1zksTUnGHRWSWB` |
| PostgreSQL | `denunciasat` | `DemoPass2024!` |
