// Three voice cues per code panel. Keep the actual wire data visible during narration.
const code = (heading,lines,voice)=>[heading,"code",...lines.map(([body,tip],i)=>[i+1,body,tip].join("|")),voice];
const parts=[
{
 id:"rest", badge:"R", title:"REST and JSON", icon:"plug",
 question:"What exactly goes over the wire when Maya orders two notebooks?",
 links:[["HTTP · Methods and status codes","https://www.rfc-editor.org/rfc/rfc9110.html"],["JSON · Data types","https://www.rfc-editor.org/rfc/rfc8259.html"],["REST · Architectural constraints","https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm"]],
 scenes:[
 ["The same shop, two different screens","flow","panel|Browser|Shop website","plug|Orders API|Shared contract","server|Backend|One price rule",
 "Maya can buy notebooks from a browser or a phone app. The phone and the browser follow the same rules for sending an order.\nThis shared interface is called an [[API]], short for application programming interface. The shop uses one price rule, so both screens show forty dollars."],
 ["Four terms that sound alike","stack","map|REST|Design around resources","globe|HTTP|Methods, headers and status","file|JSON or XML|Ways to represent the data",
 "Our shop gives each order an address, like slash orders slash forty two.\nThe design style we’re using is called [[REST]]. The rules for sending a request and reading the response are part of a protocol called [[HTTP]]. JSON and XML are two ways to write the data inside those messages."],
 code("Read the first three lines",[
 ["POST /orders HTTP/1.1","Method + path + HTTP version"],
 ["Content-Type: application/json","What I am sending"],
 ["Accept: application/json","What I want back"]],
 "Read the first line as a command to create an order. How does the shop know the body is JSON?\nThe header that says what we’re sending is called [[Content-Type]]. We also want JSON in the reply.\nThe header that tells the server which formats we can read is called [[Accept]]."),
 code("The request body is a JSON object",[
 ['{ "productId": "NB-7",',"A string identifies the notebook"],
 ['  "quantity": 2',"A number tells the shop how many"],
 ['}',"The shop looks up the price itself"]],
 "Here we write the product code as a field and a value in double quotes.\nThis data format is called [[JSON]], short for JavaScript Object Notation. The next field says how many, and the number two has no quotes. The shop already knows the price, so it calculates two times twenty dollars."),
 code("The server creates order 42",[
 ["HTTP/1.1 201 Created","The order exists"],
 ["Location: /orders/42","Its address for future reads"],
 ['{"id":42,"totalCents":4000,"status":"PENDING"}',"Payment still needs confirmation"]],
 "Two oh one means the shop created the order. Location gives us its address, slash orders slash forty two. Four thousand cents means forty dollars, and pending means we’re still waiting for payment."),
 code("Read, replace or change a field",[
 ["GET /orders/42","Read the order"],
 ["PUT /addresses/7","Replace the full address at this URL"],
 ["PATCH /addresses/7","Change a field if the API supports it"]],
 "Use GET to read order forty two. Use PUT to replace the whole delivery address. If the API supports it, use PATCH to change just the apartment number."),
 ["A timeout is not a rejection","flow","send|POST|Key attempt-9","history|Reply lost|Did it save?","database|Retry|Same key → #42",
 "Before sending the order, the browser gives this attempt a unique label, attempt nine.\nThat label is called an [[idempotency key]]. The shop saves order forty two, but the reply gets lost.\nA fresh order could charge Maya twice. We retry the same request with the same key, and the shop returns order forty two again.\nGetting the same effect when we repeat an operation is called [[idempotence]]."],
 code("Troubleshoot the failed request",[
 ["400 Bad Request","Malformed JSON or an invalid quantity"],
 ["415 Unsupported Media Type","Body format is unsupported"],
 ["406 Not Acceptable","Requested response format unavailable"]],
 "If quantity is zero, our API returns four hundred and explains which field failed validation. If an XML body reaches a JSON only endpoint, check the content type for a four fifteen error. If the client demands XML back and the server only produces JSON, it can respond with four oh six."),
 ["Which contract would you choose?","rows","panel|Shop and mobile app|REST with JSON","file|Partner requires a WSDL|Use its SOAP binding",
 "For clients that read and update orders using standard HTTP methods, a REST style JSON API is a practical fit. For a warehouse that requires a particular SOAP operation, use its published contract, even if your own browser still uses JSON."]
 ]
},
{
 id:"soap", badge:"X", title:"SOAP and XML", icon:"file",
 question:"The warehouse sent a WSDL. Can we still use our JSON API?",
 links:[["W3C · SOAP 1.2 envelope and faults","https://www.w3.org/TR/soap12-part1/"],["W3C · WSDL 1.1","https://www.w3.org/TR/wsdl.html"],["Spring · Producing a SOAP service","https://spring.io/guides/gs/producing-web-service/"]],
 scenes:[
 ["The warehouse speaks a different language","flow","panel|Shop|JSON order #42","plug|Adapter|Translate fields","boxes|Warehouse|SOAP operation",
 "The browser already knows how to read our JSON order. A small piece of code translates our order into the warehouse message.\nThis translator is called an [[adapter]]. The warehouse can keep its existing software while our website changes independently."],
 ["Why agree on a contract first?","stack","history|Custom XML|Partners guess field meanings","file|XSD|Names, types and required fields","book|WSDL|Operations, binding and address",
 "Two teams can both write XML and still disagree about whether a quantity is text or a number. A schema can require the quantity to be a positive integer.\nThe language used to write this schema is called [[XSD]], or XML Schema Definition. The warehouse also describes the operation, its address and how to call it.\nThis service description language is called [[WSDL]]."],
 code("XML alone is just data",[
 ['<order id="42">',"An element with an attribute"],
 ['  <quantity>2</quantity>',"Text inside a child element"],
 ['</order>',"The closing tag matches the opening tag"]],
 "Here is order forty two written with tags instead of braces.\nThis format is called [[XML]], short for Extensible Markup Language. The quantity is child content, and a schema can require a positive integer here. This document is XML, and we could return it directly from a REST endpoint without wrapping it in SOAP."),
 code("SOAP adds a message envelope",[
 ['<s:Envelope xmlns:s="…/soap-envelope">',"SOAP 1.2 namespace shortened here"],
 ['  <s:Header> … </s:Header>',"Optional message metadata"],
 ['  <s:Body> … </s:Body>',"Operation or result goes here"]],
 "The warehouse wraps the stock check in an XML envelope with a namespace identifying the version.\nThe messaging protocol that defines this envelope is called [[SOAP]]. An optional header can carry agreed metadata, like a tracking identifier or message security information. The required body carries the operation or response, and the full envelope is in the worked example below."),
 code("Inside the body, request a stock check",[
 ['<w:CheckStock xmlns:w="urn:warehouse">',"Operation in the warehouse namespace"],
 ['  <w:productId>NB-7</w:productId>',"Match the exact schema field"],
 ['</w:CheckStock>',"The operation is now complete"]],
 "The letter W stands for the warehouse namespace shown here. That namespace and the spelling of product ID must match the warehouse contract. Close the stock check, the body and the envelope, then send the message to the warehouse."),
 ["Version mismatch at the door","rows","file|SOAP 1.1|Usually text/xml over HTTP","file|SOAP 1.2|application/soap+xml",
 "An older SOAP one point one binding commonly expects text slash XML and a separate SOAP action header. A SOAP one point two binding uses a different envelope namespace and media type, so changing just the header can still produce a version mismatch."],
 ["How Spring finds the method","flow","braces|Generated types|From the schema","leaf|@PayloadRoot|Namespace + name","server|@Endpoint|Check inventory",
 "With Spring Web Services we can generate Java message classes from the warehouse schema. Spring matches the namespace and local name of the first body element against a payload root annotation. The endpoint method receives the mapped request and returns a response that Spring converts back into XML."],
 ["Read a fault before retrying","stack","alert|Sender fault|Check namespace and required fields","history|Receiver fault|Check service availability","refresh|Lost response|Reconcile before trying again",
 "A sender fault can mean the request needs correction, so resending it unchanged will not help. A receiver fault points to a processing problem and may justify a later retry. When an operation actually reserves stock, check its outcome first so a lost response does not reserve the same items twice."],
 ["Choose the smallest contract that fits","rows","file|Only a file is required|Exchange validated XML","lock|SOAP binding required|Follow the agreed policies",
 "If a partner asks for a nightly XML file, check the schema and delivery method before building any web service. If the contract requires SOAP and message level signatures, implement those policies explicitly because an envelope alone does not secure data."]
 ]
},
{
 id:"angular-http", badge:"A", title:"Angular and HttpClient", icon:"panel",
 question:"Why did one click send two requests, or none at all?",
 links:[["Angular · Making requests","https://angular.dev/guide/http/making-requests"],["Angular · Setting up HttpClient","https://angular.dev/guide/http/setup"],["Angular · Version compatibility","https://angular.dev/reference/versions"]],
 scenes:[
 ["From form submission to an event","rows","history|Traditional form|Browser navigates to a new page","panel|Angular component|Update a small part of the page",
 "A traditional order form can submit data and let the server return a whole new page, which is still fine for many sites. In a checkout we want to keep the cart visible and change only its status, so Angular can handle the click and request data in the background."],
 code("Where does the click go?",[
 ['<button (click)="placeOrder()">',"Angular listens for the click event"],
 ['  Place order',"Text the shopper sees"],
 ['</button>',"Use type=button inside a form"]],
 "The parentheses connect a click on this button to the place order method.\nIn Angular this is called [[event binding]]. The text inside the button gives the shopper a name for the action. If this lives inside a form, choose either a submit handler or a plain button to avoid triggering two paths."),
 ["Give Angular an HTTP client","flow","boxes|@angular/common|HTTP package","plug|provideHttpClient()|Register provider","braces|inject(HttpClient)|Use in a service",
 "Angular provides an HTTP client for sending the order. Older apps often imported a module, while a standalone app can register the client in its configuration. Angular supplies the HTTP client to the order service.\nProviding an object with what it needs this way is called [[dependency injection]]."],
 code("Create a typed request",[
 ['const body = { productId: "NB-7", quantity: 2 };',"A JavaScript object"],
 ['const result = http.post<Order>("/orders", body);',"The return value is an Observable"],
 ['result.subscribe(order => show(order.id));',"Subscription starts the HTTP call"]],
 "The body is a JavaScript object, and the HTTP client serializes it as JSON. Calling post gives us a description of a request that can deliver a result later.\nThis is called an [[Observable]]. Calling subscribe starts the HTTP request and tells Angular how to handle the reply.\nThat connection to the result is called a [[subscription]]."),
 ["Why did I get two orders?","flow","file|One Observable|Request instructions","users|Two subscribers|Two executions","alert|Two POSTs|Possible duplicates",
 "Creating an observable without subscribing can explain a completely empty network panel. Subscribing to that same request in two places can send two separate calls. Watch for both a manual subscription and a template subscription, then keep one owner for the write and handle retries safely on the server."],
 ["Can the browser still handle clicks?","flow","panel|Click handler|Schedule work","globe|Network|Request in flight","refresh|Callback|Update the view",
 "The click handler finishes quickly, returning control to the browser. The network operation can proceed while the main JavaScript thread handles another event. When the result is ready the callback runs, so keep that callback short too or a large calculation can freeze the screen."],
 ["A type is not a runtime check","rows","braces|Expected type|id is a number","alert|Unexpected body|id is missing",
 "The generic order type helps the TypeScript compiler catch mistakes when you write code. It cannot guarantee that a remote server returns a valid order, so validate uncertain responses before using fields such as the identifier."],
 ["Where should I look first?","stack","search|No request|Check handler and subscription","globe|OPTIONS fails|Check allowed origin and headers","server|POST returns 400|Read the response body",
 "Use the browser network panel and start with the click handler if there is no request. Sometimes the browser first asks which origins, methods and headers the server allows.\nThat permission check is called a [[CORS preflight]]. For a bad request that reached the server, compare the actual JSON with its validation rules and show the shopper a useful field error."]
 ]
},
{
 id:"mvc", badge:"S", title:"Inside Spring MVC", icon:"leaf",
 question:"Who turns the JSON into Java, validates it and writes the response?",
 links:[["Spring · Request processing","https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/sequence.html"],["Spring · Request body validation","https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/requestbody.html"],["Spring Boot · Starters","https://docs.spring.io/spring-boot/reference/using/build-systems.html"]],
 scenes:[
 ["Why put a framework on top of HTTP?","rows","history|Handwritten servlet|Parse, route, convert, respond","leaf|Spring MVC|Map requests to Java methods",
 "Imagine writing a servlet that reads a stream of bytes, parses fields, calls the shop and builds a response, then repeating that work for returns and refunds. Spring MVC centralizes those repeated tasks so we can focus on a method for each operation, while the servlet container still handles the connection."],
 ["What is in the starter?","stack","boxes|spring-boot-starter-webmvc|Spring MVC and JSON support","server|Embedded Tomcat|Accept HTTP traffic","check|spring-boot-starter-validation|Check field constraints",
 "In Spring Boot four the web MVC starter groups compatible web dependencies, with Jackson for JSON. Embedded Tomcat is the default server, so a separate server installation is usually unnecessary. Add the validation starter when you need a provider that can enforce rules on fields."],
 ["Before the first request","flow","coffee|main method|Start Spring","leaf|Application context|Create beans","plug|Wiring|Inject dependencies",
 "The main method starts Spring and creates a container for application objects. Spring manages objects such as our controller and order service.\nAn object managed by Spring is called a [[bean]]. Spring finds the service and passes it to the controller’s constructor.\nThis is called [[constructor injection]]."],
 ["Trace the incoming request","flow","server|Tomcat|Parse HTTP","lock|Filter chain|Security checks","route|DispatcherServlet|Find handler",
 "Tomcat receives the request and prepares Java objects for the incoming message and outgoing response. Filters can reject an unauthenticated call before it reaches the controller. One Spring component looks up the method that matches the request.\nIt’s called the [[DispatcherServlet]]."],
 code("Map the request to one method",[
 ["@RestController","Write return values into the HTTP response"],
 ['@PostMapping("/orders")',"Match POST on this path"],
 ["create(@Valid @RequestBody NewOrder input)","Read JSON and validate the object"]],
 "These are selected lines from the controller, starting with an annotation that tells Spring to write the returned data into the response. The annotation that connects this path to a POST handler is called [[@PostMapping]]. Request body asks a message converter to build a Java object, and valid triggers checks before the method runs."),
 code("What does the input look like?",[
 ["record NewOrder(","A small data transfer object"],
 ["  @NotBlank String productId,","Reject missing or blank product codes"],
 ["  @Min(1) int quantity) {}","Reject zero and negative quantities"]],
 "A Java record gives our input named fields without exposing the database entity. The product code must contain something besides spaces. The quantity must be at least one, so a request for zero notebooks can fail before the service touches stock."),
 ["Where does the price rule belong?","flow","plug|Controller|Read input","leaf|Service|Check price and stock","database|Repository|Store order #42",
 "The controller passes the validated input along with the authenticated customer's identity. The service checks the price and stock together with the order update.\nHere we mark its transaction boundary with [[@Transactional]]. The repository stores the order, and a successful commit lets the service report that the order was saved."],
 code("Return a created response",[
 ['URI url = URI.create("/orders/" + order.id());',"Build the new resource address"],
 ["return ResponseEntity.created(url)","Set 201 and Location"],
 ["    .body(order);","Serialize the result as JSON"]],
 "The controller builds an address using the identifier assigned to the order. The response builder sets a created status and a location header. Jackson converts the Java object into JSON for the response body.\nThat conversion is called [[serialization]]."),
 ["Find the first failing boundary","stack","alert|404 or 405|Path or method mismatch","file|400 or 415|Body or media type mismatch","gauge|500|Inspect the server exception",
 "For a missing handler, compare the path including any prefix, then check the HTTP method. For a bad request, look for malformed JSON or failed validation, and check the content type when the format is unsupported. For an unexpected server exception, follow a request identifier into the logs and return a safe error through controller advice."]
 ]
},
{
 id:"jakarta", badge:"J", title:"From javax to jakarta",icon:"braces",
 question:"Why can an import change break an application that still compiles?",
 links:[["Spring Boot 3 · Migration guide","https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide"],["Tomcat · Compatibility table","https://tomcat.apache.org/whichversion.html"],["Java SE · DataSource","https://docs.oracle.com/en/java/javase/25/docs/api/java.sql/javax/sql/DataSource.html"],["Spring Boot · System requirements","https://docs.spring.io/spring-boot/system-requirements.html"]],
 scenes:[
 ["Why did the names change?","flow","history|Java EE|Enterprise APIs","network|Jakarta EE|Eclipse Foundation","braces|Jakarta EE 9|New package names",
 "Enterprise Java defined shared interfaces so a servlet application could run on compatible servers from different vendors. After stewardship moved to the Eclipse Foundation the platform continued under the name Jakarta EE. Jakarta EE nine moved affected enterprise APIs from javax to Jakarta package names.\nThis change is called a [[namespace migration]]."],
 ["A package name is part of the type","rows","file|javax.servlet.Filter|Older interface","file|jakarta.servlet.Filter|Different interface",
 "An older logging filter may implement the original servlet filter interface, and a compiler with that library installed can accept it. The new server expects Jakarta’s version of the filter interface.\nThe package and type together form its [[fully qualified name]]."],
 code("Move the enterprise imports",[
 ["import jakarta.servlet.Filter;","Intercept a request before the controller"],
 ["import jakarta.validation.Valid;","Trigger validation of nested input"],
 ["import jakarta.persistence.Entity;","Mark a class for persistence"]],
 "For a request filter, replace the old servlet import with the Jakarta servlet package and update the library that provides it. Make the same targeted change for bean validation or your old annotations may be ignored by the new validator. For persistent objects check entity annotations and the persistence provider together, or the application may fail to recognize mapped classes."),
 code("Which imports stay where they are?",[
 ["import javax.sql.DataSource;","A connection source in Java SE"],
 ["import javax.crypto.Cipher;","Java SE cryptography API"],
 ["import java.sql.Connection;","A JDBC connection"]],
 "Data source still belongs to the Java standard platform, so it keeps the Java X package. The same is true for the standard cryptography API shown here. A database connection also keeps its original import, which is why replacing every package name with a single search is unsafe."),
 ["Read the compatibility matrix","stack","history|Boot 2.7 + Tomcat 9|Servlet 4 · javax","leaf|Boot 3 + Tomcat 10.1|Servlet 6 · jakarta","server|Boot 4 + Tomcat 11|Servlet 6.1 · jakarta",
 "Here are three example combinations, starting with a legacy Boot two application on Tomcat nine. The move to Boot three requires Java seventeen or newer and includes the Jakarta transition, with Tomcat ten point one a typical match. Boot four continues with Jakarta on the newer servlet API, so upgrading from three to four is a separate step."],
 ["Upgrade in testable steps","flow","list|Inventory|Dependency tree","boxes|Align|Parent and starters","flask|Verify|Run real requests",
 "First, run the existing tests and list which libraries the application uses. Upgrade one major version at a time, matching Java, the framework and third party filters. Send one valid order and one with quantity zero to check that validation still works."],
 code("An old filter is still on the classpath",[
 ["NoClassDefFoundError: javax/servlet/Filter","A library still references the old type"],
 ["mvn dependency:tree","Find the library and its parent dependency"],
 ["mvn clean verify","Rebuild and run the verification suite"]],
 "A missing Java X servlet class after migration often means that a dependency still targets the old API. A library can bring in an old filter even if you never added that filter yourself.\nThis is called a [[transitive dependency]]. Clean out old bytecode, rebuild and check that the filter actually runs in the intended container."),
 ["What did we accomplish?","rows","check|Correct upgrade|Same order contract, new runtime","alert|Hidden regression|Bad input unexpectedly succeeds",
 "Changing the Java implementation should leave the public order JSON unchanged, so compare the response with the earlier contract. If zero notebooks now pass validation, check the validation starter, the annotation imports and whether the controller still requests validation."]
 ]
}
];

// Preserve the source scene for each illustration, term and legacy link.
const [rest,soap,...clientAndServer]=parts;
const order=[
  ...rest.scenes.slice(0,-1).map((_,i)=>[rest,i]),
  [soap,2],[soap,0],[soap,1],[soap,3],[soap,4],[soap,5],[soap,6],[soap,7],[soap,8],[rest,8]
];
export const apiChapters=[{
  ...rest,title:"Web APIs · REST, SOAP, JSON and XML",
  question:"How can the same order reach a browser as JSON and a warehouse as SOAP?",
  links:[...rest.links,...soap.links,["Microsoft · Designing web APIs","https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design"],["AWS · Comparing REST and SOAP","https://aws.amazon.com/compare/the-difference-between-soap-rest/"]],
  sources:order.map(([part,i])=>[part.id,i]),
  scenes:order.map(([part,i])=>part.scenes[i])
},...clientAndServer];
