# Trabajo Grupal 1 — Microservicios con Quarkus, Spring Boot y despliegue Kubernetes

Programación Distribuida — Universidad Central del Ecuador — Docente: Jaime Salvador M.

## 1. Integrantes

| Nombre completo | Cédula     |
|---|------------|
| Fátima Carolina Fiallos Checa | 1753341344 |
| Yaniry Mabely Florez Rivera | 1759662594 |
| Leonardo David Ramírez Yépez | 1723353825 |
| Edlith Alejandra Vinueza Zambrano | 1751674027 |

## 2. Arquitectura

```mermaid
flowchart TB
    subgraph Cliente
        Browser["Navegador"]
    end

    subgraph K8s["Namespace: books-app"]
        Web["app-web (Nginx)\nReact + TS + Vite"]
        Traefik["Traefik 3.x\nAPI Gateway"]
        Consul["Consul 1.15\nService Discovery"]

        Authors["app-authors (Quarkus)\n:8080 en el pod"]
        Books["app-books (Quarkus)\n:8080 en el pod"]
        Customers["app-customers (Spring Boot)\n:8080 en el pod"]

        Postgres[("PostgreSQL 17\nbooks-db")]
        Prometheus["Prometheus"]
    end

    Browser -->|"HTTP :80"| Web
    Browser -->|"HTTP :80 (API Gateway)"| Traefik

    Web -->|"/app-authors/*"| Authors
    Web -->|"/app-books/*"| Books
    Web -->|"/app-customers/*"| Customers

    Traefik -->|"PathPrefix /app-authors"| Authors
    Traefik -->|"PathPrefix /app-books"| Books
    Traefik -->|"PathPrefix /app-customers"| Customers
    Traefik -->|"consulCatalog provider"| Consul

    Authors -->|"registro/baja programático\n(Vert.x ConsulClient)"| Consul
    Books -->|"registro/baja programático\n(Vert.x ConsulClient)"| Consul
    Customers -->|"Spring Cloud Consul Discovery"| Consul

    Books -->|"REST síncrono (Stork + Consul)\nCircuit Breaker"| Authors

    Authors --> Postgres
    Books --> Postgres
    Customers --> Postgres

    Prometheus -->|"scrape /q/metrics"| Authors
    Prometheus -->|"scrape /q/metrics"| Books
    Prometheus -->|"scrape /actuator/prometheus"| Customers
```

**Componentes Kubernetes** (namespace `books-app`, ver `deployment/k8s/`):

- **Deployments + Services**: `postgres` (1 réplica + PVC), `consul` (1 réplica), `traefik` (1 réplica, `NodePort`), `app-authors` / `app-books` / `app-customers` (2 réplicas c/u, con `livenessProbe`/`readinessProbe`), `app-web` (1 réplica, `NodePort`).
- **ConfigMap** `books-config`: URL JDBC, puerto HTTP, host/puerto de Consul.
- **Secret** `books-secret`: usuario/password de PostgreSQL.
- **Route** (`deployment/k8s/openshift/route.yml`, solo OpenShift — separado del resto porque el CRD `Route` no existe en minikube): expone `app-web` y `traefik` hacia afuera del clúster.
- **Prometheus** (`deployment/telemetria/`): ConfigMap con el `prometheus.yml` de scraping + Deployment/Service.

Comunicación: el navegador habla con `app-web` (SPA estática) y opcionalmente de forma directa con `traefik` (API Gateway). Internamente, `app-web` (Nginx) hace *reverse proxy* de `/app-authors`, `/app-books` y `/app-customers` directamente a los Services de Kubernetes; `traefik` hace lo mismo pero descubriendo las instancias vía Consul Catalog (útil para probar el service discovery de forma aislada). `app-books` llama a `app-authors` vía MicroProfile REST Client + Stork (resuelve `authors-api` contra Consul), protegido con Circuit Breaker.

## 3. Tabla de endpoints

### app-authors (Quarkus, puerto 8070 local / 8080 en contenedor)

