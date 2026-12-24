# Incident and Fault-Injection Postmortem: OPD on AWS

**Status:** Archived after environment teardown  
**Exercise dates:** December 22–23, 2026 (UTC; IST is UTC+05:30)  
**Environment:** Production-like AWS deployment in `ap-south-1` (Mumbai)  
**Scope:** ECS Fargate, Service Connect, Nginx, Application Load Balancer, RDS PostgreSQL, OpenTelemetry, Grafana Cloud, CloudWatch, SNS, and Terraform

## Executive summary

Four controlled fault-injection exercises tested task replacement, deployment rollback, alert delivery, and database network failure. Continuous one-second HTTP probes recorded user-visible status changes and recovery times.

The service recovered automatically after its sole backend task was stopped. A sustained 5xx exercise produced an SNS email alert in about 1 minute 38 seconds. Two more consequential gaps appeared: a crashing deployment could remove the healthy task before the replacement had proven application health, and pooled database connections concealed a revoked security-group rule until a new task opened fresh connections.

The exercises also showed that low latency is not sufficient evidence of availability. Proxy-generated 503 responses returned quickly while the backend was unavailable, which could make latency percentiles look better during an outage. After the exercises, the AWS stack was destroyed and the teardown was verified for ECS, RDS, and the load balancer.

## System under test

The deployment used Terraform-managed AWS networking and compute, an Application Load Balancer, an Nginx frontend task, a FastAPI backend task, ECS Service Connect, and PostgreSQL on RDS. Backend traces, metrics, and logs were exported with OpenTelemetry through a collector to Grafana Cloud. CloudWatch alarms sent notifications through SNS email.

The backend service was configured with a desired task count of one during the recorded exercises. That made task replacement and startup time directly visible to all API traffic.

## Results at a glance

| Exercise | Injected fault | User-visible result | Recovery / detection |
|---|---|---|---|
| 1 — Task termination | Stopped the one running backend task. | HTTP 503 from 15:07:12 to first successful response at 15:08:17 UTC on Dec 22; 65 seconds. | ECS replaced the task without operator intervention. |
| 2 — Broken deployment | Deployed a backend revision that exited immediately. | Healthy revision was stopped before the new task failed; 503s were observed during the outage and rollback. | Manual rollback to the prior revision; recovery around 16:30:37 UTC on Dec 22. More than four minutes of observed errors. |
| 3 — Sustained 5xx and alert | Scaled the backend service to zero. | Continuous 503s from 16:37:22 to 16:39:02 UTC on Dec 23; 100 seconds. | SNS email arrived around 16:39 UTC, approximately 1m38s after onset. Service was already recovering when the manual command was issued at 16:39:11 UTC. |
| 4 — Database ingress partition | Revoked the RDS security-group ingress rule for TCP 5432, then forced a backend deployment. | Existing pooled connections masked the change. After fresh connections were required, sustained 503s ran from 16:51:55 to 16:54:59 UTC on Dec 23; about 3m04s. | Restoring database ingress allowed recovery. |

Times are transcribed from the exercise notes. A probe timestamp is an observed HTTP transition, not necessarily the exact instant an underlying AWS control-plane event occurred.

## Exercise 1 — Single task termination

### Goal and method

Measure recovery when the sole backend task is stopped abruptly, including the effect on the frontend proxy, Service Connect, and telemetry. A one-second HTTP probe tracked the API response.

### Timeline

- **15:07:12 UTC, Dec 22:** The backend task was terminated and the probe began receiving 503 responses.
- **15:07:12–15:08:16:** Requests failed while Fargate provisioned and started a replacement, including application initialization and Service Connect registration.
- **15:08:17:** The probe received its first successful HTTP 200 response.

### Findings

- A desired count of one is a single point of failure: any task termination removes all backend capacity until replacement becomes ready.
- Startup work, including running Alembic migrations in the container startup command, contributes to replacement latency. It should be evaluated as part of the recovery path and scale-out behavior.
- During backend unavailability, Nginx or Envoy can return a fast 503 without executing FastAPI or reaching PostgreSQL. Consequently, backend request-duration metrics alone can show deceptively low latency and may omit requests that never reach the instrumented process.

## Exercise 2 — Broken deployment and ineffective rollback protection

### Goal and method

Check whether the ECS deployment circuit breaker and rollback configuration protected traffic when a new backend revision crashed at startup. The replacement revision used a command that printed a game-day marker and exited with status 1.

### Timeline

