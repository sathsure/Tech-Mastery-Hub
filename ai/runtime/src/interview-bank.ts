import { conceptPractice } from "./concept-practice.js";
// First-person candidate reports. Questions are paraphrased. Answer points are our coaching notes.
const reports = {
  morgan: { company:"Morgan Stanley", url:"https://www.geeksforgeeks.org/interview-experiences/morgan-stanley-interview-experience-for-data-engineer-2021/" },
  oracle: { company:"Oracle", url:"https://www.geeksforgeeks.org/interview-experiences/oracle-interview-experience-on-campus-2024-intern-fulltime-2024/" },
  arista: { company:"Arista Networks", url:"https://www.geeksforgeeks.org/interview-experiences/arista-networks-interview-experience-for-software-engineer-on-campus/" },
  backend0: { company: "Paytm", url: "https://www.geeksforgeeks.org/interview-experiences/paytm-interview-experience-for-senior-software-engineer-4-years-experienced/" },
  backend2: { company: "Heady", url: "https://www.geeksforgeeks.org/interview-experiences/heady-interview-experience-for-backend-engineer/" },
  fe1: { company: "Chubb", url: "https://www.geeksforgeeks.org/interview-experiences/chubb-interview-experience-assocaite-engineer-trainee-aet-on-campus/" },
  react2: { company: "ClearFeed", url: "https://www.geeksforgeeks.org/interview-experiences/clearfeed-interview-experience-for-sde-intern/" },
  ops0: { company: "HCLTech", url: "https://www.geeksforgeeks.org/interview-experiences/hcl-tech-azure-l3-support-devpos-interview-questions/" },
  node0: { interviewDate:"July 2026", checked:"2026-12-28", company: "TCS", url: "https://www.geeksforgeeks.org/interview-experiences/tcs-interview-experience-for-full-stack-developer-off-campus-2026/" },
  python0: { company: "Modak Analytics", url: "https://www.geeksforgeeks.org/interview-experiences/modak-analytics-interview-experience-software-developer/" },
  ai0: { company: "Welspun", url: "https://www.geeksforgeeks.org/interview-experiences/welspun-interview-experiance-for-sr-data-scientist/" },
  testing2: { company: "PayU", url: "https://www.geeksforgeeks.org/interview-experiences/payu-qa-intern-interview-experience-2026/" },
  multi0: { company: "EPAM", url: "https://www.geeksforgeeks.org/interview-experiences/epam-systems-interview-experience-for-senior-software-engineer-4-yoe-july-2024/" },
  multi1: { company: "Volkswagen IT Services", url: "https://www.geeksforgeeks.org/interview-experiences/volkswagen-it-services-india-pvt-ltd-interview-experience/" },
};

export interface InterviewPrompt {
  id: string;
  question: string;
  answer: string;
  summary: string;
  skills?: string[];
  report?: { interviewDate?:string; checked?:string; company:string; url:string };
  official?: { company:string; url:string; published:boolean };
  steps?: string[];
  /** Reference code, with its language on the first line. */
  solution?: string;
  explanation?: string;
}

function prompt(id:string, skills:string, question:string, a:string, b:string, source?:keyof typeof reports): InterviewPrompt {
  return { id:"practice/" + id, skills:skills.split("|"), question, summary:a + " " + b,
    answer:"- " + a + "\n- " + b, report:source && reports[source] };
}

