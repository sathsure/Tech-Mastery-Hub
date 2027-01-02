// Synthetic scenario inputs. Timings are illustrative and do not measure the named products.
export const STAGE_GROUPS = [
  { label: 'Scale & Traffic', stages: [1, 2, 3] },
  { label: 'Speed & Data', stages: [5, 6, 11] },
  { label: 'Comms & Security', stages: [4, 9, 10] },
  { label: 'Resilience & AI', stages: [7, 8, 12] }
];

export const STAGE_SUMMARIES = {
  1:  { short: 'Basic App (100 Users)', happyMs: 28, altMs: 64 },
  2:  { short: 'Load Balancers & Scaling (10K)', happyMs: 24, altMs: 46 },
  3:  { short: 'Dynamic Spikes (1K ↔ 1M)', happyMs: 19, altMs: 34 },
  4:  { short: 'Microservices Communication', happyMs: 22, altMs: 68 },
  5:  { short: 'Fast Loading (<50ms)', happyMs: 4, altMs: 32 },
  6:  { short: '1M UI Records', happyMs: 18, altMs: 145 },
  7:  { short: 'FinTech Faults & Resilience', happyMs: 26, altMs: 84 },
  8:  { short: 'Global Users (Multi-Region)', happyMs: 22, altMs: 142 },
  9:  { short: 'Zero-Trust Auth & BFF', happyMs: 14, altMs: 38 },
  10: { short: 'Real-Time Live Updates (50K)', happyMs: 6, altMs: 195 },
  11: { short: 'Heavy Search & Analytics (10M)', happyMs: 16, altMs: 290 },
  12: { short: 'Enterprise AI / RAG Assistant', happyMs: 140, altMs: 480 }
};

