# OPD on AWS: Reliability Engineering Case Study

An outpatient department application used as the workload for a hands-on AWS operations and reliability project. The work covered infrastructure as code, telemetry, service-level objectives, alerting, and four controlled fault-injection exercises against a production-like ECS Fargate deployment.

> **Environment status:** The AWS environment used for the exercises was torn down after the work. This repository documents the implementation and observed results; it is not a live service endpoint.

## What I built and investigated

- Provisioned a modular AWS stack with Terraform: VPC networking, ECS Fargate, an Application Load Balancer, ECR, IAM, and PostgreSQL on RDS.
- Routed API traffic through an Nginx frontend and ECS Service Connect to a FastAPI backend.
- Instrumented the backend with OpenTelemetry and exported traces, metrics, and logs through an OpenTelemetry Collector to Grafana Cloud.
- Defined a 99.5% availability SLO over 30 days, a 0.5% request error budget, latency and availability SLIs, and multi-window burn-rate alert rules.
- Configured CloudWatch alarms and SNS email notifications, then exercised recovery and alerting behavior under injected faults.
- Used one-second HTTP probes to measure user-visible failure windows and compare them with service and alarm behavior.

## Game Day results

| Exercise | Observation | Result |
|---|---|---|
| Stop the only backend task | ECS replaced the task, but there was no second healthy task to serve traffic during startup. | About 65 seconds of HTTP 503 responses; automatic recovery. |
| Deploy a crashing backend revision | ECS accepted the task as healthy without an application health check, then removed the old task. | More than four minutes of observed errors; manual rollback was needed. The postmortem proposes health-check-gated replacement and redundant task capacity to target near-zero downtime; this remediation has not yet been measured. |
| Scale backend to zero | Sustained 5xx responses exercised the CloudWatch-to-SNS path. | Email alert arrived about 1 minute 38 seconds after measured outage onset; HTTP service recovered at about 100 seconds. |
| Revoke database ingress | Existing pooled connections kept serving requests until a new task needed fresh database connections. | Failure was delayed; after fresh connections were forced, about 3 minutes 4 seconds of sustained 503s occurred before ingress was restored. |

These are observations from the specific exercise and configuration, not service guarantees. Full timelines, evidence, caveats, and follow-up actions are in the [incident postmortem](docs/postmortem.md).

## Observability and SLO

The backend emits OpenTelemetry signals for HTTP and database activity. The project defines availability as the ratio of non-5xx requests to total requests and tracks p95 request duration against a 500 ms target. Its 30-day availability objective is 99.5%.

Burn-rate policies use multi-window checks: a critical fast-burn rule at 14.4× budget burn (7.2% 5xx over 1h and 5m windows), and a warning slow-burn rule at 6× (3.0% 5xx over 6h and 30m windows). The documented error-budget policy links these signals to release and incident response decisions.

See [observability and SLO design](docs/observability-and-slo.md) and the [error-budget policy](docs/error-budget-policy.md). The dashboard image is available at [`docs/images/service-slo-overview.png`](docs/images/service-slo-overview.png).

## Architecture

```text
Client → Application Load Balancer → Nginx frontend (ECS Fargate)
                                      └─ /api → Service Connect → FastAPI backend
                                                                  └─ PostgreSQL (RDS)

FastAPI / database telemetry → OpenTelemetry Collector → Grafana Cloud
CloudWatch alarms → SNS email
Terraform → AWS network, compute, database, registry, IAM, and monitoring resources
```

## Repository guide

- [`docs/postmortem.md`](docs/postmortem.md) — detailed fault-injection report and action items
- [`docs/observability-and-slo.md`](docs/observability-and-slo.md) — telemetry pipeline, SLIs, SLO, queries, and burn rates
- [`docs/error-budget-policy.md`](docs/error-budget-policy.md) — budget thresholds and response policy
- [`docs/product/README.md`](docs/product/README.md) — OPD application overview and local setup notes
- [`infra/`](infra/) — Terraform modules and production environment configuration
- [`backend/`](backend/) and [`frontend/`](frontend/) — application code and component notes

## SNS alert evidence

Add the redacted SNS email screenshot at `docs/images/sns-alert-email.png` and embed it here:

<!-- ![Redacted SNS alert email evidence](docs/images/sns-alert-email.png) -->

Before committing a screenshot, redact personal email addresses, account identifiers, message IDs, and any other private details.

## Run locally

For OPD application setup, see the [product README](docs/product/README.md), [backend notes](backend/README.md), and [frontend notes](frontend/README.md). The production-like AWS deployment was built with Terraform; inspect `infra/environments/prod/` and its variables before configuring any new environment. Do not commit credentials or populated secret values.

## Author

Akshaya Draksharapu
