// A cold open, a mid-story question and a closing decision for each chapter.
// Each beat carries real data which is also used by the animation renderer.
export const direction = {
 rest:["quantity: 2","Shop website","Warehouse",
  "Welcome to a quick guide to web APIs. We’ll compare REST and SOAP, then see how JSON and XML describe the same order for a website and a warehouse.",
  "Does XML always mean SOAP?","REST can return XML","XML is a way to write data, while SOAP sets rules for the message around it.",
  "REST or SOAP?","JSON or XML?","REST is a design style and SOAP is a messaging protocol. JSON and XML are formats, so a REST API can use either one.",
  "Start with the client","For the website, choose REST with JSON for easy browser support, and for the warehouse, follow its required SOAP contract."],
 "angular-http":["POST","One click","Two orders?",
  "Welcome to a quick guide to Angular’s HTTP client. We’ll follow a button click and find out why one click can sometimes send two orders.",
  "Does creating a request send it?","Wait for subscribe","With Angular’s HTTP client, storing the observable in a variable alone sends nothing, so an empty network panel can be a useful clue.",
  "Register the client","Subscribe once","Register the client before injecting it. Give a single piece of code responsibility for sending the order and handling the response.",
  "Count calls in Network","Before changing the backend, count the actual requests from a single click and check which code started each one."],
 mvc:["2","Request body","Java object",
  "Welcome to Spring MVC. We’ll follow a request into a Java controller and see how Spring catches a bad quantity before the method runs.",
  "Can the controller reject zero before it runs?","Validation runs first","With request body validation configured, Spring can reject a zero quantity before the first line of your handler executes.",
  "Map and validate","Keep pricing in the service","Spring routes the request and validates the object. The service applies the business rules, and the repository handles storage.",
  "Find the first failed step","Check the path, headers and input first, then look at the service and database if the controller actually ran."],
 jakarta:["Filter","javax","jakarta",
  "Welcome to a quick guide to the move from javax to Jakarta. We’ll fix a filter that stopped loading and learn which Java imports can stay as they are.",
  "Did every javax package move?","DataSource stays","The standard database connection source keeps its Java X name because it belongs to standard Java.",
  "Check full type names","Align the runtime","A package change can alter the identity of a class. Match the framework, its dependencies and the servlet container before deploying.",
  "Migrate one major line at a time","Upgrade in small steps and check both successful requests and invalid input after each step."],
 checkout:["Cart","Blue notebook","Paid receipt",
  "Welcome to a quick tour of how a web order works. We’ll follow Maya’s cart from Angular through Spring to the database and see why a saved order can still disappear.",
  "Does save() guarantee a commit?","The transaction can still roll back","Our repository joined the service transaction, so the database can still undo the insert if a later step fails.",
  "Trace the request","Check the commit","Follow the product code and quantity from the browser through the controller and service to the repository. Look for a successful commit before treating the order as stored.",
  "Check the transaction boundary","When an order goes missing, check which method owns the transaction and whether it committed or rolled back."],
 identity:["Maya","Sign in","Check access",
  "Welcome to a quick guide to sign-in and access control. We’ll follow Maya through two factors and learn why signing in lets her open only her own receipts.",
  "Two passwords, two factors?","Still one category","Both passwords prove knowledge, so a second password alone cannot demonstrate possession of a security key.",
  "Establish identity","Check permission","Open ID Connect gives the client a way to identify the user. The API still decides which actions that user can perform.",
  "Check access on every order","Let the provider handle sign in, and check the caller’s permission against the actual order on the server."],
 tokens:["10:15","Valid token","Expired token",
  "Welcome to a quick guide to sessions and access tokens. We’ll check a signed JWT and see why the same request works at ten fourteen and fails a minute later.",
  "Is a signed token private?","Readable claims","A signature helps detect changes, but someone holding the token may still read the payload.",
  "Verify the claims","Check ownership","Verify the signature, issuer, audience and time window. Then check permission to read this particular receipt.",
  "Renew only when appropriate","Renew an expired credential when the session allows it, and investigate missing permissions separately."],
 scale:["120/s","Traffic spike","Two replicas",
  "Welcome to load balancing and scaling. A sale brings more shoppers than one server can handle. Let’s divide the traffic and find the next bottleneck.",
  "Can two replicas survive one failure?","120 exceeds 80","If each copy can handle eighty requests per second, a single remaining copy cannot handle one hundred and twenty.",
  "Distribute requests","Measure the queue","A balancer routes calls to ready servers. An autoscaler adjusts the number of copies using the metrics you choose.",
  "Scale the bottleneck","Check whether work is waiting for a processor, a database connection or another service before adding replicas."],
 threads:["10 slots","100 workers","10 connections",
  "Welcome to Java threads and database connection pools. We’ll see how a hundred requests can share just ten connections, and what happens when they’re all busy.",
  "Does a thread own a database session?","Borrow and return","The same connection can serve many unrelated requests over time when each borrower returns it promptly.",
  "Threads run work","Pools limit access","Virtual threads can make some waits cheaper. A bounded pool still controls the number of database connections in use.",
  "Count across every replica","Size the pool against the total database budget, and measure waiting time before raising the limit."],
 sql:["42","One million rows","One match",
  "Welcome to a quick guide to SQL indexes. We’ll find order forty two among a million rows and see when the database can skip a disk read.",
  "Does every index hit read the disk?","A page can be cached","A page found in the database buffer cache can be read from memory even though a durable copy exists on disk.",
  "Narrow the search","Check the row","The index points us toward likely matches. The engine checks row visibility and the conditions in our query.",
  "Read the plan first","Use the estimated plan to see how the database expects to find the row before deciding to add an index."],
 memory:["$40","Calculate","Save",
  "Welcome to a quick tour of Java memory and storage. We’ll follow a price calculation through the processor and memory, then see what survives a power failure.",
  "Does collecting an object delete an order?","The row survives","The garbage collector reclaims unused Java objects, while the database manages its own persistent rows.",
  "Working memory","Durable storage","A stack frame records a method call and a heap object can outlive it. Durable logging helps the database recover after a crash.",
  "Separate memory from durability","For any piece of data, ask who owns it, how long it must live, and what should happen after a restart."],
 payment:["$40","Charge sent","Reply lost",
  "Welcome to payment gateways and safe retries. We’ll see what happens when the bank approves Maya’s payment but the reply never reaches the shop.",
  "Can a success event arrive twice?","Yes, deduplicate it","A provider may deliver an event again if the first acknowledgement gets lost, so the order update must be safe to repeat.",
  "Reconcile retries","Verify payment","A timeout leaves the outcome uncertain. Check the provider’s trusted record and confirm the amount, currency and order before fulfillment.",
  "Fulfill an order once","Treat the redirect as a cue to check status, and make the server responsible for deciding when to ship."],
 sagas:["2 held","Reserve stock","Card declined",
  "Welcome to the saga pattern in microservices. We’ll compare two ways to release Maya’s reserved notebooks when her card is declined.",
  "Does a timeout mean declined?","The result is unknown","The payment might have succeeded before a connection broke, so resolve that uncertainty before undoing the reservation.",
  "Commands or events","Compensate safely","Orchestration coordinates commands, while choreography relies on events. Both approaches need recovery actions that can safely run again.",
  "Make recovery visible","Choose a coordinator when one place to track progress helps, or events when independent reactions are easier to manage."],
 choices:["v7","Build image","Run copies",
  "Welcome to a quick guide to choosing software tools. We’ll use the shop to see which tools can replace each other and why Docker and Kubernetes often work together.",
  "Does Kubernetes need Docker Engine?","A compatible runtime works","A cluster can run a compatible image built by Docker even when the nodes use a different container runtime.",
  "Compare the job","Preserve the contract","Two products may overlap for one responsibility. Check the other jobs, integration points and migration costs before replacing either one.",
  "Choose the simplest fit","Write down the job first, then choose the smallest set of tools that can meet the actual requirements."]
};