export const interviewBank = [
  prompt("tcs-hooks","React|JavaScript","What do hooks let a React function component do?",
    "Use useState to remember values across renders.", "Use useEffect to synchronize with an external system. Call hooks at the top level in the same order.", "node0"),
  prompt("tcs-traversal","Data Structures|Java|Python","How do breadth-first and depth-first traversal explore a graph?",
    "Breadth-first search uses a queue and visits neighbors layer by layer. It finds shortest paths in unweighted graphs.",
    "Depth-first search follows a path before backtracking, using recursion or a stack. Track visited nodes to handle cycles.", "node0"),
  prompt("tcs-middleware","Node.js|JavaScript","What does middleware do when Express receives a request?",
    "Middleware can inspect or update a request before it reaches the handler.",
    "It either sends a response or calls next to continue. A logger can record the route and then call next.", "node0"),
  prompt("s3","AWS|Data Engineering","How is data organized inside an Amazon S3 bucket?",
    "S3 stores objects identified by keys within a bucket.", "Prefixes in keys let you group objects and list them like folders.", "morgan"),
  prompt("merge","Git","How would you handle a merge conflict in Git?",
    "Inspect the conflicting versions and reconcile the intended changes.", "Stage the resolved files, complete the merge and run tests.", "oracle"),
  prompt("urls","System Design","Design a service that shortens links and expires old ones. How would you handle reads and cleanup?",
    "Map each unique short code to the destination and an expiration time.", "Check expiry before redirecting and clean up old records asynchronously.", "arista"),
  prompt("put","Java","What happens inside a Java HashMap when you insert a key and value?",
    "The hash selects a bucket.", "It compares keys for equality and replaces the value if the key already exists.", "backend0"),
  prompt("set","Java","How does a HashSet keep elements unique, and how does that relate to HashMap?",
    "A HashSet stores its elements as keys in a backing map.", "Matching hash codes alone do not prove equality. The keys must compare equal.", "backend0"),
  prompt("capacity","Java","What changes if you raise the load factor of a HashMap?",
    "More entries fit before a resize.", "Higher occupancy can cause more collisions and slower lookups.", "backend2"),
  prompt("boot","Spring Boot","What does Spring Boot add to the Spring Framework?",
    "Spring provides dependency injection and application components.", "Boot adds starter dependencies, automatic configuration and embedded server support.", "backend0"),
  prompt("di","Spring Boot|Java","How would you explain dependency injection to another developer?",
    "A class receives its dependencies from outside, often through a constructor.", "Tests can supply a substitute without changing the class.", "multi1"),
  prompt("isolation","SQL","What do SQL transaction isolation levels control?",
    "They control which changes made by concurrent transactions a query can see.", "Read committed prevents dirty reads. Serializable gives results consistent with a serial order.", "backend0"),
  prompt("joins","SQL","Explain the differences between common SQL joins.",
    "An inner join keeps only matching rows.", "A left join also keeps unmatched left rows with null values on the right.", "python0"),
  prompt("documents","SQL|MongoDB","How does storing data in MongoDB differ from a relational SQL database?",
    "MongoDB groups related data in documents that can contain nested fields.", "Relational databases organize rows in tables and use joins to combine them.", "node0"),
  prompt("interceptor","Angular","Where does an Angular HTTP interceptor fit in a request?",
    "It runs in the HttpClient chain around a request and its response.", "It can add shared headers or handle errors consistently.", "fe1"),
  prompt("rxjs","Angular|RxJS","What kinds of work does RxJS help with in Angular?",
    "Observables represent values that arrive over time, such as form changes.", "Operators can debounce typing and switch to the most recent search request.", "fe1"),
  prompt("directives","Angular","What is an Angular directive? How do the different kinds affect a page?",
    "An attribute directive changes behavior or appearance on an existing element.", "A structural directive can add or remove a view. Components have templates.", "fe1"),
  prompt("declarations","JavaScript","How do var, let and const differ in scope and reassignment?",
    "var is function scoped inside functions. let and const use block scope.", "const prevents reassignment of the binding but an object's properties can still change.", "fe1"),
  prompt("closure","JavaScript","Can you illustrate a closure using an example?",
    "A function keeps access to variables from its surrounding scope.", "A returned counter function can remember its own count between calls.", "react2"),
  prompt("effects","React","When does a React effect run, and what makes it run again?",
    "An effect synchronizes with an external system after a component commits.", "Changed dependencies trigger cleanup and setup again. Cleanup also runs on unmount.", "react2"),
  prompt("loop","Node.js|JavaScript","How does the Node.js event loop handle asynchronous work?",
    "JavaScript callbacks run on the event loop while I/O can finish separately.", "The loop runs ready callbacks when the current work finishes. CPU-heavy code can delay them.", "node0"),
  prompt("async","JavaScript|Node.js","How are promises related to async and await?",
    "An async function returns a promise.", "await suspends that function until the promise settles without blocking the event loop.", "node0"),
  prompt("tuple","Python","When would you choose a Python tuple over a list?",
    "Lists can be modified. Tuples have a fixed sequence of elements.", "A tuple suits a fixed pair of coordinates while a list suits a changing shopping cart.", "python0"),
  prompt("model","Machine learning","How would you recognize overfitting and reduce it?",
    "Training performance is high while validation performance is worse.", "Try a simpler model, regularization or more representative training data.", "ai0"),
  prompt("bias","Machine learning","How does the bias and variance trade-off affect a model?",
    "High bias causes underfitting, so even training error can be high.", "High variance makes the model sensitive to the training sample and hurts generalization.", "ai0"),
  prompt("wait","Selenium|Testing","How would you choose between implicit, explicit and fluent waits in Selenium?",
    "An implicit timeout applies to element searches. An explicit wait checks a specific condition.", "A fluent wait lets you customize polling and ignored exceptions.", "testing2"),
  prompt("containers","Docker|Kubernetes|DevOps","When would you use Docker alone and when would you add Kubernetes?",
    "Docker can build and run a container on a single machine.", "Kubernetes coordinates replicas, recovery and rollouts across a cluster with extra operational cost.", "ops0"),
  prompt("consumer","Kafka|Microservices","How does your system recover when a Kafka consumer fails?",
    "Another consumer in the group can take over partitions and resume from committed offsets.", "Make writes idempotent so replayed records have no duplicate effect.", "multi0"),

  // Original scenarios never receive a candidate source.
  prompt("race","Java|SQL|Spring Boot","Two requests try to buy the last ticket. Where would you prevent a double sale?",
    "Use a conditional database update in a transaction.", "Check the affected row count and test simultaneous purchases."),
  prompt("search","Angular|React|RxJS|JavaScript","A search box shows an older response after the user types again. How do you fix it?",
    "Cancel earlier requests or ignore stale responses by request ID.", "Simulate a slow first response and check that only the latest result appears."),
  prompt("api","REST API|Microservices|Spring Boot","An order request times out after the database commit. How can a retry be safe?",
    "Reuse a unique idempotency key for the same purchase.", "Save the result with that key and return it when the request is repeated."),
  prompt("slow","SQL|PostgreSQL|MySQL|MariaDB","A query suddenly takes ten seconds. How would you investigate?",
    "Compare the execution plan and row counts with a known fast run.", "Check filters, indexes and locks, then repeat the measurement with representative data."),
  prompt("pods","Kubernetes|Docker|OpenShift","A new release keeps restarting. What do you check before you roll it back?",
    "Inspect exit codes, recent logs and resource limits.", "Compare configuration with the last healthy release and verify recovery after rollback."),
  prompt("cache","Redis","Customers see old prices for several minutes. How would you test whether Redis is responsible?",
    "Compare the cached value and expiration time with the database.", "Check invalidation when prices change and test the next read."),
  prompt("rag","RAG|LangChain|AI","Your assistant cites an outdated policy. How do you isolate the fault?",
    "Inspect the retrieved documents and their dates first.", "Check the answer against the current source and add a regression test for the question."),
  prompt("flaky","Testing|Selenium|Playwright|Cypress","An end-to-end test passes locally but fails on CI. What do you examine first?",
    "Capture a trace or screenshot and inspect the failing step.", "Wait for a visible condition rather than a fixed delay and isolate shared test data."),
  prompt("pipeline","Jenkins|CI/CD|GitLab|DevOps","A pipeline passed but production is broken. How do you check what actually shipped?",
    "Trace the deployed artifact version to its commit and build.", "Compare environment settings and verify the release with a smoke test."),
  prompt("tf","Terraform|CloudFormation|AWS","A production infrastructure plan unexpectedly replaces a database. How would you proceed?",
    "Pause the change and identify the property that forces replacement.", "Check state and backups, then review a safe migration plan before applying it."),
  prompt("python","Python","A Python import job runs out of memory on a large file. What could you change?",
    "Iterate over the file or stream records with a generator.", "Process bounded batches and measure peak memory on a large sample."),
  prompt("logs","Observability|Prometheus|Grafana|Splunk","Checkout latency doubled. Which signal would you examine first?",
    "Check latency percentiles by endpoint and when the increase started.", "Follow a slow trace to its longest span and inspect the matching logs."),
  prompt("css","HTML|CSS","A checkout form is hard to use on a phone. How would you improve and test it?",
    "Use responsive sizing, clear labels and reachable controls.", "Test narrow widths, zoom and keyboard navigation."),
  ...conceptPractice,
  prompt("both-script-flags","HTML|JavaScript","What happens if an external classic script has both async and defer?",
    "Modern browsers follow async, so it runs when ready.", "Use defer alone for a script that depends on earlier deferred files or the parsed page."),
  prompt("ai-ownership","AI|Agile","Why should we hire you when AI can do much of your work?",
    "I can use AI for a draft, but I own the requirements, decisions and checks.", "For example, on a checkout change I would check duplicate payments, confirm the refund rules with support and monitor failures after release. Replace this example with your own verified result."),
];
