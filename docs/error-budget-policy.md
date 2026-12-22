# Error Budget Policy — `opd-backend`

**Service:** `opd-backend` (FastAPI EHR/OPD Backend)  
**SLO Target:** `99.5%` availability over a 30-day rolling window  
**Error Budget:** `0.5%` of total requests (~216 minutes / 3.6 hours per 30 days)  
**Telemetry Stack:** OpenTelemetry → Local OTel Collector → Grafana Cloud (Prometheus, Tempo, Loki)

> **Data Retention Caveat:** Grafana Cloud's free tier retains metrics for 14 days. Error budget queries configured with a `[30d]` window evaluate against the maximum available retained data until moved to longer-term storage.

## Policy Thresholds & Actions

| Condition | Status | Action |
|---|---|---|
| **Budget > 25% remaining** | Healthy | Normal feature releases and deploys. |
| **Budget 0%–25% remaining** | Caution | Require extra load/smoke testing before merges; prioritize reliability fixes. |
| **Budget exhausted (≤ 0%)** | Frozen | Freeze non-critical feature deploys; focus exclusively on root-cause fixes and postmortem action items until the rolling budget recovers. |
| **Fast burn alert firing (7.2% 5xx)** | Page (Critical) | Roll back the latest deploy immediately; open an incident and write a blameless postmortem. |
| **Slow burn alert firing (3.0% 5xx)** | Ticket (Warning) | Investigate during working hours; inspect DB connections, logs, and distributed traces. |

## Escalation & Recovery

1. **Rollback first:** If a fast-burn alert coincides with a recent deployment, revert via ECS deployment circuit breaker or rollback to the previous task definition before debugging.
2. **Evidence collection:** Capture Tempo trace IDs, Loki logs, and CloudWatch/Grafana metrics during the incident window.
3. **Postmortem:** For any fast-burn page or budget exhaustion event, document detection time (MTTD), recovery time (MTTR), root cause, and preventative action items.
4. **Unfreezing:** Feature deploys resume once the rolling error budget recovers above `0%` and all high-priority postmortem action items are tracked or resolved.