import { decisions } from "./syllabus.js";

export function sourceAt(film,index){
  const raw=film.origin.indexOf(index);
  return film.sources?.[raw]??[film.id,raw];
}
// A worked diagnosis belongs next to the demonstration, before the recap.
// Each pair of labels appears as its matching line is spoken.
const cases = {
  checkout:["Why recalculate the price?", "Browser input|NB-7, quantity 2", "Server lookup|2 at $20 each = $40",
    "Anyone can edit a price in a browser, so the server accepts a product code and a quantity.",
    "The order service looks up the price in the catalog and calculates the total before saving."],
  rest:["Why did the warehouse reject the order?", "Plain XML|<order>42</order>", "SOAP 1.2|application/soap+xml",
    "The warehouse expects a SOAP envelope, so a plain order element is not enough.",
    "Read its WSDL contract, match the operation and namespace, then send the envelope with the correct content type."],
  "angular-http":["The click sends nothing", "No HttpClient provider|NullInjectorError", "Application providers|provideHttpClient()",
    "An injector error means Angular could not supply the client, so no request left the browser.",
    "In a standalone app, register the HTTP client in the application providers and then check the network panel again."],
  mvc:["Which request failed?", "405 Method Not Allowed|GET /orders", "415 Unsupported Media Type|POST /orders  +  text/plain",
    "For a controller that accepts only post, check the method first if you see a four oh five.",
    "If you see four fifteen, compare the content type with what the handler accepts, such as JSON."],
  jakarta:["Find the incompatible library", "Tomcat 9|javax.servlet.Filter", "Tomcat 10.1|jakarta.servlet.Filter",
    "An older filter library can still reference the old servlet interface after you upgrade.",
    "Choose a compatible build of that library and test it with the new servlet container."],
  identity:["Check the return address", "Registered callback|https://shop.example/login", "Requested callback|https://shop.example/login/",
    "The client registered this exact return address with the identity provider.",
    "An extra slash can fail the comparison, so check the scheme, port and path before changing your login code."],
  tokens:["Two different access failures", "401  •  Invalid credential|Check expiry and issuer", "403  •  Access denied|Check role and order owner",
    "An expired access token can require renewal or a new sign in.",
    "If the token is valid but the user lacks permission, refreshing it repeatedly will not grant access."],
  scale:["Find the unreachable server", "NGINX upstream|orders:8080", "Application listener|orders:8081",
    "A bad gateway response can mean the proxy could not reach its destination.",
    "Here the app listens on a different port, so correct the upstream address before adding replicas."],
  threads:["Why did the pool fill up?", "HikariCP|10 of 10 connections busy", "Trace one transaction|Waiting for an external API",
    "A pool timeout tells us that a caller waited too long to borrow a connection.",
    "If a slow remote call holds a database connection open, shorten the transaction before increasing the pool size."],
  sql:["A fast plan can still wait", "PostgreSQL|Index lookup on order 42", "Lock wait|Another update is still open",
    "An index can locate the row quickly while a competing update still holds its lock.",
    "Check lock waits alongside the query plan, and remember that explain analyze actually runs the statement."],
  memory:["The heap looks fine", "JVM heap|400 MB in use", "Container limit|512 MB for the whole process",
    "The heap figure leaves out native memory, thread stacks and other costs.",
    "Check total process memory alongside the heap, using Java Flight Recorder to investigate allocation pressure."],
  payment:["A payment notification arrives twice", "First delivery|Event 72  •  Apply once", "Retry of the same event|Event 72  •  Already recorded",
    "After verifying the provider signature, store the event identifier and the payment update in one transaction.",
    "A unique event identifier lets a retry acknowledge the previous result without crediting the order again."],
  sagas:["A cancellation arrives twice", "Release stock|Reservation 12 is active", "Retry release|Reservation 12 is closed",
    "The inventory service can receive the same compensation more than once.",
    "Record which reservation was released so a duplicate message cannot add the stock back twice."],
  choices:["Changing a web server", "Default starter|spring-boot-starter-tomcat", "Alternative starter|spring-boot-starter-jetty",
    "In a servlet application, remove the default server dependency before bringing in its replacement.",
    "Keep the controller and repeat the same request tests to check that the replacement behaves as expected."]
};

