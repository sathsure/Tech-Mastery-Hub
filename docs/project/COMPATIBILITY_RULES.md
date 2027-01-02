# Compatibility rules

The [stage guard](../../ai/web/studio/fit.js), [flow resolver](../../ai/web/studio/flow.js) and [advanced experiment rules](../../ai/web/lab/catalog.js) apply to their own modeled slots. A plausible alternative is conditional on compatible neighbors and configuration. Missing evidence stays unknown.

| Change | Modeled consequence |
| --- | --- |
| Angular → React or Vue | Replace the Angular-specific HTTP library with browser Fetch and adapt the request and Promise handling. Restore returns to HttpClient. Preserve direct socket routes. |
| Spring Boot → NestJS with local Hibernate or HikariCP | Block and explain JVM requirements. Use a matching runtime or put the JVM tier behind a service boundary. |
| ORM → JDBC template or jOOQ | Change binding and row mapping while retaining a driver and pool. |
| Kafka ↔ RabbitMQ, SQS or Pulsar | Reconfigure producer and consumer protocols and delivery direction. Separate queues are needed for fan-out. The Pulsar model shows application demand with possible prefetch. |
| Database substitution | Guard configured proxy, binlog and replica assumptions. Port dialect, driver and migrations. |
| Redis → Memcached | Use key-value commands only in modeled roles. Exclude the Pub/Sub and semantic vector cases. |
| Qdrant ↔ Milvus ↔ Pinecone | Rebuild indexes and verify dimensions, distance and recall. Managed internals are identified as unverified. |
| Jaeger ↔ Tempo | Change trace destination and dashboard source. Prometheus stores metrics and Grafana queries them. OTLP carries data and has no storage. |
| Splunk, Elasticsearch, ELK, Loki, Datadog | Switch a signal destination with its corresponding processing and query requirements. Platform overlap is scoped to the selected signal. |
| Beats, Fluent Bit, Vector, Fluentd, Logstash, Kibana, Grafana | Compare file shipping, transformation and dashboard roles. Check the selected receiver protocol. The file collection example is separate from OTLP ingestion. |
| REST → XML | Invalid contract replacement. Replace JSON as a representation or migrate the contract to SOAP with XML. |

A swap does not estimate package installation effort or recalculate vendor latency from real measurements. Full independent suitability, risk and evidence scoring remains pending.
