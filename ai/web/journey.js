// Screen text doubles as the transcript for the silent checkout film.
export const journey = [
  {
    label:"Browser", icon:"panel", title:"You press Buy",
    lines:["The browser sends the quantity and a purchase key.", "The key identifies this checkout attempt."],
    example:"POST /orders  ·  quantity 2  ·  key A",
    detail:"HTML gives the button its name. CSS makes it visible. Angular listens for the click and sends a request over HTTPS. The browser can estimate the total, but the shop controls the price.",
    decision:"A shopper edits the price on the page. Should the server accept it?",
    answer:"No. Look up the trusted price on the server and multiply it by the validated quantity.",
    topics:["HTML", "Angular", "React", "JavaScript"]
  },
  {
    label:"API", icon:"server", title:"The server checks the order",
    lines:["Spring checks the quantity and calculates the price.", "Two notebooks at 20 credits each cost 40 credits."],
    example:"2 × 20 = 40 credits",
    detail:"An API is an agreement between programs. The checkout API accepts quantities from one to five. In a larger shop a gateway can route requests to this service. The local demo goes directly to Spring.",
    decision:"What if someone skips the screen and sends six?",
    answer:"The API rejects the request with HTTP 400 before storing an order. A limit on the screen alone would be easy to bypass.",
    topics:["REST API", "Spring Boot", "API Gateway", "OData"]
  },
  {
    label:"Database", icon:"database", title:"The database saves two things",
    lines:["The order and a pending message are saved together.", "If either write fails, both changes roll back."],
    example:"COMMIT  ·  order A + OrderPlaced",
    detail:"The pair of writes is a transaction. A pending message goes in a table called the outbox. In the local app H2 stores both tables. A larger deployment might use a shared database such as MariaDB.",
    decision:"Why write the message before the transaction finishes?",
    answer:"Otherwise a crash between saving the order and sending the message could leave a paid customer waiting for a receipt forever.",
    topics:["SQL", "JDBC", "MariaDB", "JPA"]
  },
  {
    label:"Response", icon:"back", title:"The browser gets confirmation",
    lines:["The order exists even if the response gets lost.", "Retry with the same key to avoid a second order."],
    example:"HTTP 200  ·  order A  ·  total 40",
    detail:"A timeout means the browser has no answer yet. The database might already have committed. A unique key lets the service find the original order when it receives the same purchase again. This is called idempotency.",
    decision:"What if the shopper really wants two separate purchases?",
    answer:"Create a fresh key for the next purchase. A retry keeps the original key and order details.",
    topics:["Idempotency", "HTTP", "Redis"]
  },
  {
    label:"Worker", icon:"refresh", title:"A worker prepares the receipt",
    lines:["A background task picks up the pending message.", "Checkout can finish before the receipt is ready."],
    example:"OrderPlaced → receipt ready",
    detail:"The local worker checks the outbox every three seconds. It writes the receipt and removes the message together. A larger system can route events through a message broker to separate shipping and email workers.",
    decision:"Orders succeed but receipts stop arriving. Where do you look?",
    answer:"Check how many messages are waiting and when the worker last ran. If the queue is growing, inspect its errors before changing the web page.",
    topics:["Kafka", "JMS", "IBM MQ", "Prometheus"]
  }
];