- **16:19:13 UTC, Dec 22:** Revision `:11` was deployed while revision `:10` was healthy.
- **16:19–16:26:** ECS launched tasks for `:11`. The notes report no container-level health check and a bake time of zero. ECS treated a task that reached `RUNNING` as healthy long enough to stop the previous task; the new process then exited.
- **16:26:22–16:26:40:** The probe returned HTTP 503; service inspection showed no running task for the primary deployment.
- **16:27–16:29:** An operator initiated rollback to revision `:10`.
- **16:30:23–16:30:35:** Requests continued to fail while the restored revision started.
- **16:30:37:** The probe returned steady HTTP 200 responses again.

### Root cause

The backend was reached through Nginx and Service Connect rather than registered directly as an ALB target. With no container health check providing an application readiness signal, ECS lacked evidence that the backend could serve requests. A zero-minute bake period also provided no soak time to establish that the new task remained healthy. The deployment circuit breaker therefore did not preserve the working revision in this scenario.

### Impact and lesson

The healthy task was removed before the replacement had demonstrated useful application health, producing an outage and requiring manual rollback. Deployment health must reflect application readiness and continued stability, not just a transient transition to `RUNNING`.

### Before and after

| | Before — observed in the exercise | After — remediation design and target |
|---|---|---|
| Readiness signal | No backend container health check was configured, so ECS had no application-level signal that the task could serve requests. | Add a container health check against a lightweight backend readiness endpoint. It should report healthy only after the process is accepting requests and the dependencies required to serve them are ready. |
| Deployment capacity | The service ran one desired backend task. Replacing it left no spare backend capacity if the new revision failed. | Run at least two healthy backend tasks during deployments and configure rolling deployment capacity to start a replacement before stopping an old task (for example, `minimumHealthyPercent = 100` and `maximumPercent = 200`, subject to available capacity and cost). |
| Failure handling | The crashing revision briefly reached `RUNNING`; ECS stopped the healthy revision before detecting the failure. Manual rollback was required, with more than four minutes of observed errors. | Let ECS evaluate the container health signal and circuit breaker before draining old tasks; use a soak period where supported by the deployment strategy. A failed revision should be rolled back while healthy capacity continues serving. |
| Expected user impact | A measurable outage occurred during the failed rollout and recovery. | Target near-zero user-visible downtime for a failed rollout. This is a design goal, not a result measured in the recorded exercise; validate it with the same one-second probe and a repeat crash deployment before claiming an achieved result. |

The repository’s Terraform currently defines a desired backend count of one and does not declare a backend container health check. The “after” column is therefore a concrete remediation plan, not a claim that these changes have already been deployed or re-tested.

## Exercise 3 — 5xx alerting and SNS delivery

### Goal and method

Measure end-to-end delay from an intentionally sustained backend outage to CloudWatch alarm state and SNS email delivery. The backend desired count was set to zero while a one-second probe monitored the API.

### Timeline

- **16:37:10–16:37:21 UTC, Dec 23:** The endpoint returned HTTP 200.
- **16:37:22:** The probe recorded the start of continuous 503 responses.
- **Around 16:39 UTC:** An SNS alarm email was delivered. The recorded estimate from onset to email was about 1 minute 38 seconds, rounded to the email's displayed minute.
- **16:39:02:** The probe returned steady HTTP 200 responses; the outage window was about 100 seconds.
- **16:39:11:** A command to set desired count back to one was issued. Service inspection already showed desired and running counts of one, so recovery had begun before that command.

### Finding

The CloudWatch-to-SNS email path delivered a real alert during this exercise. The observed approximately 1.5–2 minute delivery time is a measurement from this run, not a guaranteed alert latency. Alarm evaluation periods, datapoint configuration, metric publication, and email delivery all affect the end-to-end time.

### Screenshot evidence

Place a redacted screenshot at `docs/images/sns-alert-email.png` to show the alert email. Remove personal addresses, AWS account details, message IDs, and other identifiers before publishing.

## Exercise 4 — Database security-group change and connection-pool masking

### Goal and method

Simulate a database network partition by revoking the RDS security-group ingress rule for TCP 5432 without stopping the database. After observing traffic, a forced backend deployment caused new database connections to be opened.

### Timeline

