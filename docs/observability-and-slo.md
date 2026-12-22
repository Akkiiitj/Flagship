# Observability, SLIs, SLOs & Burn-Rate Alerting

This document summarizes the observability pipeline, service level indicators (SLIs), service level objective (SLO), burn-rate alert rules, and Grafana Cloud dashboard implemented for `opd-backend`.

## Architecture & Pipeline

1. **Auto-Instrumentation (`backend/Dockerfile`):**
   - Installed `opentelemetry-distro` and `opentelemetry-exporter-otlp` in `requirements-runtime.txt`.
   - Ran `opentelemetry-bootstrap -a install` in the runtime stage to automatically instrument FastAPI, Uvicorn, SQLAlchemy, and PostgreSQL (`psycopg2`).
   - Started Uvicorn via `exec opentelemetry-instrument uvicorn app.main:app --host 0.0.0.0 --port 8000` so PID 1 handles `SIGTERM` cleanly during rollbacks and shutdowns.
2. **Local OTel Collector (`docker-compose.yml` + `otel-collector-config.yaml`):**
   - Receives OTLP telemetry (traces, metrics, logs) over HTTP (`4318`) and gRPC (`4317`) from `opd_backend`.
   - Applies the `batch` processor and forwards all three signals to Grafana Cloud using `otlphttp/grafana_cloud` with credentials injected via `./backend/.env` (gitignored).
3. **Verified Signals in Grafana Cloud:**
   - **Traces (Tempo):** HTTP spans (`GET /doctors/`, `POST /doctors/`, `POST /logs/`) and PostgreSQL spans (`INSERT healthcare_db`, `connect`) tagged with `service_name=opd-backend`.
   - **Metrics (Prometheus):** OTel HTTP server duration histograms (`http_server_duration_milliseconds_bucket`, `http_server_duration_milliseconds_count`).
   - **Logs (Loki):** Structured application logs exported over OTLP.

---

## SLIs & SLO Definitions

- **SLI 1 — Availability:** Ratio of non-5xx HTTP requests to total HTTP requests (`http_status_code!~"5.."` / total).
- **SLI 2 — Latency:** 95th percentile (`p95`) HTTP request duration in milliseconds (target line set at `500 ms`).
- **SLO:** `99.5%` availability over a 30-day rolling window (`0.5%` error budget).

### PromQL Queries

**Availability % (5m rolling):**
```promql
(
  sum(rate(http_server_duration_milliseconds_count{service_name="opd-backend", http_status_code!~"5.."}[5m]))
  /
  sum(rate(http_server_duration_milliseconds_count{service_name="opd-backend"}[5m]))
) * 100
```

**Error Ratio (5m rolling):**
```promql
(
  sum(rate(http_server_duration_milliseconds_count{service_name="opd-backend", http_status_code=~"5.."}[5m]))
  /
  sum(rate(http_server_duration_milliseconds_count{service_name="opd-backend"}[5m]))
) or vector(0)
```

**p95 Request Latency (ms):**
```promql
histogram_quantile(
  0.95,
  sum by (le) (rate(http_server_duration_milliseconds_bucket{service_name="opd-backend"}[5m]))
)
```

**Error Budget Remaining % (30d window):**
```promql
(
  1 - (
    (
      sum(increase(http_server_duration_milliseconds_count{service_name="opd-backend", http_status_code=~"5.."}[30d])) or vector(0)
    ) / sum(increase(http_server_duration_milliseconds_count{service_name="opd-backend"}[30d]))
  ) / (1 - 0.995)
) * 100
```

---

## Burn-Rate Alert Rules

| Rule | Severity | Burn Rate | Error Threshold | Windows (Multi-window) | Evaluation / Pending |
|---|---|---|---|---|---|
| **Fast Burn** | Page (Critical) | `14.4×` (2% budget in 1h) | `> 7.2%` 5xx (`0.072`) | `1h` **and** `5m` | Every `1m`, `for: 2m` |
| **Slow Burn** | Ticket (Warning) | `6×` (5% budget in 6h) | `> 3.0%` 5xx (`0.03`) | `6h` **and** `30m` | Every `5m`, `for: 15m` |

---

## Dashboard Snapshot


![Service SLO Overview Dashboard](images/service-slo-overview.png)

* **Availability %:** `100.000%` (green stat panel)
* **Error Budget Remaining %:** `100%` (30d window, 99.5% SLO gauge)
* **p95 Latency (ms):** Dashed threshold line at `500 ms` target
* **Error Rate vs. Burn-Rate Thresholds:** Tracks error ratio against the `0.03` (slow burn) and `0.072` (fast burn) thresholds[cite: 3]