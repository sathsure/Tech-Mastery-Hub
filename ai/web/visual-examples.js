// The keys are the headings in checkout-stack.md and the topic guides.
// A sequence has a direction. Parallel alternatives and independent tasks have none.
const flow = (title, steps, takeaway) => ({kind:"flow",title,steps,takeaway});
const parts = (title, steps, takeaway) => ({kind:"parts",title,steps,takeaway});
const fanOut = (title, steps, takeaway) => ({kind:"fan",title,steps,takeaway});

export const examples = new Map([
  ["HTML, CSS, JavaScript", flow("The Buy button", [
    ["code","HTML","Creates a button"],
    ["brush","CSS","Shows focus"],
    ["zap","JavaScript","Sends the order"]
  ], "Pressing Enter on the focused button submits the same order as a click.")],
  ["Angular, React", parts("The same cart in two frameworks", [
    ["hexagon","Angular","A component binds the quantity to its template"],
    ["atom","React","A component renders the quantity from state"]
  ], "Either can update the cart from 2 items to 3. Choose one for this screen.")],
  ["Storybook", parts("Previewing a checkout button", [
    ["panel","Ready","Place order"],
    ["refresh","Waiting","Saving…"],
    ["check","Confirmed","Order 42 placed"]
  ], "Storybook lets a designer review each state without charging a customer.")],
  ["WCAG AA", flow("Checking keyboard access", [
    ["terminal","Press Tab","Focus reaches Buy"],
    ["eye","See the outline","The target is clear"],
    ["check","Press Enter","Order submitted"]
  ], "This checks one important part of accessibility. AA also covers criteria such as contrast and error identification.")],
  ["BITV 2.0", flow("An accessible public form", [
    ["file","Application","A required field is empty"],
    ["alert","Error","Text identifies the field"],
    ["user","Correction","Focus returns to the field"]
  ], "This is one practical check for a public service. A full BITV assessment covers more than this example.")],
  ["API", flow("Tracking order 42", [
    ["panel","Browser","Tap “Track order”"],
    ["plug","Orders API","GET /orders/42"],
    ["check","Screen","Shipped"]
  ], "The API returns the status. The browser decides how to display it.")],
  ["DNS", flow("Finding the shop’s server", [
    ["globe","Host name","shop.example"],
    ["network","DNS lookup","Find the address"],
    ["server","Server","192.0.2.42"]
  ], "The browser can now connect to this example address. DNS does not deliver the page.")],
  ["TCP", flow("A missing piece of a receipt", [
    ["file","Sender","Sends parts 1, 2, 3"],
    ["refresh","TCP","Retries missing part 2"],
    ["check","Receiver","Reads 1, 2, 3 in order"]
  ], "The app receives an ordered stream if the transfer succeeds. It still needs an order confirmation.")],
  ["HTTP", flow("Reading an order over HTTP", [
    ["globe","Request","GET /orders/42"],
    ["server","Server","Finds order 42"],
    ["file","Response","200 OK · Shipped"]
  ], "If the order is missing, the server can return 404 instead.")],
  ["NGINX", flow("One web address, two destinations", [
    ["panel","Browser","GET /api/orders/42"],
    ["network","NGINX","Matches /api/"],
    ["server","Order service","Returns order 42"]
  ], "The same NGINX server can serve the site’s logo directly from a file.")],
  ["Kong, Apigee", parts("Two ways to enforce a request limit", [
    ["plug","Kong","A rate-limit plugin counts client calls"],
    ["filter","Apigee","A quota policy limits client calls"]
  ], "With a limit of 100 calls per minute, call 101 can be rejected before the order service runs.")],
  ["AWS API Gateway", flow("A serverless orders endpoint", [
    ["panel","Mobile app","POST /orders"],
    ["plug","API Gateway","Selects the route"],
    ["zap","Lambda","Runs the order handler"]
  ], "The handler can return the new order ID through the gateway.")],
  ["API Gateway", flow("Routing a request to the right service", [
    ["globe","Client","GET /orders/42"],
    ["plug","API gateway","Checks access and path"],
    ["server","Orders service","Returns the status"]
  ], "A request for /products can go through the same gateway to a different service.")],
  ["OData", flow("Getting just the fields a list needs", [
    ["panel","Orders screen","Needs 5 statuses"],
    ["filter","OData","$select=Id,Status"],
    ["list","Result","5 short rows"]
  ], "Adding $top=5 limits the page size. The response can leave out large fields such as delivery notes.")],
  ["UDP", flow("Live parcel location updates", [
    ["send","Scanner","Sends 1, 2, 3"],
    ["waves","Network","Update 2 is lost"],
    ["map","Live map","Shows 1, then 3"]
  ], "This display can skip a point. A confirmed payment needs stronger delivery guarantees.")],
  ["Aeron", flow("Streaming a warehouse reading", [
    ["gauge","Sensor","Publishes a reading"],
    ["waves","Aeron","Carries the stream"],
    ["panel","Monitor","Shows 8 °C"]
  ], "Messages can travel between processes on one machine or across a network over UDP.")],
  ["PHP / Laravel", flow("Looking up a receipt", [
    ["globe","Request","GET /receipts/42"],
    ["route","Laravel","Matches the URL"],
    ["braces","PHP handler","Loads receipt 42"]
  ], "Laravel organizes the routing. The application logic is written in PHP.")],
  ["Kotlin, Java, Quarkus", flow("One possible JVM service", [
    ["code","Java or Kotlin","Write the endpoint"],
    ["layers","Quarkus","Connects the service"],
    ["server","JVM","Runs the packaged app"]
  ], "A team can implement the same orders API in either language.")],
  ["Servlets, Struts", flow("Submitting a return in a Java web app", [
    ["globe","Form","POST /returns"],
    ["server","Servlet container","Runs the Struts filter"],
    ["braces","Struts action","Handles the request"]
  ], "The action can call the returns service and select a confirmation page.")],
  ["JSP, JSTL", flow("Rendering two order lines", [
    ["database","Order data","Pen, notebook"],
    ["code","JSP + JSTL","Repeat a row per item"],
    ["panel","Browser","Displays two rows"]
  ], "The server sends finished HTML. The browser never runs the JSP template.")],
  ["Tomcat, Jetty", parts("Hosting the same servlet", [
    ["server","Tomcat","Map /orders to the servlet"],
    ["server","Jetty","Map /orders to the servlet"]
  ], "Either can host this endpoint. Check servlet versions and deployment settings before switching.")],
  ["JBoss EAP, WebLogic, WebSphere", parts("Moving a Java billing app", [
    ["server","JBoss EAP","Check the Java APIs"],
    ["database","WebLogic","Check data sources"],
    ["message","WebSphere","Check messaging"]
  ], "All three are application servers. Test the same database and messaging requirements on each candidate.")],
  ["Spring WebFlux", flow("Waiting for two delivery estimates", [
    ["globe","Request","Compare couriers"],
    ["waves","WebFlux","Starts nonblocking calls"],
    ["list","Response","Shows both quotes"]
  ], "While the couriers reply, the event loop can handle other requests. A blocking call would tie it up.")],
  ["Spring AOP", flow("Timing a service call", [
    ["gauge","Proxy","Starts a timer"],
    ["leaf","Order service","Checks the order"],
    ["history","Proxy","Records 24 ms"]
  ], "The same timing advice can measure several service methods without copying timer code into each one.")],
  ["RBAC, AES encryption", parts("Protecting a refund report", [
    ["users","RBAC","Only a manager may open the report"],
    ["lock","AES encryption","Protects the stored file contents"]
  ], "Permissions decide who may read the report. Encryption protects the stored bytes.")],
  ["SQL joins", flow("Counting orders per customer", [
    ["users","Customers","7 is Mira, 8 is Ravi"],
    ["file","Orders","Both orders belong to customer 7"],
    ["check","LEFT JOIN and count","7 has 2 orders, 8 has 0"]
  ], "An inner join drops Ravi because he has no matching order.")],
  ["MariaDB", flow("Saving an order and its items", [
    ["file","Order 42","Create the order"],
    ["list","Items","Save two lines"],
    ["database","MariaDB","Commit together"]
  ], "If the second write fails, roll back the transaction so no incomplete order remains.")],
  ["JDBC", flow("Reading a row from Java", [
    ["coffee","Java code","Requests order 42"],
    ["plug","JDBC driver","Sends the query"],
    ["database","Database","Returns a row"]
  ], "Java reads the returned columns through a ResultSet.")],
  ["JPA, Hibernate", flow("Saving a Java object", [
    ["file","JPA","Order maps to a table"],
    ["layers","Hibernate","Prepares an INSERT"],
    ["plug","JDBC","Sends SQL via a driver"],
    ["database","Database","Stores order 42"]
  ], "JPA defines the rules. Hibernate can implement them and use JDBC to write the row.")],
  ["Liquibase, DBeaver", flow("Adding a status column", [
    ["file","Changelog","Describe the new column"],
    ["layers","Liquibase","Applies the change"],
    ["eye","DBeaver","Inspect the table"]
  ], "The release changes the schema. A developer can then verify it with a database client.")],
  ["Redis", flow("Reading a product twice", [
    ["panel","Product page","Request product 7"],
    ["zap","Redis","Look for product 7"],
    ["database","Database","Read the product"]
  ], "On a cache miss, the service fetches the record and keeps a copy in Redis for the next lookup.")],
  ["AWS S3, OpenSearch", parts("Two views of one receipt", [
    ["file","Amazon S3","Stores receipt-42.pdf"],
    ["search","OpenSearch","Finds orders containing “notebook”"]
  ], "A support agent searches for a purchase, then opens the matching PDF.")],
  ["Snowflake, JasperReports (Jasper)", parts("Using sales data for two jobs", [
    ["database","Snowflake","Totals sales by month"],
    ["file","JasperReports","Formats one customer’s invoice"]
  ], "An analyst checks trends. A customer downloads a document.")],
  ["EDA (event-driven architecture)", fanOut("One order triggers two actions", [
    ["message","OrderPlaced","Order 42 is confirmed"],
    ["send","Shipping","Prepare the parcel"],
    ["file","Email","Send the receipt"]
  ], "Each subscriber handles the event independently. Neither has to wait for the other.")],
  ["JMS, IBM MQ, Solace", flow("Putting a shipping request on a queue", [
    ["book","JMS API","Java calls send"],
    ["braces","Client library","Sends to IBM MQ"],
    ["boxes","IBM MQ broker","Queues the request"],
    ["boxes","Worker","Prepares the shipment"]
  ], "Switching to Solace can keep the JMS calls. Change the client library, connection settings and queue setup.")],
  ["RabbitMQ", flow("Sending one packing job", [
    ["send","Order service","Publishes PackOrder"],
    ["route","Exchange","Chooses the packing queue"],
    ["list","Queue","Holds order 42"],
    ["boxes","Warehouse worker","Packs it and confirms"]
  ], "RabbitMQ runs the exchange and queue. Two workers can share the queue to split the work.")],
  ["BPMN 2.0, Camunda BPM 7.x", flow("Approving a large refund", [
    ["route","BPMN","Model an approval step"],
    ["users","Camunda 7","Wait for a manager"],
    ["check","Workflow","Resume after approval"]
  ], "The process can pause overnight without keeping a browser request open.")],
  ["Drools", flow("Applying a refund rule", [
    ["file","Request","Refund 650 credits"],
    ["filter","Drools","Is it above 500?"],
    ["users","Decision","Approval required"]
  ], "With the same rule, a refund of 300 credits can skip this approval step.")],
  ["n8n, SnapLogic, Informatica", parts("Three integration tasks", [
    ["zap","n8n","Open a ticket from a webhook"],
    ["plug","SnapLogic","Sync orders with a CRM"],
    ["database","Informatica","Clean sales data for a warehouse"]
  ], "These are examples of overlapping capabilities. A team can choose the tool that fits its systems.")],
  ["AutoSys, CA WA ESP (CAWA ESP)", flow("A nightly settlement schedule", [
    ["wallet","Settlement","Finishes at 01:10"],
    ["history","Scheduler","Checks the dependency"],
    ["file","Export","Starts after success"]
  ], "AutoSys or ESP can coordinate this sequence. A delay in settlement should also delay the export.")],
  ["WinSCP", flow("Collecting a settlement file", [
    ["server","Partner","Posts payments.csv"],
    ["lock","WinSCP","Transfers over SFTP"],
    ["database","Finance system","Imports the file"]
  ], "Start reconciliation only after the transfer completes.")],
  ["OpenCV, YOLO, RetinaNet, EasyOCR", flow("Reading a parcel label", [
    ["image","OpenCV","Straighten the photo"],
    ["target","YOLO or RetinaNet","Locate the label"],
    ["eye","EasyOCR","Read “PKG-42”"]
  ], "The detector finds where to look. OCR reads the characters inside that region.")],
  ["RAG, LangChain", flow("Answering a return-policy question", [
    ["message","Customer","Can I return this?"],
    ["search","Retrieval","Find the policy clause"],
    ["sparkles","Model","Answer using that clause"]
  ], "LangChain can connect the search and model calls. A useful answer links back to the policy.")],
  ["ChromaDB, Weaviate, Milvus", flow("Finding similar text", [
    ["message","Question","Can I send it back?"],
    ["network","Vector search","Compare embeddings"],
    ["file","Match","Returns and refunds"]
  ], "ChromaDB, Weaviate or Milvus can store vectors for this lookup. Compare them on the same documents.")],
  ["AWS Bedrock, SageMaker", parts("Two ways to use AI at a shop", [
    ["sparkles","Bedrock","Draft a reply with a hosted model"],
    ["image","SageMaker AI","Train a detector for damaged packages"]
  ], "The first task uses an existing model. The second needs training examples and evaluation.")],
  ["Jira (JIRA), Rally, Confluence, ServiceNow", parts("Coordinating a checkout change", [
    ["list","Jira or Rally","Track a defect"],
    ["book","Confluence","Record the design"],
    ["alert","ServiceNow","Track a live incident"]
  ], "Link the incident, engineering ticket and design note so the support team can follow the fix.")],
  ["HLD, LLD", parts("Designing a booking system", [
    ["network","High-level design","App, booking service and database"],
    ["braces","Low-level design","Seat ID, reservation method and unique key"]
  ], "The first view shows the pieces. The second explains how the service prevents a double booking.")],
  ["Cursor, IBM RAD", parts("Editing a Java service", [
    ["code","Cursor","Suggest a change to a method"],
    ["layers","IBM RAD","Work with an enterprise Java project"]
  ], "Check the change with the same unit tests, whichever editor you use.")],
  ["GitHub, GitLab, AWS CodeCommit", flow("Reviewing a code change", [
    ["branch","Local Git","Commit the fix"],
    ["cloud","Repository host","Push the branch"],
    ["users","Team","Review and merge"]
  ], "GitHub, GitLab and CodeCommit are alternative places to host a Git repository.")],
  ["Maven, Gradle, Ant", parts("Building a Java package", [
    ["layers","Maven","Run the package phase"],
    ["braces","Gradle","Run the build task"],
    ["terminal","Ant","Run a defined JAR target"]
  ], "The team chooses a build tool. The release pipeline uses the resulting artifact.")],
  ["Jenkins, TeamCity", flow("Checking a commit automatically", [
    ["branch","Git","A developer pushes"],
    ["refresh","CI server","Build and run tests"],
    ["check","Result","Ready for review"]
  ], "Jenkins or TeamCity can run these checks. A failed test can block the release.")],
  ["Docker, Kubernetes, OpenShift", flow("Deploying a checkout service", [
    ["boxes","Docker","Builds checkout:v2"],
    ["server","Image registry","Stores that version"],
    ["network","OpenShift","Runs Kubernetes with routes and a console"]
  ], "A Kubernetes Deployment requests three copies. If a pod disappears, its ReplicaSet creates a replacement.")],
  ["Spinnaker, uDeploy", flow("Releasing a tested version", [
    ["boxes","Build","Package version 2"],
    ["cloud","Deployment","Roll out the version"],
    ["gauge","Health checks","Verify the release"]
  ], "Spinnaker can roll out a cloud release. IBM DevOps Deploy can promote a component across environments.")],
  ["Terraform, AWS CloudFormation, Ansible", flow("Preparing a web server", [
    ["file","Configuration","Describe a virtual machine"],
    ["cloud","Terraform or CloudFormation","Create the machine"],
    ["terminal","Ansible","Configure the web server"]
  ], "Use one tool to own the machine definition. Ansible can install and configure software on it.")],
  ["AWS EC2, Lambda", parts("Running code on AWS", [
    ["server","EC2","Keep an order service running on a VM"],
    ["zap","Lambda","Resize an image after an upload"]
  ], "EC2 gives control over a machine. Lambda runs a function in response to an event.")],
  ["ShiftLeft, Fortify, Sentinel", parts("Three kinds of security checks", [
    ["code","Fortify","Scan a code change"],
    ["file","HashiCorp Sentinel","Check a deployment policy"],
    ["eye","Microsoft Sentinel","Investigate a security alert"]
  ], "Running checks earlier is called shifting left. The two Sentinel products serve different jobs.")],
  ["Jasmine, Karma, Jest", parts("Testing an empty cart", [
    ["flask","Jasmine + Karma","Define the test and run it in a browser"],
    ["check","Jest","Run the test with built-in assertions"]
  ], "Both setups can verify that an empty cart totals zero.")],
  ["JUnit, Mockito, jMock, PowerMockito", flow("Testing a declined payment", [
    ["flask","JUnit","Run the test"],
    ["braces","Mockito or jMock","Simulate a refusal"],
    ["check","Assertion","No receipt was sent"]
  ], "The test checks the failure path without contacting a payment provider. Older suites may use PowerMockito.")],
  ["Playwright, Cypress, Selenium", flow("Testing a real browser journey", [
    ["panel","Cart","Add a notebook"],
    ["send","Checkout","Submit the order"],
    ["check","Assertion","Receipt shows 1 item"]
  ], "Playwright, Cypress or Selenium can drive these actions in a test environment.")],
  ["JMeter", flow("Load testing checkout", [
    ["users","JMeter","Simulate 100 shoppers"],
    ["server","Test API","Handle order requests"],
    ["gauge","Report","Measure latency and errors"]
  ], "Compare this run with 10 shoppers to see whether response time degrades under load.")],
  ["Prometheus, Grafana", flow("Spotting a spike in failed orders", [
    ["server","Checkout API","Counts failed requests"],
    ["database","Prometheus","Collects the metric"],
    ["trend","Grafana","Plots failures per minute"]
  ], "An example rise from 2 to 18 failures per minute tells the team when to start investigating.")],
  ["Splunk, Kibana", parts("Tracing order 42 through logs", [
    ["search","Splunk","Search indexed events for order 42"],
    ["filter","Kibana","Filter Elasticsearch logs by the same ID"]
  ], "Either view can reveal that payment succeeded and the receipt service timed out.")],
  ["AppDynamics, Dynatrace", flow("Finding the slow step in a request", [
    ["globe","Gateway","20 ms"],
    ["server","Service work","80 ms"],
    ["database","Database","700 ms"]
  ], "In this 800 ms example, the database takes most of the time. AppDynamics or Dynatrace can help locate that delay.")],
  ["JFR, JProfiler", parts("Investigating a Java slowdown", [
    ["history","JFR","Record allocation and pause events"],
    ["gauge","JProfiler","Inspect CPU and object use"]
  ], "If pauses coincide with a surge in allocations, inspect which code creates the objects.")],
  ["Java JVM performance tuning", flow("Measuring a JVM change", [
    ["gauge","Baseline","Response time 420 ms"],
    ["code","Change","Reuse a buffer"],
    ["refresh","Repeat test","Response time 310 ms"]
  ], "These are example readings. Repeat the same workload and check memory use as well as speed.")],
  ["Vue", flow("Updating a cart in Vue", [
    ["panel","Button","Tap “Add”"],
    ["zap","Reactive state","Count changes to 3"],
    ["eye","Template","Shows 3 items"]
  ], "Vue updates the part of the page that reads the count.")],
  ["TypeScript", flow("Catching a mistake before release", [
    ["braces","Function","Expects a number"],
    ["alert","Type checker","Finds the text “2”"],
    ["check","Correction","Pass the number 2"]
  ], "The build can catch this mismatch. Data from an API still needs a runtime check.")],
  ["Sass, SCSS", flow("Styling the same button twice", [
    ["brush","SCSS","Define a brand color"],
    ["layers","Sass compiler","Generates CSS"],
    ["panel","Browser","Styles both buttons"]
  ], "Changing the shared color in one place updates both buttons on the next build.")],
  ["DOM, Browser BOM", parts("Updating a page and the browser", [
    ["panel","DOM","Change the cart label to “3 items”"],
    ["globe","Browser BOM","Update the URL with history.pushState"]
  ], "The first change affects the document. The second changes the browser’s navigation history.")],
  ["Authentication, Authorization", flow("Opening a private receipt", [
    ["user","Authentication","Identify Mira"],
    ["lock","Authorization","Check order ownership"],
    ["file","Receipt","Show Mira’s order"]
  ], "The same signed-in customer must be denied another customer’s receipt.")],
  ["JWT, Sessions, Cookies", parts("Two ways to recognize a returning user", [
    ["server","Server session","Look up the session ID to find Mira"],
    ["file","Signed JWT","Validate the token and check its claims"]
  ], "A cookie can carry either value. The API still checks permission for the requested order.")],
  ["OAuth 2.0, OpenID Connect", parts("Connecting a calendar", [
    ["user","OpenID Connect","An ID token tells the app who signed in"],
    ["lock","OAuth 2.0","An access token lets the app read permitted events"]
  ], "The app uses the access token when calling the calendar API.")],
  ["Spring Security", flow("Checking a refund request", [
    ["plug","Security filters","Verify the caller"],
    ["lock","Access rules","Check refund permission"],
    ["leaf","Controller","Process the request"]
  ], "A signed-in customer without the required permission can receive 403 before the controller runs.")],
  ["CI/CD", flow("Releasing one change", [
    ["branch","Commit","Fix the receipt"],
    ["flask","CI","Build and run tests"],
    ["cloud","CD","Prepare or release the tested build"]
  ], "A failed test stops this pipeline before the new version reaches customers.")],
  ["Kafka", flow("Processing an order event", [
    ["send","Producer","Publishes OrderPlaced"],
    ["list","Kafka topic","Stores the event"],
    ["boxes","Consumer","Schedules packing"]
  ], "A separate reporting group can read the same event independently.")],
  ["JDK, JRE and JVM", flow("Running one Java program", [
    ["file","Report.java","Source code"],
    ["terminal","javac","Produces Report.class"],
    ["coffee","JVM","Runs the bytecode"]
  ], "The JDK includes build tools and runtime components. Running compiled code requires a compatible runtime.")],
  ["IoC and dependency injection", flow("Swapping an email sender", [
    ["layers","Spring","Chooses a Mailer bean"],
    ["plug","Constructor","Receives the mailer"],
    ["send","ReceiptService","Sends a message"]
  ], "A unit test can supply a fake mailer through the same constructor.")],
  ["Bean scopes", parts("Two shoppers visit the same store", [
    ["server","Singleton","One shared checkout service"],
    ["user","Session","Separate carts for Mira and Ravi"],
    ["globe","Request","A new request ID on each call"]
  ], "Keep each shopper’s private state out of a shared singleton.")],
  ["Controller, service and repository", flow("Cancelling order 42", [
    ["globe","Controller","Reads order ID 42"],
    ["leaf","Service","Checks if it shipped"],
    ["database","Repository","Saves the new status"]
  ], "If the order has shipped, the service can reject the change before saving it.")],
  ["Transactions and rollback", flow("Reserving the last seat", [
    ["file","Start","Save the order"],
    ["alert","Stock check","No seats left"],
    ["refresh","Rollback","Undo the order"]
  ], "Both database writes belong to one transaction in this example.")],
  ["REST controller", flow("Turning a URL into a method call", [
    ["globe","GET /api/users/7","Request path"],
    ["braces","get(7)","Java method"],
    ["file","200 OK","User 7 as JSON"]
  ], "Spring binds the path variable to the method argument.")],
  ["Spring Data JPA and N+1 queries", parts("Loading items for 20 orders", [
    ["database","Lazy lookup","1 order query + 20 item queries"],
    ["layers","Fetch join","1 query for orders and items"]
  ], "Inspect the SQL and the number of returned rows before choosing a fetch strategy.")],
  ["List, Set and Map", parts("Three visits by two customers", [
    ["list","List","A, B, A"],
    ["users","Set","A, B"],
    ["braces","Map","A × 2, B × 1"]
  ], "The list remembers order. The set keeps distinct people. The map tracks totals.")],
  ["HashMap, equals and hashCode", flow("Looking up a product", [
    ["file","Key","Product P7"],
    ["filter","Hash","Find the bucket"],
    ["check","Equality","Match P7 and read 12"]
  ], "Different keys can share a bucket. Equality decides which entry matches.")],
  ["Stack, heap and garbage collection", flow("Finishing a report", [
    ["file","Stack frame","Local variable points to a list"],
    ["layers","Heap","The list holds report rows"],
    ["refresh","Method returns","The local reference disappears"]
  ], "A reachable cache keeps the list alive. With no path to it, the list is eligible for garbage collection. Collection can happen later.")],
  ["Indexes and query plans", flow("Finding one order", [
    ["search","Lookup","Order ID 42"],
    ["list","Index","Locate its entry"],
    ["database","Table","Read matching data"]
  ], "Check the query plan to see whether the database used this path.")],
  ["Signals and computed values", flow("Updating a ticket total", [
    ["panel","Click","Add a ticket"],
    ["zap","Signal","2 tickets become 3"],
    ["wallet","Computed total","3 × 20 = 60"]
  ], "The total is derived from the quantity. The user changes only the quantity.")],
  ["HttpClient, RxJS and switchMap", flow("Searching as you type", [
    ["search","Type “ca”","Start a search"],
    ["refresh","Type “cat”","Switch to the latest"],
    ["panel","Results","Show matches for “cat”"]
  ], "A late result for “ca” no longer updates this view.")],
  ["Inputs, outputs and shared state", flow("Adding one item to a cart", [
    ["panel","Parent","Pass the item as input"],
    ["boxes","Child card","Emit the selection"],
    ["list","Parent","Update the cart"]
  ], "Data travels into the card. The event travels back.")],
  ["JWT validation", flow("Verifying a signed access token", [
    ["file","Token","Read the issuer and claims"],
    ["lock","Verifier","Validate signature, audience and expiry"],
    ["users","Access check","Check permission"]
  ], "A verified identity alone does not authorize access to every order.")],
  ["Authentication and authorization", flow("Opening a private payslip", [
    ["user","Identify","Sign in as Mira"],
    ["lock","Check","Does Mira own it?"],
    ["file","Allow","Show her payslip"]
  ], "When the payslip belongs to another employee, check for permission to view it.")],
  ["Queues and publish/subscribe", parts("One event, two delivery patterns", [
    ["boxes","Work queue","One worker packs the box"],
    ["message","Pub/sub","Shipping and email each receive a copy"]
  ], "Use a queue to share work and separate subscriptions for independent reactions.")],
  ["Retrieval-augmented generation (RAG)", flow("Answering a policy question", [
    ["message","Question","Can I return this?"],
    ["search","Retrieve","Find the policy"],
    ["sparkles","Generate","Use the matching text"]
  ], "Verify that the cited policy supports the answer.")],
  ["Polling, server-sent events and WebSockets", parts("Choosing live updates", [
    ["refresh","Polling","Ask every 10 seconds"],
    ["send","Server-sent events","Receive each score update"],
    ["message","WebSockets","Send and receive chat messages"]
  ], "The required direction and timing of communication guide the choice.")],
  ["Values, types and variable scope", parts("Adding 1 to a form value", [
    ["file","Text input","“2” + 1 gives “21”"],
    ["braces","After conversion","Number(“2”) + 1 gives 3"]
  ], "A text field supplies a string. Convert the value to a number before adding quantities.")],
  ["Primitive types, arrays and unions", flow("Catching a typo in an order status", [
    ["list","Allowed values","pending or paid"],
    ["alert","Type check","Rejects “payed”"],
    ["check","Fix","Use “paid”"]
  ], "A union type lists the values the compiler will accept for this field.")],
  ["Document structure", parts("One product, two labels", [
    ["globe","Browser tab","<title>Notebook</title>"],
    ["panel","Page heading","<h1>Notebook</h1>"]
  ], "The title belongs in the document head. The visible heading belongs in the body.")],
  ["The box model", flow("How much text fits in a 200 px card?", [
    ["panel","Total width","200 px with border-box"],
    ["layers","Both sides","Subtract 24 px padding and 2 px border"],
    ["code","Content","174 px available"]
  ], "Padding sits between the content and the border. Each side uses 12 px of padding and 1 px of border here.")],
  ["Components and templates", flow("Showing a greeting in Angular", [
    ["hexagon","Component","Stores the name Mira"],
    ["braces","Template","Hello {{ name }}"],
    ["panel","Browser","Hello Mira"]
  ], "A template reads the component’s data. The same greeting can display a different name.")],
  ["Components, props and state", flow("Adding a notebook in React", [
    ["file","Props","Parent supplies “Notebook”"],
    ["zap","State","Click changes 1 to 2"],
    ["panel","Rendered card","Notebook × 2"]
  ], "The name comes from the parent. This card keeps its own quantity, so another card can still show 1.")],
  ["Observables, subscriptions and operators", flow("Following bus 7 on a map", [
    ["network","Observable","Positions for all buses"],
    ["filter","Filter","Keep route 7"],
    ["panel","Subscriber","Move the bus on screen"]
  ], "Each new position passes through the filter. Unsubscribe when you leave the map.")],
  ["Node.js and asynchronous I/O", flow("Two requests arrive together", [
    ["database","Request A","Starts a database read"],
    ["zap","Request B","Returns a health check"],
    ["file","Request A","Sends the rows when ready"]
  ], "Node can handle the quick request while the database works. A long synchronous calculation can block both.")],
  ["Spring vs Spring Boot", parts("Starting an orders API", [
    ["leaf","Spring","Connects the controller to the order service"],
    ["layers","Spring Boot","Configures web defaults and starts the server"]
  ], "The two work together. A packaged Spring Boot app can start its embedded server with java -jar orders.jar.")],
  ["Authentication and the security filter chain", flow("Opening a saved order", [
    ["globe","Request","Includes a session cookie"],
    ["lock","Security filters","Restore the user and check access"],
    ["leaf","Controller","Handles the permitted request"]
  ], "A session can identify the signed-in user. The application still needs to check who owns the order.")],
  ["Spring Cloud components", parts("Calling the inventory service", [
    ["plug","Gateway","Routes /orders to the order service"],
    ["search","Discovery","Locates an inventory instance"],
    ["file","Configuration","Supplies the call timeout"]
  ], "When an order needs a stock check, these components help route traffic, locate the service and limit waiting.")],
  ["Monolith vs microservices", parts("Releasing a stock check", [
    ["boxes","Monolith","Deploy the shop as one application"],
    ["network","Microservices","Release inventory separately from checkout"]
  ], "Independent releases can help a busy team. A separate inventory call also introduces network delays and failures.")],
  ["Resources and stateless requests", flow("Checking order 7 from a phone", [
    ["globe","Phone","GET /orders/7 with credentials"],
    ["server","API instance","Checks access and loads order 7"],
    ["file","200 OK","Returns the order as JSON"]
  ], "The request carries the information the server needs. A later request can go to another API instance.")],
  ["Tables, primary keys and foreign keys", flow("Linking two orders to one customer", [
    ["user","Customer","Primary key 7"],
    ["list","Orders 101 and 102","Both store customer_id 7"],
    ["check","Foreign key check","Customer 7 exists"]
  ], "The database can reject an order for customer 99 if no such customer exists.")],
  ["Continuous integration and delivery", flow("Shipping a checkout fix", [
    ["branch","Push","Submit the change"],
    ["flask","CI","Build and run the tests"],
    ["boxes","Delivery","Prepare a release"]
  ], "A failing test can stop this version before it reaches customers. A team can approve the release manually.")],
  ["Regions and Availability Zones", parts("Keeping a store online in one AWS Region", [
    ["alert","Zone A","Its store instance is unavailable"],
    ["check","Zone B","A healthy copy handles requests"]
  ], "A load balancer checks which copies are healthy and can direct new shoppers to Zone B.")],
  ["What happens when you open a URL", flow("Opening a product page", [
    ["search","DNS","Find the server address"],
    ["lock","HTTPS","Connect and request the page"],
    ["panel","Browser","Display the page and product image"]
  ], "The browser reads the HTML to find related files such as the stylesheet and image.")],
  ["LCP, INP and CLS", parts("Three problems on one product page", [
    ["history","LCP","Main photo loads late"],
    ["zap","INP","Filter click feels slow"],
    ["panel","CLS","Banner pushes the button down"]
  ], "Measure loading, response to input and layout stability separately. A faster image alone may leave the click delay unchanged.")],
  ["Time and space complexity", parts("Finding an ID in 1,024 sorted records", [
    ["list","Linear search","May inspect every record"],
    ["filter","Binary search","10 halvings leave one candidate"]
  ], "Binary search can discard half the remaining records at each step because the IDs are sorted.")],
  ["Language models, tokens and context", flow("Answering “When will my order arrive?”", [
    ["message","Question","Ask about order 7"],
    ["search","Context","Find its shipping update"],
    ["sparkles","Answer","Due on Friday, per the carrier"]
  ], "The delivery date comes from the tracking record. Without that record the assistant should say the date is unknown.")],
  ["Source code, bytecode and machine code", flow("Running a cart calculation", [
    ["code","Java source","Cart.java"],
    ["terminal","Compiler","Produces Cart.class bytecode"],
    ["coffee","JVM","Can compile busy methods to machine code"]
  ], "The CPU executes machine instructions. A JVM can interpret bytecode or compile it as the program runs.")],
  ["Requirements, APIs and high-level design", flow("Keeping one seat for one passenger", [
    ["panel","Booking page","Select seat A7"],
    ["server","Reservation API","Request a hold"],
    ["database","Storage","Allow one active hold for A7 on this trip"]
  ], "If two people tap at once, only one should get the hold. That rule guides the storage design.")],
  ["SOLID principles", parts("Changing the layout of a receipt", [
    ["file","Formatter","Decides what the receipt looks like"],
    ["send","Delivery service","Sends the finished receipt"]
  ], "A new layout changes the formatter. The mail service keeps working as before. This illustrates single responsibility.")],
  ["Unit, integration and end-to-end tests", parts("Checking a 10% discount", [
    ["braces","Unit","100 becomes 90"],
    ["database","Integration","Order total 90 is saved"],
    ["globe","End to end","Buyer sees 90 on the receipt"]
  ], "Each test checks a different boundary. If the calculation passes and the saved total fails, inspect the write path.")],
  ["Working tree, staging area and commits", flow("Committing only a bug fix", [
    ["file","Working tree","Fix plus unfinished styles"],
    ["check","Staging area","Select just the fix"],
    ["branch","Commit","Record the fix"]
  ], "The unfinished styles stay on your computer. Review staged changes before committing.")],
  ["Browser, CDN and application caches", parts("Opening the shop a second time", [
    ["globe","Browser","Reuses a logo"],
    ["cloud","CDN","Serves a nearby copy of a photo"],
    ["server","Application","Reads product details from Redis"]
  ], "Each layer can reuse a different response. Price changes need a plan for updating old copies.")],
  ["How requests cross a network", parts("Requesting a page over HTTP/1.1", [
    ["file","HTTP","What to request, such as GET /shop"],
    ["plug","TCP","Deliver bytes in order"],
    ["network","IP","Address and route packets"]
  ], "The same request uses several layers. Each handles a different part of getting a page to the browser.")],
  ["Structuring an answer with STAR", flow("Explaining a late report", [
    ["history","Situation","Two imports overlapped"],
    ["file","Task","Restore the morning report"],
    ["refresh","Action","Separate the schedules"],
    ["check","Result","Next report arrived on time"]
  ], "Use a real incident you can explain. Include your own decision and how you checked the result.")],
  ["CTC, gross pay and take-home pay", parts("Reading an offer letter", [
    ["file","CTC","May include employer contributions"],
    ["list","Gross pay","Earnings before deductions"],
    ["wallet","Take-home","Pay after deductions"]
  ], "Use the written breakdown to separate cash pay from employer costs, then check the payslip for deductions.")],
  ["Infrastructure as code", flow("Adding a network with Terraform", [
    ["file","Configuration","Describe the network"],
    ["search","Plan","Review proposed changes"],
    ["cloud","Apply","Create approved resources"]
  ], "The configuration can go through review with the application code. The plan shows what Terraform proposes to change.")],
  ["Technical decisions and trade-offs", flow("Deciding how to speed up an API", [
    ["gauge","Measure","Find the slow database call"],
    ["braces","Experiment","Try a smaller query"],
    ["check","Evaluate","Repeat the same load test"]
  ], "Share the before and after measurements with the team before considering a more costly database change.")],
  ["Lists, tuples, sets and dictionaries", flow("Counting unique visitors in Python", [
    ["list","visits","[7, 4, 7]"],
    ["users","set(visits)","{4, 7}"],
    ["braces","len(set(visits))","2 visitors"]
  ], "The list records every visit. Building a set removes duplicate visitor IDs.")],
  ["Linux file locations", parts("A service cannot find its settings", [
    ["file","Configuration","Check the documented path under /etc"],
    ["list","Messages","Read the journal or logs under /var/log"]
  ], "A startup message may identify the exact file the service tried to read.")],
  ["Logs, metrics and traces", flow("Why did checkout take five seconds?", [
    ["gauge","Metric","Shows a latency spike"],
    ["network","Trace","Locates a slow shipping call"],
    ["file","Log","Records a shipping timeout"]
  ], "Follow one request ID from the trace to the matching log entry to investigate the delay.")],
  ["Agile delivery and feedback", flow("Helping support find orders", [
    ["search","First release","Search by order ID"],
    ["users","Feedback","Callers often lack the ID"],
    ["refresh","Next change","Offer a customer filter"]
  ], "A small usable change gives support agents something concrete to try before the team decides what comes next.")],
  ["Matching skills to a role", flow("Preparing for a Spring interview", [
    ["list","Role asks for","REST APIs and SQL"],
    ["code","Your experience","Describe an endpoint you owned"],
    ["flask","Evidence","Explain a query and its test"]
  ], "Pick an example from your own work. Be clear about the part you handled yourself.")],
  ["ETL vs ELT", parts("Preparing sales data for reports", [
    ["filter","ETL","Clean the data, then load the report table"],
    ["database","ELT","Load permitted rows, then transform in the warehouse"]
  ], "Both produce data for analysis. The key difference is where the transformation runs.")],
  ["How does the confirmation reach the screen?", flow("The response takes the return path", [
    ["server","Orders API","201 Created"],
    ["globe","Gateway","Forwards the response"],
    ["panel","Browser","Shows order #42"]
  ], "The shopper sees confirmation even if the email is still pending.")],
]);

examples.set("INNER JOIN and LEFT JOIN", examples.get("SQL joins"));