| Método | Ruta | Código de respuesta |
|---|---|---|
| GET | `/authors` | 200 |
| GET | `/authors/{id}` | 200 / 404 |
| GET | `/authors/find/{isbn}` | 200 (con fallo simulado ~25% de las veces, para ejercitar el retry sin abrir el circuito en cada carga) |
| POST | `/authors` | 201 |
| PUT | `/authors/{id}` | 200 / 404 |
| DELETE | `/authors/{id}` | 204 / 404 |
| GET | `/ping` | 200 (`pong`) |
| GET | `/q/health`, `/q/health/live`, `/q/health/ready` | 200 / 503 |
| GET | `/q/metrics` | 200 |

### app-books (Quarkus, puerto 8080 local / 8080 en contenedor)

| Método | Ruta | Código de respuesta |
|---|---|---|
| GET | `/books` | 200 |
| GET | `/books/{isbn}` | 200 / 404 |
| POST | `/books` | 201 (header `Location`) |
| PUT | `/books/{isbn}` | 200 / 404 |
| DELETE | `/books/{isbn}` | 204 / 404 |
| GET | `/inventories` | 200 |
| GET | `/inventories/{isbn}` | 200 / 404 |
| GET | `/ping` | 200 (`pong`) |
| GET | `/q/health`, `/q/health/live`, `/q/health/ready` | 200 / 503 |
| GET | `/q/metrics` | 200 |

### app-customers (Spring Boot, puerto 8090 local / 8080 en contenedor)

| Método | Ruta | Código de respuesta |
|---|---|---|
| GET | `/customers` | 200 |
| GET | `/customers?email={email}` | 200 |
| GET | `/customers/{id}` | 200 / 404 |
| POST | `/customers` | 201 / 400 (email duplicado) |
| PUT | `/customers/{id}` | 200 / 404 |
| DELETE | `/customers/{id}` | 204 / 404 |
| GET | `/ping` | 200 (`pong`) |
| GET | `/actuator/health`, `/actuator/health/liveness`, `/actuator/health/readiness` | 200 / 503 |
| GET | `/actuator/prometheus` | 200 |

## 4. Health checks

| Servicio | Framework | Liveness | Readiness | Métricas |
|---|---|---|---|---|
| app-authors | MicroProfile Health (Quarkus) | `/q/health/live` | `/q/health/ready` (incluye `DatabaseHealthCheck`) | `/q/metrics` |
| app-books | MicroProfile Health (Quarkus) | `/q/health/live` | `/q/health/ready` (incluye `DatabaseHealthCheck` + `AuthorsServiceHealthCheck`) | `/q/metrics` |
| app-customers | Spring Boot Actuator | `/actuator/health/liveness` | `/actuator/health/readiness` | `/actuator/prometheus` |

Estos mismos endpoints son los que usan los `livenessProbe`/`readinessProbe` de cada Deployment en `deployment/k8s/`.

## 5. Instrucciones de ejecución

### 5.1 Local con docker-compose

Los `Dockerfile.jvm` de Quarkus/Spring solo copian el artefacto ya compilado (no compilan dentro del contenedor), así que primero hay que generar el build:

```bash
./gradlew :app-authors:build :app-books:build :app-customers:build -x test
cd deployment/docker-compose
docker-compose up --build
```

Servicios expuestos en el host: PostgreSQL `5432`, Consul UI `8500`, Traefik `80` (gateway) y `8088` (dashboard), app-authors `8070`, app-books `8071`, app-customers `8090`, app-web `8082`.

### 5.2 Minikube

```bash
minikube start

# El namespace primero: kubectl apply -f <carpeta> aplica los archivos en orden
# alfabético, y "app-authors-deployment.yml" (por nombre) se procesaría antes que
# "namespace.yml" si se manda todo junto, lo que revienta con "namespaces books-app not found".
kubectl apply -f deployment/k8s/namespace.yml
kubectl apply -f deployment/k8s/
kubectl apply -f deployment/telemetria/
kubectl get pods -n books-app -w

minikube service app-web -n books-app
minikube service traefik -n books-app
minikube service prometheus -n books-app
```

> `deployment/k8s/openshift/route.yml` (el recurso `Route`) se deja aparte a propósito: es un CRD exclusivo de OpenShift, así que no existe en minikube y no hace falta aplicarlo ahí.

### 5.3 OpenShift Developer Sandbox

