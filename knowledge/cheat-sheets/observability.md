# Observability & SRE — Cheat Sheet

> **In one line:** collect enough signals from running systems to know *when* something breaks and figure out *why*.

## Logs, metrics and traces

- **Logs** — text records of events ("payment failed for order 991").
- **Metrics** — numbers over time (requests/sec, error %, latency).
- **Traces** — the path of one request through every service.
- **OpenTelemetry (OTel)** — one standard way to collect all three.
- Tools: Prometheus + Grafana (metrics), ELK / Loki (logs), Jaeger / Tempo (traces), Datadog / New Relic (all-in-one).

> **Example** A latency chart shows a spike. A trace locates the delay in shipping. Logs for that request reveal a timeout.

## Structured logging

- **Structured** (JSON), with a level, time, service name and **trace id**.
- Levels: ERROR (needs action), WARN, INFO (business events), DEBUG (off in production).
- Never log passwords, tokens or personal data.

```json
{"level":"ERROR","service":"payments","traceId":"4bf92f","msg":"card declined","orderId":991}
```

> **Example** Give each request a correlation ID and record the outcome. A support engineer can follow one failure across several services without logging customer secrets.

## Latency, traffic, errors and saturation

- **Four golden signals** — **latency**, **traffic**, **errors**, **saturation** (how full the system is).
- **RED** (for services) — Rate, Errors, Duration.
- **USE** (for machines) — Utilization, Saturation, Errors.
- Use **percentiles** (p95, p99), not averages — averages hide slow users.

> **Example** Averages look stable while the slowest requests take seconds. Inspect p95 and p99 latency alongside traffic and queue depth.

## Distributed traces

- **Trace** — one whole request. **Span** — one step in it (a DB call, an HTTP call).
- The trace id is passed between services in a header.

> **Example** A request takes 900 ms. The inventory span accounts for 740 ms. Investigate its dependencies before changing the browser.

## SLIs, SLOs and error budgets

- **SLI** — what you measure: "% of requests faster than 300 ms".
- **SLO** — your target: "99.9% over 30 days".
- **SLA** — a promise to customers, with penalties (looser than the SLO).
- **Error budget** — the failure you're allowed: 99.9% → about **43 minutes a month**. Budget left → ship features. Budget used → fix reliability.

| Target | Downtime per month |
|---|---|
| 99% | ~7.3 hours |
| 99.9% | ~43 minutes |
| 99.99% | ~4.4 minutes |

> **Example** A 99.9% success target over 100,000 eligible requests allows 100 failures during the measurement window.

## Actionable alerts

- Alert on what users feel (errors, slowness, SLO burn), not every CPU spike.
- Every alert needs an action and a **runbook**.

> **Example** Page the on-call engineer when customers cannot pay. Collect a short, harmless CPU spike for later analysis.

## Incident response

1. Detect → 2. Set severity → 3. Assign an incident commander → 4. **Fix the impact first** (rollback, failover) → 5. Find the root cause → 6. **Blameless postmortem** with action items.
- **MTTD** — time to detect. **MTTR** — time to recover.

> **Example** An error spike follows a release. Restore service, verify recovery and record a test that would catch the regression earlier.
