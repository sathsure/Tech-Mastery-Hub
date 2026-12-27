// A concrete input and observable result for each narrated action.
// Indexes refer to the original subject scene, before intro and recap insertion.
export const examples={
  identity:{
    2:["Open my orders|Redirect to the sign-in page","Sign in as Maya|Confirm with your security key","/callback?code=example|One-time code, ready to exchange"],
    3:["Keep the verifier in the client|Send its challenge at sign-in","POST /token|Send the code and original verifier","Recompute the challenge|Match → continue the exchange"]
  },
  tokens:{
    0:["GET /orders/42|Cookie: session=example","Look up the session|Find Maya’s stored access token","GET /orders/42|Authorization: Bearer <access token>"],
    2:["Verify the issuer and signature|Use the issuer’s trusted public key","Check the audience and expiry|Orders API · valid until 10:15","Check permission and ownership|Maya can read her own order 42"],
    4:["Access token expired|Backend sends the refresh token","Issuer accepts the refresh token|Replace the old tokens","GET /orders/42 with the new token|200 OK · Maya can read her order"]
  },
  scale:{
    0:["Customers arriving|120 requests in one second","Server A completes 80|40 requests still waiting","After five seconds at this rate|200 requests still waiting"],
    3:["Add two notebooks on server A|Write cart 42 to shared storage","cart:42 → NB-7, quantity 2|Both app servers can read it","Open cart 42 on server B|Two notebooks still in the cart"],
    4:["Waiting time climbs|Inspect the busiest service","Start a second server|Wait until it is ready","Check database connections|Did the waiting time fall?"]
  },
  threads:{3:["Each server has ten slots|Three independent pools","3 pools × 10 slots|At most 30 app connections","Database limit: 40|10 left for other work"]},
  sql:{
    0:["SELECT total, status FROM orders|Read only what the receipt needs","WHERE id = ? AND owner_id = ?|Match the order and its owner","Bind the two placeholders|First 42, then Maya’s account ID"],
    4:["Read the matching row|Owner matches Maya’s account","Return total and status|USD 40.00 · PAID","EXPLAIN SELECT … FROM orders|Check the estimated rows and cost"]
  },
  memory:{
    0:["Operating system starts Java|The JVM gets an address space","A worker handles order 42|The scheduler can run it","Execute the price calculation|Two notebooks cost 4,000 cents"],
    1:["Thread stack   /   price()|The method has its own frame","Local variable: order|A reference to the heap object","Heap   /   Order 42|productId = NB-7, quantity = 2"],
    2:["CPU cache|Frequently reused data nearby","RAM|Working data for the running JVM","SSD or hard drive|Stored order records and logs"],
    3:["Update order 42 to PAID|Record the change in the log","Persist the log before confirming|The payment change can survive a crash","After a restart|Use the log to recover committed work"]
  },
  payment:{
    0:["Create a checkout session|Order 42 · USD 40.00","Enter the card on the provider page|The shop receives a reference","Payment request|The provider asks for approval"],
    1:["Authorize USD 40.00|Route the request to the bank","Approved · USD 40.00 on hold|The amount is reserved","Capture USD 40.00|Ask to collect the reserved funds"],
    2:["Payment attempt for order 42|Idempotency-Key: 42-A","No response reached the shop|Outcome unknown · check status","Retry with the same parameters|Idempotency-Key: 42-A"],
    3:["Payment event arrives|Verify the signed notification","Check the provider’s payment record|Paid · USD 40.00 · order 42","Mark order 42 ready to ship|Ignore duplicate success events"]
  },
  sagas:{
    0:["Orders   /   Create order 42|Status: PENDING","Inventory   /   Reserve two|10 available before · 8 after","Payments   /   Charge declined|The reservation needs to be released"],
    2:["Publish OrderCreated|Inventory receives order 42","Publish StockReserved|Payments receives order 42","Publish PaymentDeclined|Inventory releases both notebooks"],
    3:["Provider confirms a decline|Do not confuse this with a timeout","Release reservation 42|8 available before · 10 after","Update order 42|PENDING → CANCELLED"],
    4:["Commit both records together|New order + outgoing event","Read the outbox and publish|OrderCreated · event 27","Have we processed event 27?|If yes, skip the duplicate"]
  },
  choices:{
    1:["GET /index.html|Serve the Angular page","POST /orders|Forward to the order service","Choose a healthy destination|Send this request to server B"],
    2:["Push a change to GitLab|Review the checkout code","Run tests in the pipeline|Build the checkout image","Publish the tested image|registry.example/shop:v7"],
    3:["docker build -t shop:v7 .|Create a versioned image","Tag and push the image|registry.example/shop:v7","Deployment requests 3 replicas|Kubernetes keeps 3 pods running"]
  },
  rest:{
    0:["Maya’s cart|Two blue notebooks at $20 each","POST /orders|{ \"productId\": \"NB-7\", \"quantity\": 2 }","Catalog price: 2,000 cents|Order total: 4,000 cents"],
    1:["One address per resource|/orders/42","GET /orders/42|200 OK · order found","JSON or XML|Both can represent order 42"],
    6:["POST /orders|Idempotency-Key: attempt-9","The connection dropped|The server may have created order 42","Same key and same order details|Server returns the earlier result"],
    9:["Order 42   /   JSON|{ \"productId\": \"NB-7\" }","Translate the product field|<w:productId>NB-7</w:productId>","SOAP body   /   CheckStock|Warehouse checks product NB-7"],
    10:["<quantity>two</quantity>|Text or number?","XSD type: positiveInteger|<quantity>2</quantity>","WSDL describes CheckStock|Operation, binding and endpoint"],
    14:["Generate Java types from the schema|CheckStock request object","Match the root element|urn:warehouse + CheckStock","Call the endpoint method|Look up stock for NB-7"],
    15:["Sender fault|Supply the missing product code","Receiver fault|Check service health before retrying","The reply was lost|Check whether stock was reserved"]
  },
  "angular-http":{
    2:["import { HttpClient }|from '@angular/common/http'","providers: [provideHttpClient()]|Register the HTTP client once","private http = inject(HttpClient)|The service can now call http.post()"],
    4:["const order$ = http.post(…) |Requests sent: 0","order$.subscribe() twice|Two subscriptions start two requests","POST /orders appears twice|Keep one subscription for this write"],
    5:["The click handler subscribes|The browser starts the request","The network is busy|The page can still react to clicks","The response arrives|Display order 42 on screen"],
    7:["No POST in the Network panel|Did the click handler subscribe?","OPTIONS blocked|Check the allowed origin and headers","POST /orders → 400|Read the field validation message"]
  },
  mvc:{
    1:["spring-boot-starter-webmvc|Controllers and JSON conversion","Embedded Tomcat|Listen for incoming HTTP requests","spring-boot-starter-validation|Reject a quantity below one"],
    2:["SpringApplication.run(…)|Start the application","Create OrderRepository|Construct OrderService with it","Inject OrderService|OrderController is ready to use"],
    3:["POST /orders HTTP/1.1|Tomcat reads the HTTP request","Filter chain|Check access to the order endpoint","DispatcherServlet|Select the matching controller method"],
    6:["OrderController.create(input)|Read product NB-7 and quantity 2","OrderService.place(input)|Check stock and calculate 4,000 cents","orders.save(order)|Commit when the service succeeds"],
    8:["404 · path or 405 · method|Check POST and /orders","400 · input or 415 · media type|Check quantity and Content-Type","500 · server error|Find this request in the server logs"]
  },
  jakarta:{
    0:["Java EE   /   Servlet API|javax.servlet.Filter","Jakarta EE 8|The javax package name remains","Jakarta EE 9|The filter moves to jakarta.servlet"],
    4:["Spring Boot 2.7 + Tomcat 9|javax.servlet.Filter","Spring Boot 3 + Tomcat 10.1|jakarta.servlet.Filter","Spring Boot 4 + Tomcat 11|Check every servlet dependency"],
    5:["mvn dependency:tree|Find filters that still use javax","Align the parent and starters|Rebuild with compatible libraries","POST /orders with quantity 0|The server should still reject it"]
  }
};