El Sandbox gratuito asigna un único proyecto por cuenta (ej. `<usuario>-dev`) y normalmente
**no** deja crear proyectos nuevos con `oc new-project`. Como los YAML de `deployment/k8s/`
traen `namespace: books-app` fijo, no basta con `oc apply -n <tu-proyecto>` (el namespace
que ya viene en el archivo tiene prioridad sobre el de la línea de comandos). La solución es
el overlay de Kustomize en `deployment/overlays/openshift/`, que reutiliza esos mismos YAML
sin duplicarlos, y les sobreescribe el namespace.

```bash
oc login --token=... --server=...
oc project   # confirma el nombre exacto de tu proyecto asignado
```

Antes de aplicar, edita `deployment/overlays/openshift/kustomization.yaml` y cambia el valor
de `namespace:` por el de tu proyecto (cada integrante del grupo tiene uno distinto). Luego:

```bash
oc apply -k deployment/overlays/openshift
oc get pods -w
oc get routes
```

Si tu cuenta sí permite crear un proyecto propio, también puedes usar directamente los YAML
originales sin el overlay:

```bash
oc new-project books-app
oc apply -f deployment/k8s/namespace.yml
oc apply -f deployment/k8s/
oc apply -f deployment/telemetria/
oc apply -f deployment/k8s/openshift/route.yml
oc get routes -n books-app
```

> Nota: las imágenes en los manifiestos (`leonardodavidry/app-*:latest`) deben publicarse en un registro accesible desde el clúster (Docker Hub, Quay, registro interno de OpenShift) antes de aplicar los Deployments.

## 6. Verificación — ejemplos de `curl`

```bash
# app-authors (vía Traefik: http://localhost/app-authors/... | directo: http://localhost:8070/...)
curl http://localhost/app-authors/authors
curl http://localhost/app-authors/authors/1
curl -X POST http://localhost/app-authors/authors -H "Content-Type: application/json" -d '{"name":"Julio Cortázar"}'
curl -X PUT http://localhost/app-authors/authors/1 -H "Content-Type: application/json" -d '{"name":"Jorge Luis Borges (editado)"}'
curl -X DELETE http://localhost/app-authors/authors/4

# app-books
curl http://localhost/app-books/books
curl http://localhost/app-books/books/978-0-7432-7356-5
curl -X POST http://localhost/app-books/books -H "Content-Type: application/json" \
  -d '{"isbn":"978-1-111-11111-1","title":"Nuevo libro","price":9.99}'

# app-customers
curl http://localhost/app-customers/customers
curl "http://localhost/app-customers/customers?email=juan@example.com"
curl -X POST http://localhost/app-customers/customers -H "Content-Type: application/json" \
  -d '{"firstName":"Pedro","lastName":"Ruiz","email":"pedro@example.com","phone":"0999999999","address":"Quito"}'
```

## 7. Circuit Breaker (app-books → app-authors)

`AuthorRestClient.findByBook` (en `app-books`) tiene:

```java
@Timeout(500)
@Retry(maxRetries = 2, delay = 200)
@CircuitBreaker(requestVolumeThreshold = 3, failureRatio = 0.5, delay = 5000)
@Fallback(fallbackMethod = "findByBookFallback")
```

Además, `GET /authors/find/{isbn}` en `app-authors` simula un fallo intermitente (falla 1 de cada 4 llamadas) para ejercitar el retry de vez en cuando sin abrir el circuito en cada carga normal de `/books`. Para forzar la apertura "real" del circuito (y ver el fallback + health check DOWN) lo más confiable sigue siendo detener/escalar a 0 `app-authors`, como se explica abajo.

**Cómo probarlo:**

1. Con todo arriba, llama varias veces seguidas a `GET /app-books/books` (o `/app-books/books/{isbn}`). Vas a ver en los logs de app-books reintentos y, tras 3 fallas dentro de la ventana, el circuito se abre por 5s.
2. Mientras el circuito está abierto (o si detienes/escalas a 0 el Deployment `app-authors`), el `BookDto.authors` que devuelve `app-books` cae al fallback: `[{"id":0,"name":"no-disponible"}]`.
3. Cada llamada exitosa/fallida actualiza el bean `AuthorsCircuitState`. El health check `AuthorsServiceHealthCheck` lee ese estado: mientras el circuito esté "abierto" (última llamada resuelta por fallback), `GET /app-books/q/health/ready` responde `DOWN` para el check `authors-service`.
4. Para forzar el escenario "servicio caído": `kubectl scale deployment app-authors -n books-app --replicas=0` (o `docker-compose stop app-authors`), repetir el paso 2 y 3, y luego volver a escalar a 2 para ver la recuperación.

