// Each exercise has a stable progress ID, a prediction and feedback for every choice.
// The final field in each choice marks the answer supported by the evidence.
export const units = [
  {
    id: "trace", level: "Beginner", title: "Under the hood", prompt: "Follow one order through the stack.",
    intro: "Mira buys two notebooks at 20 credits each. Follow the data across the boundary between her browser and the shop.",
    steps: [
      ["Angular", "Clicking Buy calls submit(). The browser sends a quantity and a unique request key. The page can show a price estimate.", "POST /orders  ·  key A  ·  quantity 2"],
      ["Spring", "The controller reads the quantity, accepts values from 1 to 5 and calculates the price on the server. A shopper can edit the page, so the server owns the price.", "2 × 20 → 40 credits"],
      ["H2 database", "One transaction saves the order and a pending message. A transaction commits both changes or rolls both back.", "orders: A, 2   |   outbox: A, OrderPlaced"],
      ["Reply", "Angular reads the JSON reply and updates its order signal. The shopper can see the order before the worker runs.", "total: 40   ·   receiptReady: false"],
      ["Worker", "A scheduled task picks up OrderPlaced, writes a receipt and removes the event together. Check receipt asks the server for the new state.", "GET /orders/A  →  receiptReady: true"]
    ],
    quiz: "The database rejects the outbox insert before commit. What remains?",
    options: [["The order only", "Both writes share the same transaction. Look at the commit boundary."], ["Neither row", "A rollback undoes both writes. The worker cannot see an order that failed.", true], ["A receipt", "The worker needs a committed message first."]],
    ask: "JDBC"
  },
  {
    id: "remove", level: "Beginner", title: "What if we remove it?", prompt: "Switch off parts of checkout and predict the effect.",
    intro: "Start with one order. Repeat the same request after a timeout. Toggle safeguards to see what changes in this simplified model.",
    quiz: "Which safeguard prevents two simultaneous retries from saving two orders?",
    options: [["A disabled Buy button", "That helps one screen. Two requests can still reach the server."], ["A faster receipt worker", "The worker runs after orders are stored."], ["A unique database key per purchase", "Both retries carry the same key. The database accepts only one new row.", true]],
    ask: "MariaDB"
  },
  {
    id: "timeline", level: "Builder", title: "Technology evolution", prompt: "See how Java, Spring and Angular changed.",
    intro: "Move through the milestones. Each change solves a different problem. Open the linked lesson for before-and-after code.",
    steps: [
      ["Java EE 8", "An older shop marks an order class with javax.persistence.Entity. The provider uses this metadata to map the class to a table.", "javax.persistence.Entity", "javax to jakarta"],
      ["Jakarta EE 9", "Enterprise APIs moved to the jakarta namespace. Match library versions to the imports. Java SE still owns javax.sql.DataSource.", "jakarta.persistence.Entity", "javax to jakarta"],
      ["Java 16", "Records reduce the code needed for small data carriers like a receipt response. Their accessors use the component name.", "record Receipt(int total) {}", "Java records"],
      ["Spring Boot 3", "The move to Spring Framework 6 sets Java 17 as the minimum and brings Jakarta APIs into the web and validation layers.", "import jakarta.validation.Valid;", "Spring Boot 3"],
      ["Angular 17", "Template control flow became part of the template language. A confirmation block can check the paid flag directly.", "@if (paid) { <p>Paid</p> }", "Angular control flow"]
    ],
    quiz: "During a Boot 2 to 3 upgrade, which import stays unchanged?",
    options: [["javax.sql.DataSource", "This database connection interface belongs to Java SE.", true], ["javax.persistence.Entity", "Persistence belongs to the migrated Jakarta APIs."], ["javax.validation.Valid", "Validation moved to jakarta.validation."]],
    ask: "Before and after"
  },
  {
    id: "deps", level: "Builder", title: "Dependency explorer", prompt: "Follow direct and indirect libraries and fix a version conflict.",
    intro: "A direct dependency is one you name in your build file. A transitive dependency comes through another library. Select a tree to inspect its paths.",
    steps: [
      ["Checkout", "The project declares the JDBC starter. It brings in spring-jdbc, which contains JdbcTemplate. H2 is declared separately as the database driver.", "checkout\n├─ spring-boot-starter-jdbc\n│  └─ spring-jdbc → JdbcTemplate\n└─ h2 → database driver"],
      ["Conflict", "Example libraries for practice. The receipt library calls a method added in JSON 2.0. Selecting 1.0 at runtime can cause NoSuchMethodError.", "shop\n├─ catalog → json 1.0\n└─ receipt → json 2.0"],
      ["Aligned", "First check whether catalog supports JSON 2.0. Upgrade catalog if needed. Align versions in dependency management, then run integration tests.", "shop\n├─ catalog → json 2.0\n└─ receipt → json 2.0\n\nmvn dependency:tree"]
    ],
    quiz: "What should you check before forcing both paths to version 2.0?",
    options: [["Whether both callers are compatible", "One version resolves the conflict only if both callers can use it.", true], ["Which JAR is smaller", "Size tells you nothing about the methods a caller needs."], ["Whether Angular builds", "Angular compilation cannot check a Java method signature."]],
    ask: "Dependency convergence"
  },
  {
    id: "debug", level: "Advanced", title: "Production debugging", prompt: "Diagnose three incidents from logs and timings.",
    intro: "These are simulated incidents. Pick the next action supported by the evidence. Solve all three to finish.",
    cases: [
      {log: "09:18:20  POST /orders   key A\n09:18:21  DB COMMIT      order A\n09:18:22  connection lost before reply", quiz: "The shopper sees a timeout. What do you do?",
       options: [["Send a fresh key", "A fresh key means a new purchase. The first one committed."], ["Look up A or retry with key A", "The commit succeeded. Reusing the key protects the shopper from a second order.", true], ["Clear browser storage", "This could lose the key needed for recovery."]]},
      {log: "09:21  API success 99.9%\n09:22  outbox depth 8 → 360\n09:23  worker heartbeat missing", quiz: "Receipts stopped arriving. Where do you look first?",
       options: [["Rebuild the Angular page", "The server has already saved the orders."], ["Delete pending events", "This would discard the work customers are waiting for."], ["Check worker health and its error log", "Restore the worker and watch the backlog drain. Check for duplicate receipts.", true]]},
      {log: "GET /orders/A   3010 ms\n  network          60 ms\n  SQL query      2870 ms\n  response         80 ms", quiz: "Which experiment is most likely to explain the delay?",
       options: [["Inspect query plan and lock waits", "SQL accounts for about 95% of the time. Repeat the same test after one change.", true], ["Compress the reply", "Even eliminating the response time saves just 80 ms."], ["Tune JVM memory first", "This trace points to SQL. Check JVM pauses if measurements point there."]]}
    ],
    ask: "Prometheus"
  },
  {
    id: "teach", level: "Advanced", title: "Teach it back", prompt: "Explain retries to a teammate in your own words.",
    intro: "Pick a concept. Explain it in a few sentences, check your reasoning and try another topic for extra practice.",
    ask: "JDBC",
    topics: [
      {
        name: "Retries",
        question: "The order was saved, but the browser timed out. Why can a retry be safe?",
        hints: [
          [/timeout|timed out|lost|no reply|unknown/i, "What does a missing reply tell the shopper?"],
          [/same (?:request |idempotency )?(?:key|id)|reuse.{0,25}(?:key|id)|idempotency.key/i, "Which identifier should a retry carry?"],
          [/unique|uniqueness|constraint|primary key|already (?:exists|saved)|existing order/i, "Which database rule prevents a second row?"]
        ],
        answer: "A timeout can happen after the order commits. Retrying with the same key lets the server find the existing order. A unique database constraint prevents two simultaneous retries from creating duplicate rows."
      },
      {
        name: "Java",
        question: "Why does the Entity import change during a Jakarta migration while DataSource stays the same?",
        hints: [
          [/jakarta/i, "Name the new enterprise namespace."],
          [/entity|persistence/i, "Identify the persistence API."],
          [/java se|standard edition|javax.sql/i, "Which Java platform contains the connection interface?"]
        ],
        answer: "The Entity annotation belongs to the persistence API that moved to jakarta.persistence. The DataSource interface belongs to Java SE, which still uses javax.sql."
      },
      {
        name: "Spring",
        question: "Why does place() save both an order and a message in one transaction?",
        hints: [
          [/transaction|atomic/i, "What makes the two inserts a single operation?"],
          [/message|event|outbox/i, "What tells the receipt worker to start?"],
          [/roll.?back|undo|both|neither/i, "What happens if the second insert fails?"]
        ],
        answer: "The transaction commits both the order and the outbox event. If the second insert fails, rollback undoes the first insert too. Every saved order has a message for the receipt worker."
      },
      {
        name: "Angular",
        question: "Why does the server recalculate the total even though Angular displays it?",
        hints: [
          [/browser|angular|client/i, "Where is the estimate displayed?"],
          [/edit|change|tamper|modify|trust|manipulat/i, "Can a shopper change a request?"],
          [/server|backend|spring/i, "Who owns the actual price?"]
        ],
        answer: "Angular shows an estimate in the browser. A shopper can change the request. Spring validates the quantity and uses the server's own price to calculate the total."
      }
    ]
  }
];
