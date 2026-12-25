// The three columns describe a typical use in a shop. They aren't an installation checklist.
export const connections = {
  spring: {
    intro:"Spring connects your Java objects. Spring Boot picks sensible defaults and starts the application. Follow a single order through both.",
    dependencies:[
      ["JDK","Builds and runs the Java code. Spring Boot 3 requires Java 17 or later."],
      ["Maven or Gradle","Reads your build file and fetches the libraries it declares. Choose one build tool."],
      ["Web starter","Groups libraries for an HTTP API. A typical Spring MVC application uses an embedded Tomcat server."],
      ["Constructor injection","A service declares the objects it needs. Spring passes them in when it creates that service."],
      ["Spring Data JPA","Optional. Provides repository interfaces. Hibernate commonly implements the persistence rules."],
      ["JDBC driver","Connects Java to your database. Pick a driver for the database you actually use."],
      ["Validation and security","Validation checks whether input makes sense. Security checks who may place or view an order."],
      ["JUnit and Mockito","JUnit runs tests. Mockito can stand in for a real payment client during a test."]
    ],
    mix:["Spring MVC and WebFlux","Both expose HTTP endpoints. MVC suits ordinary blocking calls such as JDBC. WebFlux helps when the whole path uses nonblocking I/O. A blocking database call can still stall a reactive request."],
    trap:["Two orders after a timeout","The order may already be saved when the response is lost. Give each purchase a unique key. On a retry, return the saved result for that key."],
  },
  java: {
    intro:"Java is a programming language. A compiler translates its source code into bytecode that the Java Virtual Machine runs.",
    dependencies:[["JDK","Supplies the compiler and the runtime for running Java programs."],["Java standard library","Provides strings, collections, dates and files. Use BigDecimal or integer cents for money."],["Maven or Gradle","Downloads additional libraries, runs tests and packages your application."],["Spring Boot","Optional framework for a web API. It calls your Java methods and connects services."],["JDBC and database driver","JDBC defines how to talk to a database. A driver implements it for a particular database."],["JUnit and Mockito","Test a class in isolation and substitute external services."]],
    mix:["Reference and value","Java copies a value when you call a method. For an object, that value is a reference. A method can change the object, but assigning the parameter to another object leaves the caller’s variable unchanged."],
    trap:["An item disappears from a HashMap","If a key changes after insertion, its hash may point to another bucket. Use a stable key such as the product ID."]
  },
  angular: {
    intro:"Angular turns data into an interactive screen. A component handles the click, a service talks to the API, and the screen reflects the result.",
    dependencies:[["Node.js and npm","Run build tools and install packages on your development machine."],["TypeScript and Angular core","TypeScript describes your data. Angular supplies components, signals and dependency injection."],["Router and forms","The router selects a screen. Forms capture and validate user input."],["HttpClient and RxJS","HttpClient returns an Observable. RxJS operators let you combine requests and ignore outdated search results."],["Backend API","Stores orders and enforces pricing and access rules. Browser validation helps the user catch mistakes early."],["Playwright or Cypress","Exercise a complete checkout in a browser."]],
    mix:["Signals and Observables","Both can update a screen. A signal holds a current value, such as the cart count. An Observable represents a stream over time, such as search requests."],
    trap:["An old search result overwrites a new one","Typing quickly can start overlapping requests. Use switchMap for searches so the view listens to the latest request. Avoid cancelling writes that must finish."]
  },
  map: {
    intro:"Follow one checkout from a browser click to a saved order. See which tools work together, which ones overlap, and what can go wrong.",
    dependencies:[["Frontend","HTML, CSS and JavaScript handle the page. Angular and React are two ways to organize a complex interface."],["Network","DNS finds the host. HTTPS protects the request. A gateway can route it to the right service."],["Backend","A Java application with Spring Boot can check the shopper, validate the order and calculate the total."],["Storage","A database keeps the order. Redis may cache frequently read details. A message broker can deliver work to another service."],["Delivery","Git keeps the code. Jenkins can run tests. Docker packages the application and Kubernetes can run replicas."],["Operations","Prometheus measures. Grafana displays. Logs and traces help you locate a failing request."]],
    trap:["A double click creates two orders","Disabling the button helps on one device. The server also needs a unique purchase key and a database rule to prevent duplicate requests from succeeding."]
  }
};