## 8. Métricas (Prometheus)

- UI de Prometheus: `http://localhost:9090` (via `minikube service prometheus -n books-app` o `kubectl port-forward svc/prometheus -n books-app 9090:9090`).
- **Targets**: Status → Targets, deben verse `app-authors`, `app-books` y `app-customers` en estado `UP`.
- Consultas de ejemplo (pestaña Graph):
  - `up` — estado de cada target.
  - `up{job="app-authors"}` — disponibilidad puntual de app-authors.
  - `jvm_memory_used_bytes` — uso de memoria JVM de los 3 backends.
  - `http_server_requests_seconds_count` — conteo de requests HTTP atendidos.

## 9. Capturas de pantalla

*(se agregan directamente en archivo zip, o en el siguiente link compartido)*
https://drive.google.com/file/d/1PDX-vvCR5iYZeYWF4xXucVW6zHt15lmP/view?usp=sharing

- [ ] Dashboard de Consul mostrando `app-authors`, `app-books` y `app-customers` registrados.
- [ ] Página principal de app-web mostrando datos de Authors, Books y Customers.
- [ ] Traefik Dashboard (`:8088` local / `:8080` en el pod) o respuesta de un endpoint enrutado por Traefik.
- [ ] Prometheus → Status → Targets, todos en `UP`.
- [ ] Salida de `curl /q/health/live` para app-authors y app-books.
- [ ] Salida de `curl /actuator/health` para app-customers.

## 10. Decisiones de diseño

- **Estado global — Zustand**: se eligió sobre Redux Toolkit por su menor *boilerplate*. El store (`useUiStore`) solo centraliza lo que de verdad es transversal a toda la SPA — contador de requests en curso y mensaje de error — que es exactamente lo que pide el enunciado (6.3: "manejo de loading y error"). El resto de datos (autores, libros, clientes) vive como estado local de cada página vía `useState`, evitando duplicar el estado del servidor en un store global innecesariamente.
- **Estructura de carpetas** (`services/`, `store/`, `components/`, `pages/`): separa claramente el acceso a datos (axios + interceptors), el estado compartido, las piezas de UI reutilizables (layout, banner de error, indicador de carga) y las vistas por entidad, facilitando que cada integrante trabaje en una capa sin pisarse.
- **Interceptors de axios**: un único punto (`services/api.ts`) enciende/apaga el loading global y traduce cualquier error HTTP a un mensaje legible en el banner, en vez de repetir `try/catch` en cada página.
- **Nginx como segundo *gateway* dentro de `app-web`**: además de Traefik (requerido por el enunciado como API Gateway con Consul Catalog), el contenedor de `app-web` incluye su propio *reverse proxy* Nginx hacia los Services de Kubernetes. Esto permite que la SPA funcione de forma autocontenida (mismo origen, sin problemas de CORS) sin depender de que Traefik esté expuesto públicamente, mientras Traefik queda disponible aparte para demostrar service discovery vía Consul Catalog.
- **Flyway centralizado en app-authors**: los 3 backends comparten la misma base de datos (`books-db`); en vez de que cada servicio migre su propio pedazo de esquema (con riesgo de colisiones), solo `app-authors` tiene la dependencia de Flyway y es responsable de crear/evolucionar todas las tablas compartidas (`authors`, `books`, `inventories`, `book_author`, `customer`).
- **ConfigMap/Secret compartidos (`books-config` / `books-secret`)**: los 3 Deployments usan `envFrom` contra los mismos recursos. Cada ConfigMap/Secret guarda las variables con el nombre que espera cada framework (`QUARKUS_DATASOURCE_*` y `SPRING_DATASOURCE_*`), así un solo recurso alcanza para los tres sin duplicar credenciales.
