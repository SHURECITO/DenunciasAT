# Demo Minikube – Runbook

## Credenciales
| Item | Valor |
|------|-------|
| Admin email | `admin@denunciasat.co` |
| Admin password | `Demo1234*DemoK8s` |
| DB user/db | `denunciasat` |
| DB password | `DemoPass2024!` |

> `Demo1234*` (9 chars) es rechazado por la validación de 12 caracteres mínimos de `AuthService.seed()`.
> Se usa `Demo1234*DemoK8s` (16 chars).

---

## 1. Prerequisitos

```bash
minikube start --driver=docker --memory=6144 --cpus=4
```

## 2. Build imágenes

```bash
# Backend (contexto = repo root)
docker build -t shurecito/denunciasat-dashboard-api:demo \
  --file apps/dashboard-api/Dockerfile .

# Frontend (contexto = frontend/ para que npm run build use next build)
docker build -t shurecito/denunciasat-frontend:demo \
  --build-arg NEXT_PUBLIC_API_URL=http://localhost:8741 \
  --build-arg NEXT_PUBLIC_WS_URL=http://localhost:8741 \
  --file frontend/Dockerfile \
  frontend/
```

## 3. Cargar imágenes en Minikube

```bash
minikube image load shurecito/denunciasat-dashboard-api:demo
minikube image load shurecito/denunciasat-frontend:demo
```

## 4. Aplicar manifiestos – backend primero

```bash
kubectl apply -f k8s/app/00-namespace.yaml
kubectl apply -f k8s/app/01-postgres-secret.yaml
kubectl apply -f k8s/app/02-postgres-pvc.yaml
kubectl apply -f k8s/app/03-postgres-configmap.yaml
kubectl apply -f k8s/app/04-postgres.yaml
kubectl apply -f k8s/app/05-dashboard-api-secret.yaml
kubectl apply -f k8s/app/06-dashboard-api-configmap.yaml
kubectl apply -f k8s/app/07-dashboard-api.yaml

kubectl wait --for=condition=Ready pod -l app=postgres      -n denunciasat --timeout=120s
kubectl wait --for=condition=Ready pod -l app=dashboard-api -n denunciasat --timeout=180s
```

## 5. Verificar backend

```bash
kubectl port-forward svc/dashboard-api 8741:3000 -n denunciasat &

# Seed del admin
curl -X POST http://localhost:8741/auth/seed
# → {"message":"Usuario admin creado: admin@denunciasat.co"}  (o 409 si ya existe)

# Login
TOKEN=$(curl -s -X POST http://localhost:8741/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@denunciasat.co","password":"Demo1234*DemoK8s"}' \
  | python -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

# Denuncias demo (debe retornar 8)
curl -s http://localhost:8741/denuncias -H "Authorization: Bearer $TOKEN" | python -c \
  "import sys,json; print('Count:', len(json.load(sys.stdin)))"
```

## 6. Aplicar manifiestos – frontend

```bash
kubectl apply -f k8s/app/08-frontend-configmap.yaml
kubectl apply -f k8s/app/09-frontend.yaml
kubectl wait --for=condition=Ready pod -l app=frontend -n denunciasat --timeout=120s
```

## 7. Port-forward y acceder

```bash
kubectl port-forward svc/dashboard-api 8741:3000 -n denunciasat &
kubectl port-forward svc/frontend       8742:3001 -n denunciasat &
```

Abrir `http://localhost:8742` → login con `admin@denunciasat.co` / `Demo1234*DemoK8s`.

## 8. Teardown

```bash
kubectl delete namespace denunciasat
```