- **16:47:44 UTC, Dec 23:** The inbound PostgreSQL rule was revoked.
- **16:47:44–16:50:06:** HTTP traffic continued to return 200.
- **16:50:06:** A forced backend deployment was triggered to require fresh TCP connections.
- **16:51:36–16:51:37:** Last steady HTTP 200 responses before task cutover.
- **16:51:38–16:51:54:** HTTP responses flapped between 200 and 503 as tasks changed over.
- **16:51:55–16:54:57:** Sustained HTTP 503 responses.
- **16:53:34:** Backend logs recorded a SQLAlchemy / psycopg2 `OperationalError` with a connection timeout to the RDS endpoint on port 5432.
- **16:54:59:** The probe returned steady HTTP 200 after the database ingress rule was restored.

### Root cause and interpretation

Revoking the rule did not immediately interrupt established pooled TCP connections. Existing SQLAlchemy connections continued to work, so the rule change was initially masked. Once task replacement required new TCP handshakes, connections timed out and API requests failed. This made the access-control change a latent failure that became visible during connection churn.

Security groups are stateful, and connection tracking can permit established flows to persist after a rule change. Connection pooling further delays the moment at which an application must establish a new flow. The timing in this exercise demonstrates the combined behavior observed here; it should not be generalized as a fixed AWS timing guarantee.

The alarm remained `OK` at a mid-outage check because its configured threshold required at least five qualifying 5xx datapoints, while the reported datapoint at that evaluation was `1.0`. This points to a mismatch between the intended outage signal and the selected metric/statistic/threshold configuration, and should be addressed before relying on that alarm for this failure mode.

## Cross-exercise lessons

1. **A running task is not necessarily a ready service.** Add meaningful container health checks and verify the application path before allowing an old revision to drain.
2. **A single task cannot provide task-level availability during replacement.** Multiple healthy tasks can reduce this gap, though they do not replace health checks or deployment validation.
3. **Telemetry boundaries matter.** ALB or proxy 5xxs can occur outside the backend instrumentation boundary. Pair application metrics with edge-level request and target-health signals.
4. **Latency needs availability context.** A quickly rejected request is still an error; show error rate and successful-request latency together.
5. **Pooled connections can hide network changes.** Monitor connection establishment failures and validate fresh connectivity, not only successful use of existing sessions.
6. **Alert thresholds need failure-mode validation.** Compare alarm behavior with the probe and expected outage signal, including the metric statistic and number of datapoints required.

## Follow-up actions

| Priority | Action | Reason / validation |
|---|---|---|
| High | Add a backend container health check that exercises a readiness endpoint and required dependencies appropriate to startup. | Ensure ECS does not regard a process that exits or cannot serve as ready. Test a crashing revision and verify the healthy revision remains available or rollback occurs. |
| High | Review deployment minimum/maximum healthy percentages and bake/soak behavior for the backend service. | Confirm a new revision stays healthy before old capacity is removed. Repeat the broken-deployment exercise. |
| High | Rework the ALB 5xx alarm metric, statistic, threshold, and evaluation windows. | The database partition produced sustained 503s while the alarm remained OK at a mid-outage check. Replay the outage and compare alarm state to one-second probes. |
| High | Include edge-level 5xx and target-health signals in availability dashboards and alerting. | Capture proxy/ALB failures that do not create backend OTel spans. |
| Medium | Track fresh database connection attempts, pool checkout/connect failures, and timeout rates. | Surface a masked network partition before pooled sessions expire or tasks recycle. |
| Medium | Add a synthetic check that opens a fresh database connection, or an equivalent safe readiness signal. | Verify current connectivity rather than only reusing an established connection. |
| Medium | Review whether schema migrations should run in every application task startup. | Reduce cold-start work and avoid concurrent migration behavior during scaling or replacement. |
| Medium | Preserve a redacted SNS email screenshot and relevant alarm history with the repository. | Make alert-delivery evidence reviewable without publishing private identifiers. |

These are recommended follow-ups from the recorded findings; the report does not claim they were all implemented.

## SLO and error-budget context

The project documents a 99.5% availability objective over a 30-day rolling window, corresponding to a 0.5% request error budget. The fast-burn policy uses a 14.4× burn rate with 1-hour and 5-minute windows; the slow-burn policy uses 6× with 6-hour and 30-minute windows. See [observability and SLOs](observability-and-slo.md) and the [error-budget policy](error-budget-policy.md) for query definitions, caveats, and response actions.

The exercise durations are individual observations. They are not enough to claim SLO attainment or failure across a full 30-day period.

## Teardown and evidence handling

The AWS infrastructure was destroyed after the exercises, and the notes report verification that ECS, RDS, and ELBv2 resources were absent. The detailed attachment included account numbers, ARNs, resource IDs, hostnames, and an email address; those identifiers are omitted here for public sharing. Retain full incident evidence privately and publish only redacted screenshots or excerpts.
