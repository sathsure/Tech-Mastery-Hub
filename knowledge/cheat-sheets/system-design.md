# System Design — Cheat Sheet

> **In one line:** sketch how a big system works — its parts, how data flows, and how it handles lots of users and failures. Interviewers care about your reasoning and trade-offs.

## Requirements, APIs and high-level design

1. **Requirements** — what must it do? How many users? How fast? Can data be slightly stale?
2. **Estimates** — requests per second, storage, bandwidth.
3. **API & data** — the main endpoints and tables.
4. **High-level design** — draw the boxes: client → load balancer → services → cache → database → queue.
5. **Deep dive** — the hardest part: scaling, bottlenecks, failures.
6. **Wrap up** — trade-offs, monitoring, what you'd improve.

> **Example** For a ticket service, clarify peak demand and whether users may hold seats. Design the reservation rule before adding a cache.

## Estimating capacity

Divide requests per day by 86,400 to get average requests per second. Estimate peaks separately using expected traffic patterns and measured bursts.

> **Example** With 864,000 daily requests the average is 10 per second. If the busiest minute has 6,000 requests, design for at least 100 per second during that minute.

## Load balancers, services and storage

- **Load balancer** — spreads traffic across servers and skips unhealthy ones.
- **CDN** — serves images/videos/files from near the user.
- **Cache (Redis)** — keeps hot data in memory.
- **SQL database** — relationships and transactions.
- **NoSQL database** — huge scale, flexible data, simple lookups.
- **Message queue (Kafka/SQS)** — do slow work later, smooth spikes.
- **Object storage (S3)** — files and media.
- **Search engine (Elasticsearch)** — full-text search.
- **API gateway** — auth, rate limits, routing.

> **Example** A load balancer sends a photo upload to one available instance. The instance writes to shared storage so any replica can retrieve it later.

## Scaling reads and writes

- **Vertical** — a bigger machine. **Horizontal** — more machines (needs stateless servers).
- **Read replicas** — copies of the DB for reads.
- **Sharding** — split data across DBs by a key (e.g. user id).
- **Caching** at every level.
- **Async** — put slow work on a queue.
- **Rate limiting** — token bucket or sliding window per user.

> **Example** A read replica can offload reports from the main database. It does little to reduce a queue of writes to the same row.

## Consistency and availability

- **CAP** — during a network split, choose **consistency** (everyone sees the same data) or **availability** (always answer). Banking → consistency; likes/feeds → availability.
- **Strong vs eventual consistency**.
- **SQL vs NoSQL**, **sync vs async**, **latency vs cost**.

> **Example** A social feed may show an older count for a moment. A seat reservation needs an authoritative check before promising the seat.

## Handling partial failure

No single point of failure · copies across zones · health checks and failover · timeouts and retries · circuit breakers · idempotency keys · backups.

> **Example** If the email provider fails after payment, queue the receipt for retry. The customer should still see a successful purchase.

## Common design problems

- **URL shortener** — generate a short id (base62); key-value store; cache popular links.
- **Rate limiter** — token bucket in Redis per user; return 429.
- **News feed** — pre-build feeds when someone posts; for celebrities, build at read time.
- **Chat app** — WebSockets; store messages; deliver when the user comes online.
- **Notification system** — queues per channel (email/SMS/push), retries, user preferences.
- **Video streaming** — upload → convert to several qualities → serve via CDN.
- **File sync (Dropbox)** — split files into chunks; upload only changed chunks.
- **Ride sharing** — drivers send locations; find nearby ones with geohashing.
- **Payment system** — idempotency keys, a ledger, reconciliation.

> **Example** For a URL shortener, estimate the ratio of redirects to new links. A read-heavy service benefits from caching popular destinations.

## Distributed coordination

- **Consistent hashing** — adding a server moves only a small part of the keys.
- **Replication** — leader–follower copies.
- **Leader election** — Raft (etcd, ZooKeeper).
- **Bloom filter** — quickly says "definitely not present" using little memory.

> **Example** A scheduled billing job runs on several servers. Coordinate ownership and enforce a unique invoice key to make retries safe.