export function present(film){
  const [why,gain,cost,pro,con]=decisions[film.id];
  const [prop,left,right,hook,question,reveal,fact,a,b,summary,decision,verdict]=direction[film.id];
  const cut=film.factAfter??Math.ceil(film.scenes.length/2);
  const intro=hook.split(/(?<=\.) /);
  const [caseTitle,first,second,observation,diagnosis]=cases[film.id];
  const scenes=[
    ["Welcome","welcome",...intro.map((_,i)=>i?right:left),hook],
    ...film.scenes.slice(0,cut),
    ["Did you know?","fact",question,reveal,question.replace("save()","calling save")+"\n"+fact],
    ...film.scenes.slice(cut),
    [caseTitle,"diagnosis",first,second,observation+" "+diagnosis],
    [why,"rows","check|Benefit|"+gain,"alert|Trade-off|"+cost,pro+" "+con],
    ["Key takeaways","recap",a,b,summary],
    ["Verdict","verdict",decision,verdict]
  ];
  // A newline keeps two phrases on one visual. [[...]] identifies the
  // term to display and replay when the narrator names it.
  const beats=scenes.map((scene,i)=>{
    const text=scene.at(-1);
    const lines=scene[1]==="fact"?text.split("\n"):text.split(/(?<=\.) /);
    if(lines.length!==scene.length-3)throw Error(film.id+" / "+scene[0]+" cue mismatch");
    const groups=lines.map(line=>line.split("\n").map(phrase=>({
      text:phrase.replace(/\[\[([^\]]+)\]\]/g,"$1"),
      term:phrase.match(/\[\[([^\]]+)\]\]/)?.[1]
    })));
    scenes[i]=[...scene.slice(0,-1),groups.flat().map(p=>p.text).join(" ")];
    return groups;
  });
  return {...film,prop,destination:right,scenes,beats,origin:film.scenes.map((_,i)=>i+1+(i>=cut?1:0))};
}