export function stageConfig(stage, path = 'happy', cacheMode = 'hit', change = false) {
  const obsNodes = [
    { id:'otel', x:460, y:635 },
    { id:'jaeger', x:900, y:635 },
    { id:'prom', x:1225, y:635 },
    { id:'splunk', x:1550, y:635 }
  ];

  const stages = {
    1: {
      title: 'Stage 1/12 · Basic App (100 Users)',
      happy: {
        ms: 28,
        pattern: 'Modular 3-Tier Monolith',
        kpi: '28ms · 100/s · 200 OK',
        probSol: 'For 100 steady users, a warm Modular 3-Tier Monolith (Angular → Spring Boot → Hibernate/JDBC → MariaDB) delivers 28ms latency with zero cold starts or distributed overhead.',
        dsList: [
          '<strong>Angular</strong> → Component &amp; DOM Tree',
          '<strong>HikariCP</strong> → Lock-free ConcurrentBag Pool',
          '<strong>MariaDB</strong> → B+ Tree Clustered Index'
        ],
        nodes: [
          { id:'angular', x:40, y:235 }, { id:'httpclient', x:280, y:235 }, { id:'nginx', x:520, y:235 },
          { id:'spring', x:770, y:235 }, { id:'hibernate', x:1025, y:235 }, { id:'hikari', x:1280, y:235 }, { id:'mariadb', x:1535, y:235 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'RxJS Call', pay:'orderService.getOrder(123)' },
          { from:'httpclient', to:'nginx', mode:'sync', proto:'HTTPS/JSON', pay:'GET /api/orders/123\ntraceparent: 00-4bf92f...' },
          { from:'nginx', to:'spring', mode:'sync', proto:'Reverse Proxy', pay:'proxy_pass http://spring:8080 (warm JVM)' },
          { from:'spring', to:'hibernate', mode:'sync', proto:'JPA Entity', pay:'orderRepository.findById(123L)' },
          { from:'hibernate', to:'hikari', mode:'sync', proto:'JDBC API', pay:'Borrow warm TCP socket (1ms)' },
          { from:'hikari', to:'mariadb', mode:'sync', proto:'TCP / SQL', pay:'SELECT * FROM orders WHERE id = 123;' },
          { from:'mariadb', to:'angular', mode:'res', proto:'200 OK (28ms)', pay:'{"id":123,"status":"CONFIRMED"}' }
        ]
      },
      alternate: {
        ms: 64,
        pattern: 'Serverless Lambda + RDS Proxy',
        kpi: '64ms · Cold-Start Overhead',
        probSol: 'Running a small app on AWS Lambda + RDS Proxy saves idle compute cost, but adds JVM cold-start and proxy hops (64ms vs 28ms warm monolith).',
        dsList: [
          '<strong>AWS Lambda</strong> → Ephemeral Firecracker MicroVM',
          '<strong>RDS Proxy</strong> → Multiplexed Connection Pool'
        ],
        nodes: [
          { id:'angular', x:40, y:235 }, { id:'httpclient', x:290, y:235 }, { id:'kong', x:555, y:235 },
          { id:'lambda', x:845, y:235 }, { id:'rdsproxy', x:1145, y:235 }, { id:'mariadb', x:1445, y:235 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'RxJS Call', pay:'orderService.getOrder(123)' },
          { from:'httpclient', to:'kong', mode:'sync', proto:'API Gateway', pay:'GET /api/orders/123' },
          { from:'kong', to:'lambda', mode:'sync', proto:'Invoke (Cold)', pay:'Spin up MicroVM + JVM init (+26ms)' },
          { from:'lambda', to:'rdsproxy', mode:'sync', proto:'Pool Borrow', pay:'Borrow warm DB connection via RDS Proxy' },
          { from:'rdsproxy', to:'mariadb', mode:'sync', proto:'SQL', pay:'SELECT * FROM orders WHERE id = 123;' },
          { from:'mariadb', to:'angular', mode:'res', proto:'200 OK (64ms)', pay:'Less idle compute, with continuing database and proxy costs' }
        ]
      }
    },

    2: {
      title: 'Stage 2/12 · Load Balancers & Scaling (10K)',
      happy: {
        ms: 24,
        pattern: 'NGINX Least-Conn LB + Read/Write Split',
        kpi: '24ms · 10K/s · 200 OK',
        probSol: 'NGINX Least-Conn balances 10K RPS across stateless Pod A & Pod B into MariaDB Read Replica (24ms). Faulting Pod A fails over cleanly to Pod B; faulting both returns HTTP 503.',
        dsList: [
          '<strong>NGINX</strong> → Active connection counters (auto-failover if 1 pod dies)',
          '<strong>MariaDB Replica</strong> → Async Binlog Stream + Read-Only B+ Tree'
        ],
        nodes: [
          { id:'angular', x:35, y:235 }, { id:'httpclient', x:265, y:235 }, { id:'nginx', x:505, y:235 },
          { id:'podA', x:805, y:125 }, { id:'podB', x:805, y:345 },
          { id:'hikari', x:1110, y:235 }, { id:'replica', x:1410, y:135 }, { id:'mariadb', x:1410, y:355, bypassed:true }
        ],
        lbFailover: { lb:'nginx', pods:['podA','podB'], next:'hikari' },
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'GET /orders', pay:'10K concurrent read requests' },
          { from:'httpclient', to:'nginx', mode:'sync', proto:'HTTPS/2', pay:'NGINX Least-Conn Load Balancer' },
          { from:'nginx', to:'podA', mode:'sync', proto:'Least-Conn #1', pay:'Balanced to Pod A' },
          { from:'nginx', to:'podB', mode:'sync', proto:'Least-Conn #2', pay:'Balanced to Pod B' },
          { from:'podA', to:'hikari', mode:'sync', proto:'RO Pool', pay:'@Transactional(readOnly = true)' },
          { from:'podB', to:'hikari', mode:'sync', proto:'RO Pool', pay:'@Transactional(readOnly = true)' },
          { from:'hikari', to:'replica', mode:'sync', proto:'SELECT (Read)', pay:'Read Replica serves 100% of GETs' },
          { from:'replica', to:'angular', mode:'res', proto:'200 OK (24ms)', pay:'Primary untouched by GET traffic!' }
        ],
        dormantEdges: [
          { from:'mariadb', to:'replica', proto:'Async Binlog Sync (Background)', pay:'Primary replicates writes asynchronously to Read Replica (3ms lag)' }
        ]
      },
      alternate: {
        ms: 46,
        pattern: 'Sticky Sessions + Vertical Single-DB Scale',
        kpi: '46ms · Vertical Ceiling',
        probSol: 'Sticky sessions pin users to a single vertically scaled Spring Boot box and single MariaDB instance (46ms) — simpler, but hits CPU/connection ceiling under load.',
        dsList: [
          '<strong>Envoy Proxy</strong> → Sticky Cookie Hash Ring',
          '<strong>ProxySQL</strong> → External Connection Multiplexing Table'
        ],
        nodes: [
          { id:'angular', x:40, y:235 }, { id:'httpclient', x:290, y:235 }, { id:'envoy', x:555, y:235 },
          { id:'spring', x:845, y:235 }, { id:'proxysql', x:1145, y:235 }, { id:'mariadb', x:1445, y:235 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'GET /orders', pay:'10K RPS' },
          { from:'httpclient', to:'envoy', mode:'sync', proto:'Sticky Cookie', pay:'Pins session to single 16-vCPU box' },
          { from:'envoy', to:'spring', mode:'sync', proto:'Vertical Box', pay:'Vertically scaled Spring Boot' },
          { from:'spring', to:'proxysql', mode:'sync', proto:'Multiplex', pay:'ProxySQL pools 5,000 → 100 DB threads' },
          { from:'proxysql', to:'mariadb', mode:'sync', proto:'Single DB', pay:'Primary handles both reads & writes' },
          { from:'mariadb', to:'angular', mode:'res', proto:'200 OK (46ms)', pay:'No read replica; single point of contention' }
        ]
      }
    },

    3: {
      title: 'Stage 3/12 · Dynamic Spikes (1K ↔ 1M)',
      happy: {
        ms: 19,
        pattern: 'CloudFront + Kong + HPA + Kafka (Consumer PULL)',
        kpi: '19ms Ack · 1M/s · 202 Accepted',
        probSol: 'CloudFront CDN & Kong Rate Limiter shield Auto-Scaling HPA Pods; Spring Boot PUBLISHes (■) to Kafka for a 19ms 202 Accepted ack while Order Consumer PULLs (◀) safely into MariaDB.',
        dsList: [
          '<strong>Kong</strong> → Token Bucket Rate Limiter',
          '<strong>Apache Kafka</strong> → Append-Only Partition Log + Consumer Offset Map'
        ],
        nodes: [
          { id:'angular', x:25, y:235 }, { id:'cdn', x:240, y:235 }, { id:'kong', x:460, y:235 },
          { id:'hpa', x:695, y:235 }, { id:'kafka', x:985, y:235 }, { id:'consumer', x:1310, y:235 }, { id:'mariadb', x:1600, y:235 }
        ],
        edges: [
          { from:'angular', to:'cdn', mode:'sync', proto:'POST /orders', pay:'Flash Sale 1M Spike' },
          { from:'cdn', to:'kong', mode:'sync', proto:'Edge Forward', pay:'Static assets cached at Edge; API routed' },
          { from:'kong', to:'hpa', mode:'sync', proto:'Token Bucket', pay:'Rate-limited → Elastic HPA 2↔12 Pods' },
          { from:'hpa', to:'kafka', mode:'publish', proto:'■ PUBLISH (produce)', pay:'producer.send("orders", payload)\nAppends to partition log (3ms)' },
          { from:'kafka', to:'angular', mode:'res', proto:'202 Accepted (19ms)', pay:'{"status":"QUEUED","orderId":991}' },
          { from:'kafka', to:'consumer', mode:'broker_out', brokerId:'kafka', proto:'◀ CONSUMER PULL (poll offset)', pay:'Consumer actively polls Kafka broker at its own pace using committed partition offset.' },
          { from:'consumer', to:'mariadb', mode:'sync', proto:'Batch SQL', pay:'Steady 500 rows/tx write to MariaDB' }
        ]
      },
      alternate: {
        ms: 34,
        pattern: 'Kong + HPA + RabbitMQ (Broker PUSH)',
        kpi: '34ms Ack · AMQP Broker PUSH',
        probSol: 'Spring Boot PUBLISHes (■ basic.publish) to RabbitMQ (34ms), and RabbitMQ proactively PUSHes (⚡ basic.deliver) frames to Worker Service over persistent AMQP channels.',
        dsList: [
          '<strong>RabbitMQ</strong> → FIFO Priority Queue + Topic Exchange Routing Trie'
        ],
        nodes: [
          { id:'angular', x:25, y:235 }, { id:'cdn', x:240, y:235 }, { id:'kong', x:460, y:235 },
          { id:'hpa', x:695, y:235 }, { id:'rabbitmq', x:985, y:235 }, { id:'consumer', x:1310, y:235 }, { id:'mariadb', x:1600, y:235 }
        ],
        edges: [
          { from:'angular', to:'cdn', mode:'sync', proto:'POST /orders', pay:'Flash Sale Spike' },
          { from:'cdn', to:'kong', mode:'sync', proto:'Edge Forward', pay:'Routed to Kong' },
          { from:'kong', to:'hpa', mode:'sync', proto:'Token Bucket', pay:'Elastic Spring Boot Pods' },
          { from:'hpa', to:'rabbitmq', mode:'publish', proto:'■ PUBLISH (basic.publish)', pay:'channel.basicPublish("orders.ex", msg)' },
          { from:'rabbitmq', to:'angular', mode:'res', proto:'202 Accepted (34ms)', pay:'{"status":"QUEUED","broker":"RabbitMQ"}' },
          { from:'rabbitmq', to:'consumer', mode:'broker_out', brokerId:'rabbitmq', proto:'⚡ BROKER PUSH (basic.deliver) ▶', pay:'Broker initiates delivery over persistent AMQP TCP channel; consumer passively receives pushed frames up to prefetch limit.' },
          { from:'consumer', to:'mariadb', mode:'sync', proto:'SQL Insert', pay:'Persist order row cleanly' }
        ]
      }
    },

    4: {
      title: 'Stage 4/12 · Microservices Communication',
      happy: {
        ms: 22,
        pattern: 'Decoupled Kafka Event Bus (Consumer PULL)',
        kpi: '22ms · Decoupled · 201 Created',
        probSol: 'Order Service PUBLISHes (■) to Kafka Event Bus and returns 201 Created in 22ms while Payment & Inventory microservices PULL (◀) independently without blocking checkout.',
        dsList: [
          '<strong>Kong</strong> → Radix Tree L7 Microservice Router',
          '<strong>Apache Kafka</strong> → Partitioned Commit Log (Independent Consumer Groups)'
        ],
        nodes: [
          { id:'angular', x:30, y:235 }, { id:'httpclient', x:250, y:235 }, { id:'kong', x:480, y:235 },
          { id:'ordersvc', x:730, y:235 }, { id:'kafka', x:1045, y:235 },
          { id:'paymentsvc', x:1425, y:125 }, { id:'inventorysvc', x:1425, y:345 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'POST /checkout', pay:'Place order #441' },
          { from:'httpclient', to:'kong', mode:'sync', proto:'HTTPS/JSON', pay:'JWT verified at Gateway' },
          { from:'kong', to:'ordersvc', mode:'sync', proto:'Route', pay:'Forward to Order Service' },
          { from:'ordersvc', to:'kafka', mode:'publish', proto:'■ PUBLISH (produce)', pay:'Topic: order.placed (partition 2)' },
          { from:'ordersvc', to:'angular', mode:'res', proto:'201 Created (22ms)', pay:'Decoupled from Payment & Inventory!' },
          { from:'kafka', to:'paymentsvc', mode:'broker_out', brokerId:'kafka', proto:'◀ CONSUMER PULL (poll offset)', pay:'Payment group actively polls Kafka offset.' },
          { from:'kafka', to:'inventorysvc', mode:'broker_out', brokerId:'kafka', proto:'◀ CONSUMER PULL (poll offset)', pay:'Inventory group actively polls Kafka offset.' }
        ]
      },
      alternate: {
        ms: 68,
        pattern: 'Synchronous REST Chain (Coupled)',
        kpi: '68ms · Cascading Latency',
        probSol: 'Order Service calls Payment Service then Inventory Service synchronously over REST — latencies add up (68ms) and any single downstream fault blocks checkout.',
        dsList: [
          '<strong>Order Service</strong> → Blocking HTTP Thread Pool'
        ],
        nodes: [
          { id:'angular', x:30, y:235 }, { id:'httpclient', x:250, y:235 }, { id:'kong', x:480, y:235 },
          { id:'ordersvc', x:730, y:235 }, { id:'paymentsvc', x:1045, y:235 }, { id:'inventorysvc', x:1365, y:235 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'POST /checkout', pay:'Place order #441' },
          { from:'httpclient', to:'kong', mode:'sync', proto:'HTTPS/JSON', pay:'Route to Order Service' },
          { from:'kong', to:'ordersvc', mode:'sync', proto:'Sync REST', pay:'Blocks thread waiting for chain' },
          { from:'ordersvc', to:'paymentsvc', mode:'sync', proto:'Sync REST (+24ms)', pay:'POST /payments/charge' },
          { from:'paymentsvc', to:'inventorysvc', mode:'sync', proto:'Sync REST (+22ms)', pay:'POST /inventory/reserve' },
          { from:'inventorysvc', to:'angular', mode:'res', proto:'200 OK (68ms)', pay:'Tightly coupled: 3x latency & failure risk' }
        ]
      }
    },

    5: {
      title: 'Stage 5/12 · Fast Loading (<50ms)',
      happy: {
        ms: cacheMode === 'hit' ? 4 : 28,
        pattern: cacheMode === 'hit' ? 'CloudFront + Redis Cache-Aside (HIT · 4ms)' : 'CloudFront + Redis Cache-Aside (MISS → DB · 28ms)',
        kpi: cacheMode === 'hit' ? '4ms · 92% Hit · DB Bypassed' : '28ms · Miss → B+ Tree → Populate',
        probSol: cacheMode === 'hit'
          ? 'Request hits Redis in RAM (1ms) and returns in 4ms — MariaDB is completely bypassed (IDLE) with zero SQL queries executed.'
          : 'On Cache MISS, Spring Boot queries MariaDB via B+ Tree Index (14ms), populates Redis, and returns 200 OK in 28ms (still faster than uncached 32ms).',
        dsList: [
          '<strong>Redis Cache</strong> → Hash Table + LRU List (O(1) RAM lookup)',
          '<strong>MariaDB</strong> → B+ Tree Index (Fallback Only on Cache Miss)'
        ],
        nodes: [
          { id:'angular', x:35, y:235 }, { id:'cdn', x:265, y:235 }, { id:'nginx', x:505, y:235 },
          { id:'spring', x:760, y:235 }, { id:'redis', x:1095, y:125 }, { id:'mariadb', x:1095, y:365, bypassed: cacheMode === 'hit' }
        ],
        edges: cacheMode === 'hit' ? [
          { from:'angular', to:'cdn', mode:'sync', proto:'GET /order/123', pay:'Edge assets served in 1ms' },
          { from:'cdn', to:'nginx', mode:'sync', proto:'HTTP/3', pay:'GET /api/orders/123' },
          { from:'nginx', to:'spring', mode:'sync', proto:'Proxy', pay:'Cache-Aside lookup' },
          { from:'spring', to:'redis', mode:'sync', proto:'RESP GET (1ms)', pay:'GET order:123 → CACHE HIT!' },
          { from:'redis', to:'angular', mode:'res', proto:'200 OK · 4ms (HIT)', pay:'X-Cache: HIT · MariaDB completely bypassed!' }
        ] : [
          { from:'angular', to:'cdn', mode:'sync', proto:'GET /order/999', pay:'Cold key request' },
          { from:'cdn', to:'nginx', mode:'sync', proto:'HTTP/3', pay:'GET /api/orders/999' },
          { from:'nginx', to:'spring', mode:'sync', proto:'Proxy', pay:'Cache-Aside lookup' },
          { from:'spring', to:'redis', mode:'sync', proto:'RESP (MISS)', pay:'GET order:999 → (nil) Cache Miss' },
          { from:'spring', to:'mariadb', mode:'sync', proto:'B+ Tree Seek', pay:'SELECT * FROM orders WHERE id = 999 (14ms)' },
          { from:'mariadb', to:'spring', mode:'res', proto:'Row', pay:'Order 999 returned to the application' },
          { from:'spring', to:'redis', mode:'sync', proto:'SETEX 300s', pay:'Populate Redis cache for future hits' },
          { from:'redis', to:'angular', mode:'res', proto:'200 OK · 28ms (MISS)', pay:'X-Cache: MISS → Cached for next read' }
        ],
        dormantEdges: cacheMode === 'hit' ? [
          { from:'spring', to:'mariadb', proto:'Cache Miss Fallback Only (Bypassed)', pay:'No SQL query executed during Redis Cache HIT.' }
        ] : []
      },
      alternate: {
        ms: 32,
        pattern: 'Direct MariaDB Indexed Query (No Cache)',
        kpi: '32ms · Every read reaches the database',
        probSol: 'Skipping Redis simplifies consistency, but every single user read travels all the way to MariaDB (32ms vs 4ms Redis Cache HIT).',
        dsList: [
          '<strong>MariaDB</strong> → B+ Tree Clustered Index (No RAM Cache Layer)'
        ],
        nodes: [
          { id:'angular', x:35, y:235 }, { id:'httpclient', x:275, y:235 }, { id:'nginx', x:520, y:235 },
          { id:'spring', x:785, y:235 }, { id:'hikari', x:1060, y:235 }, { id:'mariadb', x:1345, y:235 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'GET /order/123', pay:'No cache layer' },
          { from:'httpclient', to:'nginx', mode:'sync', proto:'HTTP/2', pay:'Forward to Spring Boot' },
          { from:'nginx', to:'spring', mode:'sync', proto:'Proxy', pay:'Direct DB query' },
          { from:'spring', to:'hikari', mode:'sync', proto:'JDBC Pool', pay:'Borrow DB socket' },
          { from:'hikari', to:'mariadb', mode:'sync', proto:'B+ Tree Seek', pay:'SELECT * FROM orders WHERE id = 123;' },
          { from:'mariadb', to:'angular', mode:'res', proto:'200 OK · 32ms', pay:'Always hits MariaDB' }
        ]
      }
    },

    6: {
      title: 'Stage 6/12 · 1M UI Records',
      happy: {
        ms: 18,
        pattern: 'Cursor Pagination + Angular Virtual Scroll',
        kpi: '18ms · 60 FPS · 15 DOM Rows',
        probSol: 'MariaDB seeks 50 indexed rows via keyset cursor (`WHERE id > cursor LIMIT 50`) in 18ms, and Angular Virtual Scroll recycles ~15 visible DOM rows at 60 FPS.',
        dsList: [
          '<strong>Angular CDK</strong> → Sliding Window (~15 recycled DOM nodes)',
          '<strong>MariaDB</strong> → B+ Tree Range Seek (O(log N))'
        ],
        nodes: [
          { id:'angular', x:40, y:235 }, { id:'httpclient', x:295, y:235 }, { id:'nginx', x:555, y:235 },
          { id:'spring', x:825, y:235 }, { id:'mariadb', x:1120, y:235 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'Virtual Scroll', pay:'Viewport renders only ~15 DOM rows' },
          { from:'httpclient', to:'nginx', mode:'sync', proto:'?cursor=9050&limit=50', pay:'Keyset Cursor Pagination' },
          { from:'nginx', to:'spring', mode:'sync', proto:'HTTP/2', pay:'Stream 50-row slice' },
          { from:'spring', to:'mariadb', mode:'sync', proto:'B+ Tree Seek', pay:'WHERE id > 9050 ORDER BY id LIMIT 50' },
          { from:'mariadb', to:'angular', mode:'res', proto:'12 KB · 18ms (60 FPS)', pay:'50 rows returned · 48 MB Browser RAM' }
        ]
      },
      alternate: {
        ms: 145,
        pattern: 'Offset Pagination (OFFSET 500000) + Full DOM',
        kpi: '145ms · O(N) Scan · Jank',
        probSol: 'A deep OFFSET can require skipping 500,000 entries. Rendering every returned row also increases browser work.',
        dsList: [
          '<strong>MariaDB</strong> → Sequential Row Discard O(N)'
        ],
        nodes: [
          { id:'angular', x:40, y:235 }, { id:'httpclient', x:295, y:235 }, { id:'nginx', x:555, y:235 },
          { id:'spring', x:825, y:235 }, { id:'mariadb', x:1120, y:235 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'Full DOM List', pay:'Paints heavy DOM nodes' },
          { from:'httpclient', to:'nginx', mode:'sync', proto:'?page=10000', pay:'Offset-based pagination' },
          { from:'nginx', to:'spring', mode:'sync', proto:'HTTP/2', pay:'Requests deep offset page' },
          { from:'spring', to:'mariadb', mode:'sync', proto:'OFFSET 500000', pay:'Scans & discards 500,000 rows!' },
          { from:'mariadb', to:'angular', mode:'res', proto:'145ms (Slow UI)', pay:'Deep pagination degrades linearly' }
        ]
      }
    },

    7: {
      title: 'Stage 7/12 · FinTech Faults & Resilience',
      happy: {
        ms: 26,
        pattern: 'Idempotency + Resilience4j + Kafka Outbox (PULL)',
        kpi: '26ms · 0 Double-Charges',
        probSol: 'Payment Service checks Redis Idempotency, guards with Resilience4j, commits MariaDB Ledger, and PUBLISHes (■) to Kafka so Settlement PULLs (◀) after the simulated 26ms acknowledgement.',
        dsList: [
          '<strong>Resilience4j</strong> → 3-State Machine + Ring Bit Buffer',
          '<strong>Redis</strong> → Idempotency Key Set (SETNX)',
          '<strong>MariaDB</strong> holds the transactional outbox. Kafka retains the published events.'
        ],
        nodes: [
          { id:'angular', x:30, y:235 }, { id:'httpclient', x:245, y:235 }, { id:'kong', x:465, y:235 },
          { id:'paymentsvc', x:705, y:235 }, { id:'redis', x:1015, y:85 }, { id:'mariadb', x:1015, y:235 },
          { id:'kafka', x:1015, y:385 }, { id:'settlesvc', x:1415, y:385 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'POST /pay', pay:'X-Idempotency-Key: pay_991' },
          { from:'httpclient', to:'kong', mode:'sync', proto:'HTTPS/mTLS', pay:'Mutual TLS + JWT' },
          { from:'kong', to:'paymentsvc', mode:'sync', proto:'Circuit Guard', pay:'Resilience4j State: CLOSED' },
          { from:'paymentsvc', to:'redis', mode:'sync', proto:'SETNX Check', pay:'Short-lived duplicate guard. Enforce uniqueness in the ledger transaction.' },
          { from:'paymentsvc', to:'mariadb', mode:'sync', proto:'Ledger Commit', pay:'ACID Double-Entry + Outbox Row' },
          { from:'paymentsvc', to:'kafka', mode:'publish', proto:'■ PUBLISH (Outbox)', pay:'A relay publishes committed rows. Settlement deduplicates by event ID.' },
          { from:'paymentsvc', to:'angular', mode:'res', proto:'200 OK (26ms)', pay:'Zero double-charges guaranteed' },
          { from:'kafka', to:'settlesvc', mode:'broker_out', brokerId:'kafka', proto:'◀ CONSUMER PULL (poll offset)', pay:'Settlement service polls Kafka offset safely.' }
        ]
      },
      alternate: {
        ms: 84,
        pattern: 'Synchronous Two-Phase Commit (2PC Lock)',
        kpi: '84ms · Distributed Lock Wait',
        probSol: 'Holding synchronous 2PC distributed locks across Payment and Settlement databases guarantees strict atomicity, but blocks threads for 84ms and risks deadlocks.',
        dsList: [
          '<strong>2PC Coordinator</strong> → Distributed Lock Table + XA Prepare Log'
        ],
        nodes: [
          { id:'angular', x:30, y:235 }, { id:'httpclient', x:250, y:235 }, { id:'kong', x:475, y:235 },
          { id:'paymentsvc', x:720, y:235 }, { id:'twopc', x:1035, y:235 }, { id:'mariadb', x:1365, y:135 }, { id:'settlesvc', x:1365, y:345 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'POST /pay', pay:'Sync payment request' },
          { from:'httpclient', to:'kong', mode:'sync', proto:'HTTPS/mTLS', pay:'Route to Payment' },
          { from:'kong', to:'paymentsvc', mode:'sync', proto:'Start XA Tx', pay:'Begin distributed transaction' },
          { from:'paymentsvc', to:'twopc', mode:'sync', proto:'XA Prepare', pay:'Acquire locks across all participants' },
          { from:'twopc', to:'mariadb', mode:'sync', proto:'Lock Row', pay:'Hold DB lock until Phase 2' },
          { from:'twopc', to:'settlesvc', mode:'sync', proto:'Lock Ledger', pay:'Wait for remote prepare vote' },
          { from:'twopc', to:'angular', mode:'res', proto:'200 OK (84ms)', pay:'High contention under concurrent load' }
        ]
      }
    },

    8: {
      title: 'Stage 8/12 · Global Users (Multi-Region)',
      happy: {
        ms: 22,
        pattern: 'Route 53 Geo-DNS + Nearest Regional Cluster',
        kpi: '22ms Local · Active-Active',
        probSol: 'Route 53 Geo-DNS routes overseas users to the nearest Regional Cluster (AP-South / US-East) and local Active-Active Read Replica for 22ms local latency.',
        dsList: [
          '<strong>Route 53</strong> → Geo-IP Prefix Trie',
          '<strong>MariaDB Replica</strong> → Cross-Region Async Binlog Replication'
        ],
        nodes: [
          { id:'angular', x:30, y:235 }, { id:'geodns', x:265, y:235 }, { id:'cdn', x:515, y:235 },
          { id:'regionCluster', x:785, y:235 }, { id:'replica', x:1095, y:235 }, { id:'mariadb', x:1415, y:365, bypassed:true }
        ],
        edges: [
          { from:'angular', to:'geodns', mode:'sync', proto:'Geo-DNS', pay:'Resolves user to nearest region (AP-South)' },
          { from:'geodns', to:'cdn', mode:'sync', proto:'Anycast Edge', pay:'Nearest CloudFront PoP (3ms)' },
          { from:'cdn', to:'regionCluster', mode:'sync', proto:'Local RTT', pay:'AP-South K8s Cluster (8ms)' },
          { from:'regionCluster', to:'replica', mode:'sync', proto:'Local Read', pay:'Local Active-Active Read Replica (6ms)' },
          { from:'replica', to:'angular', mode:'res', proto:'200 OK (22ms)', pay:'Zero cross-ocean WAN round-trip!' }
        ],
        dormantEdges: [
          { from:'mariadb', to:'replica', proto:'Cross-Region Async Replication', pay:'Primary region replicates asynchronously to AP-South' }
        ]
      },
      alternate: {
        ms: 142,
        pattern: 'Single-Region Primary + Cross-Region WAN',
        kpi: '142ms · Trans-Oceanic RTT',
        probSol: 'Routing global users to a single US-East cluster incurs ~120ms of speed-of-light cross-ocean WAN latency on every request (142ms total).',
        dsList: [
          '<strong>NGINX</strong> → Single-Region Ingress'
        ],
        nodes: [
          { id:'angular', x:40, y:235 }, { id:'httpclient', x:300, y:235 }, { id:'nginx', x:640, y:235 },
          { id:'spring', x:940, y:235 }, { id:'mariadb', x:1250, y:235 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'GET /orders', pay:'User in Bengaluru, India' },
          { from:'httpclient', to:'nginx', mode:'sync', proto:'WAN Hop (+115ms)', pay:'Cross-ocean TCP/TLS to US-East' },
          { from:'nginx', to:'spring', mode:'sync', proto:'US-East App', pay:'Single regional cluster' },
          { from:'spring', to:'mariadb', mode:'sync', proto:'US-East DB', pay:'Single primary DB' },
          { from:'mariadb', to:'angular', mode:'res', proto:'200 OK (142ms)', pay:'High WAN latency for global users' }
        ]
      }
    },

    9: {
      title: 'Stage 9/12 · Zero-Trust Auth & BFF',
      happy: {
        ms: 14,
        pattern: 'BFF (HttpOnly Cookie) + Redis Session Store',
        kpi: '14ms · HttpOnly session ID',
        probSol: 'BFF keeps OAuth tokens out of browser JS via HttpOnly SameSite Cookies and validates sessions in Redis RAM (1ms) before forwarding to Spring Security (14ms).',
        dsList: [
          '<strong>BFF</strong> → HttpOnly Session Cookie + CSRF Token',
          '<strong>Redis</strong> → O(1) Session Hash Table'
        ],
        nodes: [
          { id:'angular', x:35, y:235 }, { id:'bff', x:290, y:235 }, { id:'redis', x:575, y:115 },
          { id:'springsec', x:575, y:325 }, { id:'ordersvc', x:905, y:235 }
        ],
        edges: [
          { from:'angular', to:'bff', mode:'sync', proto:'HttpOnly Cookie', pay:'Cookie: __Host-sid=abc\nServer set the cookie with HttpOnly, Secure, Path=/ and SameSite. Script access is restricted. Guard against CSRF separately.' },
          { from:'bff', to:'redis', mode:'sync', proto:'GET Session (1ms)', pay:'Lookup session & attach internal JWT' },
          { from:'bff', to:'springsec', mode:'sync', proto:'mTLS + JWT', pay:'Spring Security verifies RBAC locally' },
          { from:'springsec', to:'ordersvc', mode:'sync', proto:'Authorized', pay:'GET /api/orders/123' },
          { from:'ordersvc', to:'angular', mode:'res', proto:'200 OK (14ms)', pay:'Fast + instant session revocation!' }
        ]
      },
      alternate: {
        ms: 38,
        pattern: 'Browser JWT + Remote Keycloak Introspection',
        kpi: '38ms · Remote IdP Hop',
        probSol: 'Storing JWTs in the browser and introspecting them remotely against Keycloak IdP on every API request adds a network hop (38ms) and increases XSS token-theft surface.',
        dsList: [
          '<strong>Keycloak IdP</strong> → Token Revocation List'
        ],
        nodes: [
          { id:'angular', x:35, y:235 }, { id:'httpclient', x:275, y:235 }, { id:'kong', x:525, y:235 },
          { id:'keycloak', x:815, y:115 }, { id:'ordersvc', x:815, y:335 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'Bearer JWT', pay:'Authorization: Bearer eyJhbGci...' },
          { from:'httpclient', to:'kong', mode:'sync', proto:'HTTPS', pay:'Gateway extracts Bearer token' },
          { from:'kong', to:'keycloak', mode:'sync', proto:'Introspect (+18ms)', pay:'POST /oauth/introspect (remote IdP call)' },
          { from:'kong', to:'ordersvc', mode:'sync', proto:'Authorized', pay:'Forward after IdP confirmation' },
          { from:'ordersvc', to:'angular', mode:'res', proto:'200 OK (38ms)', pay:'Extra remote IdP hop on every request' }
        ]
      }
    },

    10: {
      title: 'Stage 10/12 · Real-Time Live Updates (50K)',
      happy: {
        ms: 6,
        pattern: 'Persistent WebSocket + Redis Pub/Sub + WebFlux',
        kpi: '6ms Push · 50K Sockets',
        probSol: 'A single persistent WebSocket connection carries bi-directional Teal frames (⇄) from Spring WebFlux & Redis Pub/Sub to 50K browsers in 6ms with zero HTTP polling overhead.',
        dsList: [
          '<strong>WebSocket Gateway</strong> → Concurrent Socket Registry Map',
          '<strong>Redis Pub/Sub</strong> → Channel Subscription Hash Map'
        ],
        nodes: [
          { id:'angular', x:45, y:235 }, { id:'wsgw', x:365, y:235 }, { id:'redis', x:725, y:235 }, { id:'webflux', x:1085, y:235 }
        ],
        edges: [
          { from:'angular', to:'wsgw', mode:'ws', proto:'⇄ WebSocket (WSS)', pay:'Full-duplex persistent TCP frame stream (6ms push)' },
          { from:'wsgw', to:'redis', mode:'ws', proto:'⇄ Redis Pub/Sub', pay:'SUBSCRIBE ticker:orders · Fan-out to all gateways' },
          { from:'redis', to:'webflux', mode:'ws', proto:'⇄ Reactive Flux', pay:'Non-blocking Netty event loop pushes live updates' }
        ]
      },
      alternate: {
        ms: 195,
        pattern: 'Short HTTP Polling (Every 2s) → MariaDB',
        kpi: '195ms · 25K Empty Polls/sec',
        probSol: '50K browsers polling `GET /updates` every 2 seconds hammers NGINX, Spring Boot, and MariaDB with 25,000 mostly-empty HTTP requests/sec (195ms latency + wasted CPU).',
        dsList: [
          '<strong>Angular</strong> → setInterval(2000ms) Timer'
        ],
        nodes: [
          { id:'angular', x:40, y:235 }, { id:'httpclient', x:295, y:235 }, { id:'nginx', x:565, y:235 },
          { id:'spring', x:845, y:235 }, { id:'mariadb', x:1135, y:235 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'Poll every 2s', pay:'setInterval(() => getUpdates(), 2000)' },
          { from:'httpclient', to:'nginx', mode:'sync', proto:'25K RPS', pay:'Full HTTP headers on every poll' },
          { from:'nginx', to:'spring', mode:'sync', proto:'Thread Load', pay:'95% of polls return 304 / empty' },
          { from:'spring', to:'mariadb', mode:'sync', proto:'Repeated SELECT', pay:'Constant DB read pressure' },
          { from:'mariadb', to:'angular', mode:'res', proto:'200 OK (195ms)', pay:'Stale up to 2s + heavy server load' }
        ]
      }
    },

    11: {
      title: 'Stage 11/12 · Heavy Search & Analytics (10M)',
      happy: {
        ms: 16,
        pattern: 'OpenSearch Inverted Index + Debezium CDC',
        kpi: '16ms · 10M Products · Facets',
        probSol: 'Search Service queries OpenSearch’s distributed Inverted Index in 16ms across 10M products, while MariaDB stays off the read path and syncs async via Debezium CDC + Kafka.',
        dsList: [
          '<strong>OpenSearch</strong> → Sharded Inverted Index + FST Term Dictionary',
          '<strong>Apache Kafka</strong> → Debezium CDC Binlog Stream'
        ],
        nodes: [
          { id:'angular', x:35, y:235 }, { id:'httpclient', x:275, y:235 }, { id:'searchsvc', x:540, y:235 },
          { id:'opensearch', x:865, y:235 }, { id:'kafka', x:1220, y:370, bypassed:true }, { id:'mariadb', x:1510, y:370, bypassed:true }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'GET /search?q=shoe', pay:'Autocomplete + faceted search' },
          { from:'httpclient', to:'searchsvc', mode:'sync', proto:'HTTPS', pay:'Translate filters to OpenSearch DSL' },
          { from:'searchsvc', to:'opensearch', mode:'sync', proto:'Inverted Index', pay:'Scatter-gather Lucene shards (9ms)' },
          { from:'opensearch', to:'angular', mode:'res', proto:'200 OK (16ms)', pay:'Top 50 ranked hits · MariaDB bypassed!' }
        ],
        dormantEdges: [
          { from:'mariadb', to:'kafka', proto:'Debezium CDC (Async)', pay:'Streams MariaDB binlog changes to Kafka' },
          { from:'kafka', to:'opensearch', proto:'Index Sync (Async)', pay:'An indexer consumes committed changes. Lag depends on load and refresh settings.' }
        ]
      },
      alternate: {
        ms: 290,
        pattern: "MariaDB Full-Text LIKE '%query%' Table Scan",
        kpi: '290ms · Full Table Scan',
        probSol: "Running `LIKE '%running shoe%'` on 10M MariaDB rows cannot use a standard B+ Tree prefix index, triggering a 290ms full table scan that spikes DB CPU.",
        dsList: [
          '<strong>MariaDB</strong> → Full Table Scan O(N) (B+ Tree Bypassed)'
        ],
        nodes: [
          { id:'angular', x:40, y:235 }, { id:'httpclient', x:295, y:235 }, { id:'nginx', x:565, y:235 },
          { id:'spring', x:845, y:235 }, { id:'mariadb', x:1135, y:235 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'GET /search', pay:'q=running shoe' },
          { from:'httpclient', to:'nginx', mode:'sync', proto:'HTTPS', pay:'Forward search query' },
          { from:'nginx', to:'spring', mode:'sync', proto:'Proxy', pay:'Executes SQL LIKE wildcard' },
          { from:'spring', to:'mariadb', mode:'sync', proto:"LIKE '%shoe%'", pay:'Full scan over 10,000,000 rows!' },
          { from:'mariadb', to:'angular', mode:'res', proto:'200 OK (290ms)', pay:'Slow, no typo tolerance or relevance scoring' }
        ]
      }
    },

    12: {
      title: 'Stage 12/12 · Enterprise AI / RAG Assistant',
      happy: {
        ms: 140,
        pattern: 'Spring AI + Redis Semantic Cache + Qdrant HNSW + SSE',
        kpi: '140ms TTFB · Streaming SSE',
        probSol: 'Spring AI checks Redis Semantic Cache, retrieves Top-K chunks from Qdrant Vector DB (HNSW Graph) in 12ms, and streams tokens via LLM SSE for a snappy 140ms TTFB.',
        dsList: [
          '<strong>Qdrant Vector DB</strong> → HNSW Multi-Layer Proximity Graph',
          '<strong>Redis</strong> → Semantic Vector Cache',
          '<strong>LLM</strong> → KV-Cache Attention Tensors'
        ],
        nodes: [
          { id:'angular', x:30, y:235 }, { id:'httpclient', x:250, y:235 }, { id:'springai', x:505, y:235 },
          { id:'redis', x:845, y:105 }, { id:'qdrant', x:845, y:355 }, { id:'llm', x:1215, y:235 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'POST /ai/ask', pay:'"Summarize Q4 SLA breaches"' },
          { from:'httpclient', to:'springai', mode:'sync', proto:'SSE Stream', pay:'Spring AI embeds query vector' },
          { from:'springai', to:'redis', mode:'sync', proto:'Semantic Cache', pay:'Check cosine similarity > 0.95 (2ms)' },
          { from:'springai', to:'qdrant', mode:'sync', proto:'HNSW Top-5 (12ms)', pay:'ANN search returns 5 candidate chunks for grounding' },
          { from:'springai', to:'llm', mode:'sync', proto:'Prompt + Context', pay:'Grounded RAG prompt → Token stream' },
          { from:'llm', to:'angular', mode:'res', proto:'SSE 140ms TTFB', pay:'First streamed token arrives in 140ms!' }
        ]
      },
      alternate: {
        ms: 480,
        pattern: 'Uncached Brute-Force Retrieval + Cold LLM',
        kpi: '480ms TTFB · Blocking Wait',
        probSol: 'Scanning raw documents without a Vector HNSW index or semantic cache and waiting for the full non-streaming LLM completion stalls the UI for 480ms+ TTFB.',
        dsList: [
          '<strong>Brute-Force Scan</strong> → Linear Cosine Similarity O(N)'
        ],
        nodes: [
          { id:'angular', x:40, y:235 }, { id:'httpclient', x:290, y:235 }, { id:'springai', x:565, y:235 },
          { id:'mariadb', x:895, y:235 }, { id:'llm', x:1225, y:235 }
        ],
        edges: [
          { from:'angular', to:'httpclient', mode:'sync', proto:'POST /ai/ask', pay:'Blocking JSON request' },
          { from:'httpclient', to:'springai', mode:'sync', proto:'HTTPS', pay:'No semantic cache' },
          { from:'springai', to:'mariadb', mode:'sync', proto:'Brute-Force Scan', pay:'Linear scan over unindexed doc chunks (+160ms)' },
          { from:'mariadb', to:'llm', mode:'sync', proto:'Cold Full Prompt', pay:'Non-streaming full completion wait' },
          { from:'llm', to:'angular', mode:'res', proto:'200 OK (480ms TTFB)', pay:'Sluggish UX waiting for entire response' }
        ]
      }
    }
  };

  const cfg = stages[stage][path];
  if(stage===11 && path==='happy' && change){
    cfg.pattern='Write → capture → index';
    cfg.kpi='Async indexing · lag varies';
    cfg.probSol='A committed change activates the MariaDB binlog, Debezium and Kafka. A separate indexer consumes the event and updates OpenSearch. Reads may remain stale until refresh.';
    const order={mariadb:850,kafka:1180,opensearch:1520};
    cfg.nodes=cfg.nodes.map(n=>({...n,bypassed:false,x:order[n.id]??n.x,y:235}));
    cfg.dormantEdges=[];
    cfg.edges=[
      {from:'angular',to:'httpclient',mode:'sync',proto:'PATCH /orders/123',pay:'{"status":"SHIPPED"}'},
      {from:'httpclient',to:'searchsvc',mode:'sync',proto:'HTTPS',pay:'Illustrative update handler alongside the read endpoint'},
      {from:'searchsvc',to:'mariadb',mode:'sync',proto:'COMMIT',pay:"UPDATE orders SET status = 'SHIPPED' WHERE id = 123"},
      {from:'searchsvc',to:'angular',mode:'res',proto:'200 · committed',pay:'The document may still show the previous status.'},
      {from:'mariadb',to:'kafka',mode:'publish',proto:'■ Debezium PUBLISH',pay:'Debezium reads the binlog and emits an update keyed by order 123.'},
      {from:'kafka',to:'opensearch',mode:'broker_out',brokerId:'kafka',proto:'Index update',pay:'An indexer consumes changes and upserts the document.'}
    ];
  }
  return {
    ...cfg,
    stageTitle: stages[stage].title,
    happyMs: stages[stage].happy.ms,
    altMs: stages[stage].alternate.ms,
    obsNodes
  };
}