// Related components for the rest of the technical library.
export const ecosystem = {
  "under-the-hood":["Source code","Describes what the program should do.","Memory","Holds instructions and data while it runs.","Processor","Executes machine instructions."],
  behavioral:["Situation","Set the scene.","Task","State your responsibility.","Action","Describe what you personally did.","Result","Show what changed and what you learned."],
  leadership:["Problem","State the impact on users and the team.","Decision","Weigh options and explain your trade-off.","Follow-up","Agree on an owner and a way to verify the outcome."],
  agile:["Backlog","Prioritize the problem to solve.","Delivery","Ship a small change that can be tested.","Feedback","Check the result with users and adapt."],
  salary:["Total package","Start with the employer’s total annual cost.","Gross pay","Identify the cash components on the payslip.","Take-home pay","Read the amount after payroll deductions."],
  "job-search":["Role","Identify the skills the job requires.","Résumé","Show where you used those skills.","Interview","Explain one decision and its outcome."],
  html:["Browser","Parses markup into the page structure." ,"CSS","Styles the elements.","JavaScript","Responds to clicks and edits."],
  css:["HTML","Supplies elements to style.","Layout engine","Calculates sizes and positions.","Media queries","Adapt the layout to the screen."],
  javascript:["Browser or Node.js","Runs the program.","Promises","Represent a result that arrives later.","TypeScript","Checks types before the JavaScript runs."],
  typescript:["Type definitions","Describe data and library APIs.","Compiler","Checks types and emits JavaScript.","Runtime","Executes the output. Validate external data when it arrives."],
  react:["JSX","Describes what to render.","State and props","Supply the values that determine the screen.","React DOM","Applies changes to the browser page."],
  rxjs:["Observable","Supplies values over time.","Operators","Transform, combine or filter emissions.","Subscription","Receives results and lets you release resources."],
  nodejs:["V8","Runs JavaScript.","Event loop","Dispatches callbacks as work completes.","npm","Installs packages from the project manifest."],
  "spring-security":["Security filter chain","Checks incoming requests.","Authentication","Establishes the caller’s identity.","Authorization","Checks the action against permissions."],
  "spring-cloud":["Configuration","Shares service settings.","Discovery","Finds the current service instances.","Gateway","Routes requests to services."],
  microservices:["API contract","Defines how callers request work.","Service storage","Keeps each service responsible for its own data.","Message broker","Delivers events between independent services."],
  "rest-api":["HTTP client","Sends a method, URL and optional body.","Handler","Checks input and calls application logic.","HTTP response","Returns a status and any result."],
  "database/sql":["Connection pool","Reuses connections for requests.","Query planner","Chooses how to read tables and indexes.","Transaction","Commits related changes together."],
  devops:["Git","Versions changes.","CI pipeline","Builds and tests an artifact.","Deployment","Releases that artifact and checks its health."],
  aws:["IAM","Controls who can access resources.","Compute","EC2 or Lambda runs application code.","Storage","S3 stores objects. A database can hold order records."],
  "web-architecture":["Browser","Displays the application.","Server","Executes the business rules.","Database","Persists data across requests."],
  "web-vitals":["LCP","Measures the main content loading time.","INP","Measures interaction responsiveness.","CLS","Measures unexpected layout movement."],
  dsa:["Input size","Determines how much work may be needed.","Data structure","Organizes the input for the operations you need.","Algorithm","Trades time against memory."],
  messaging:["Producer","Publishes a message.","Broker","Stores or routes messages.","Consumer","Processes messages and tracks progress."],
  ai:["Retrieval","Finds relevant source documents for a question.","Model","Generates an answer using that context.","Evaluation","Checks the answer against its sources."],
  "system-design":["Requirements","Define scale and reliability needs.","Architecture","Connects services and storage.","Failure handling","Protects the system when a part fails."],
  "design-patterns":["Problem","Identify what is hard to change.","Pattern","Organize responsibilities around that change.","Tests","Verify behavior as implementations change."],
  testing:["Unit tests","Check one small part.","Integration tests","Check connected components.","Browser tests","Exercise a complete user flow."],
  git:["Working tree","Contains your edits.","Staging area","Selects changes for a commit.","Repository","Stores the history of commits."],
  caching:["Database","Holds the source record.","Redis","Can keep a fast copy.","Invalidation","Replaces or drops stale copies after a change."],
  networking:["DNS","Resolves a host name.","TLS","Protects traffic between peers.","HTTP","Defines requests and responses."],
  terraform:["Configuration","Describes desired resources.","Provider","Calls the cloud API.","State","Connects configuration to real resources."],
  python:["Interpreter","Runs Python code.","Virtual environment","Isolates project packages.","pip","Installs the dependencies."],
  linux:["Shell","Interprets commands.","Kernel","Schedules processes and manages resources.","File permissions","Control access to files and directories."],
  "data-engineering":["Ingestion","Collects source records.","Transformation","Cleans and combines data.","Warehouse","Stores data for reporting."],
  observability:["Metrics","Show when latency changes.","Traces","Locate the slow service.","Logs","Explain what happened in a request."],
  security:["Identity","Verifies who made a request.","Access control","Limits what the caller can do.","Audit trail","Records important decisions."]
};
