import type { InterviewPrompt } from "./interview-bank.js";

// These note headings need context before they can be asked aloud. Key by
// the note anchor so the study path and review still point at the same entry.
type Scenario = { question: string; points: string[]; steps?: string[]; approach?: string };
const scenarios: Record<string, Scenario> = {
  "server-side-rendering-vs-client-side-rendering-performance": {
    question: "A product page shows a blank screen while JavaScript loads. How would server-side rendering change that experience?",
    points: [
      "The server can send the product HTML in its first response so the browser can show content sooner.",
      "Interactive controls may still need JavaScript. Measure both the first visible content and time to interaction."
    ]
  },
  "difference-between-embedded-tomcat-and-external-tomcat": {
    question: "How does deploying a Spring Boot app with embedded Tomcat differ from deploying it to an external Tomcat server?",
    points: [
      "With embedded Tomcat, start the packaged application and it starts its own server.",
      "For external Tomcat, typically deploy a WAR to a separately installed and managed server."
    ]
  },
  "tricky-a-request-timed-out-did-the-operation-happen": {
    question: "A payment request timed out. How would you check its status and retry without charging the customer twice?",
    points: [
      "A timeout only tells the client it missed the reply. The server may have completed the charge.",
      "Check the payment status by request ID and reuse the same idempotency key when retrying."
    ]
  },
  "tricky-docker-vs-kubernetes-do-you-need-both": {
    question: "We build a container image with Docker. How would Kubernetes use it, and do the cluster nodes need Docker installed?",
    points: [
      "Push the image to a registry and reference it in the Kubernetes deployment.",
      "The node's container runtime pulls the image and starts the container. A runtime like containerd can do this without Docker Engine."
    ]
  },
  "tricky-what-is-the-difference-between-a-url-and-a-uri": {
    question: "What is the difference between a URL and a URI? Give an example.",
    points: [
      "A URI identifies a resource. A URL also specifies how to locate it.",
      "A book's ISBN can be written as a URN, while a bookstore page has a URL."
    ]
  },
  "difference-between-collection-and-collections": {
    question: "What is the difference between Collection and Collections in Java? Show how you would use each.",
    points: [
      "Collection is an interface for groups of elements, including lists and sets.",
      "Collections is a utility class. For example, Collections.sort sorts a list."
    ]
  },
  "difference-between-iterator-and-listiterator": {
    question: "You need to walk a Java list backwards and replace items. Would you use Iterator or ListIterator?",
    points: [
      "Iterator provides forward traversal and can support removal.",
      "ListIterator also supports previous and set. Start at the end of a mutable list to go backwards and replace elements."
    ]
  },
  "findfirst-vs-findany": {
    question: "How do findFirst and findAny behave on an ordered parallel stream?",
    points: [
      "findFirst respects encounter order, so it selects the first matching element.",
      "findAny may return any match, which lets a parallel task finish without waiting for earlier matches."
    ]
  },
  "jpql-vs-native-query": {
    question: "When would you use a native SQL query instead of JPQL? Give an example.",
    points: [
      "JPQL queries mapped entities and fields and can work across databases.",
      "Use native SQL for a database feature that JPQL cannot express, such as a vendor-specific operator."
    ]
  },
  "identity-vs-sequence-id-generation": {
    question: "How does JPA get a new ID with IDENTITY compared with SEQUENCE?",
    points: [
      "With IDENTITY the database generates the value during the insert.",
      "With SEQUENCE the provider can request IDs before inserting rows, which can make batching easier."
    ]
  },
  "difference-between-roles-and-authorities-in-spring-security": {
    question: "How do roles and authorities differ in Spring Security? What does hasRole check?",
    points: [
      "An authority is a granted permission or label. A role is an authority with a naming convention.",
      "By default hasRole('ADMIN') looks for ROLE_ADMIN. Use hasAuthority to check the exact name."
    ]
  },
  "primary-key-vs-unique-key-vs-foreign-key": {
    question: "How would you use primary, unique and foreign keys in a customers and orders database?",
    points: [
      "A primary key identifies each customer. A unique constraint can prevent duplicate email addresses.",
      "A foreign key on orders references the customer key and prevents references to missing customers."
    ]
  },
  "difference-between-promise-all-allsettled-race-and-any": {
    question: "Four API calls run together. Which Promise method would you choose to get every outcome, and how do the others differ?",
    points: [
      "allSettled returns each outcome. all collects successful results but rejects as soon as one rejects.",
      "race settles with the first settlement. any waits for the first success and rejects only if all reject."
    ]
  },
  "difference-between-providedin-root-vs-any-vs-platform": {
    question: "How do Angular service instances differ between root, platform and the older any provider scope?",
    points: [
      "Root shares an instance within an application. Platform can share an instance across apps using the same platform.",
      "With any, eagerly loaded modules share an instance while lazy modules can get their own."
    ]
  },
  "how-would-you-build-an-ai-chatbot-with-spring-boot-and-angular": {
    question: "A support chatbot takes 20 seconds to reply. How would you stream the response from Spring Boot to Angular and handle a disconnect halfway through?",
    approach: "Trace one message from the browser to the model and back. Explain what the user sees if the connection drops.",
    points: [
      "Angular sends the message and conversation ID to Spring Boot and displays each chunk as it arrives.",
      "The server checks the user's access, loads that chat's history and streams model output with server-sent events.",
      "If the connection drops, mark the reply as incomplete. Use the request ID to prevent duplicate messages on retry."
    ],
    steps: ["Angular sends a message","Spring Boot checks access","Model streams chunks","UI shows text or offers a retry"]
  },
  "intermediate-vs-terminal-operations": {
    question: "You call filter and map on a Java stream, but neither runs. Why? What changes when you call toList()?",
    points: [
      "Intermediate operations like filter and map describe work and return a new stream.",
      "Streams are lazy. Processing starts when a terminal operation such as toList runs.",
      "The terminal operation consumes the stream and collects the matching results into a list."
    ],
    steps: ["Create stream","Describe filter and map","Call toList()","Process matching elements"]
  },
  "collectors-to-remember": {
    question: "How would you use Java streams to count employees by department? What would the result look like?",
    points: ["Use groupingBy with Employee::getDepartment to group employees by department.",
      "Use counting() as the downstream collector. The result maps each department to a Long count."]
  },
  "types-of-functional-interfaces": {
    question: "Which Java functional interfaces would you use to filter orders, map them to IDs and print each ID?",
    points: ["A Predicate tests whether to keep an order.", "A Function converts the order to its ID.",
      "A Consumer prints the ID without returning a value."]
  },
  "features-of-optional": {
    question: "A user lookup can return no result. How would you use Optional to show a fallback name?",
    points: ["Return Optional.empty() when the user is missing.", "Map a present user to its name and use orElse to supply the fallback."]
  },
  "autoboxing-autounboxing": {
    question: "What happens when you add an int to a `List<Integer>` and read it back into an int? What if the element is null?",
    points: ["Autoboxing wraps the primitive int in an Integer for the list.",
      "Unboxing reads its int value. Unboxing null throws a NullPointerException."]
  },
  "jvm-internal-question": {
    question: "Why can == give different results when you compare two boxed Integers with value 100 and then with value 200?",
    points: ["With two Integer references, == checks whether both refer to the same object.",
      "Boxing small constant values from -128 to 127 reuses cached objects. Larger values may use different objects.",
      "Use equals to compare Integer values."]
  },
  "jvm-internals": {
    question: "What happens between compiling a Java class and running its main method?",
    points: ["The Java compiler produces bytecode in a class file.",
      "The JVM loads, verifies and initializes the class before invoking main.",
      "The interpreter runs bytecode. A JIT compiler can turn frequently executed methods into machine code."],
    steps: ["Source code","Compiler","Bytecode","Class loader","Execution"]
  },
  "volatile-keyword": {
    question: "A worker thread reads a stop flag written by another thread. What does volatile guarantee? Would it make a counter increment atomic?",
    points: [
      "A write to a volatile flag is visible to a worker when it next reads the flag.",
      "An increment reads, changes and writes the value. Use AtomicInteger.incrementAndGet for an atomic increment."
    ]
  },
  "important-http-status-codes-to-know": {
    question: "Which HTTP status codes would you return for a newly created order, an invalid request and a missing order?",
    points: ["Return 201 Created for a new order.", "Use 400 Bad Request for malformed input.", "Return 404 Not Found for a missing order."]
  },
  "spring-hateoas": {
    question: "How can Spring HATEOAS tell a client which actions are available on an order?",
    points: [
      "Include links in the response that describe actions available for this order.",
      "For example, an unpaid order can have a payment link. Remove that link after payment."
    ]
  },
  "thymeleaf": {
    question: "How would you render a customer's orders as an HTML page with Spring MVC and Thymeleaf?",
    points: ["The controller puts the orders into the model and returns a view name.",
      "Thymeleaf processes the template on the server. Use th:each to render a row for each order."]
  },
  "spring-jpa-inheritance": {
    question: "Card and bank payments share a base class. How would you map that inheritance to tables with JPA?",
    points: [
      "A single table can store all payment types, using a discriminator column to identify the type.",
      "A joined mapping keeps common fields in a payment table and specific fields in separate tables, at the cost of joins."
    ]
  },
  "how-role-based-access-is-implemented-in-spring-security": {
    question: "How would you use Spring Security to let only admins approve a refund?",
    points: [
      "Map the authenticated user's admin role to the ROLE_ADMIN authority.",
      "Require hasRole('ADMIN') on the approval operation and test access with both an admin and a regular user."
    ]
  },
  "how-router-traffic-is-handled-api-gateway": {
    question: "How does an API gateway decide which microservice receives a request to /orders/42?",
    points: [
      "The gateway matches the request path against its route rules.",
      "A rule for /orders/** can forward /orders/42 to an instance of the orders service."
    ]
  },
  "how-traffic-routing-works-in-kubernetes": {
    question: "Trace a request from a Kubernetes Ingress to a pod. What does the Service do?",
    points: [
      "An Ingress rule matches the host and path to a Service.",
      "The controller routes traffic to a ready pod through the Service or directly to one of its endpoints."
    ]
  },
  "join-types-inner-left-right": {
    question: "How would you join customers and orders while keeping customers with no orders? How would an inner join change the result?",
    points: [
      "Start from customers and left join orders on customer ID. Missing orders produce null order columns.",
      "An inner join only keeps matching rows, so customers with no orders disappear."
    ]
  },
  "database-sharing": {
    question: "Two services write to the same database. What problems could this cause when you release a schema change?",
    points: [
      "A column change in one service can break queries in the other and force a coordinated deployment.",
      "Add a compatible column first and migrate both consumers before removing the old column."
    ]
  },
  "database-replication": {
    question: "An order appears on the primary database but briefly disappears when read from a replica. Why can this happen?",
    points: [
      "With asynchronous replication, the primary can confirm a write before a replica applies it.",
      "Read from the primary after creating the order, or wait until the replica catches up."
    ]
  },
  "production-bug-sql-issue-root-cause-analysis": {
    question: "An orders page suddenly takes ten seconds to load. How would you check whether a slow SQL query is responsible?",
    points: ["Compare the request time with the database spans for a slow request.",
      "Find the matching query in the slow query log and inspect its execution plan for scans or missing indexes.",
      "Measure latency again with similar data and traffic to verify the fix."]
  },
  "you-have-two-rest-apis": {
    question: "Two independent APIs return users and photos. How would you load them in parallel with Angular and match photos to users by ID?",
    points: ["Use RxJS forkJoin to run both HTTP calls and wait for both results.",
      "Index photos by ID in a Map, then map each user to the matching photo or a fallback."],
    steps: ["Request both lists","Wait for both responses","Index photos by ID","Match each user"]
  },
  "final-question-design-a-mean-system-for-1-million-users": {
    question: "Design a MEAN application for a million users. What traffic assumptions would you check first, and how would you scale it?",
    points: [
      "Estimate peak concurrent users, requests per second and the ratio of reads to writes.",
      "Serve Angular assets through a CDN and spread Express requests across Node instances.",
      "Check MongoDB indexes and query latency under load before deciding whether to partition data."
    ]
  }
};

export function scenarioFor(entry: InterviewPrompt): Scenario | undefined {
  if (!entry.id.startsWith("interview/") || entry.report || entry.official || entry.solution) return;
  return scenarios[entry.id.split("#")[1]];
}

export function asInterview(entry: InterviewPrompt): InterviewPrompt {
  if (!entry.id.startsWith("interview/") || entry.report || entry.official || entry.solution) return entry;
  const scenario = scenarioFor(entry);
  if (scenario) {
    const {question,points,steps} = scenario;
    return {...entry,question,steps,answer:points.map(point=>"- "+point).join("\n"),summary:points.join(" ")};
  }
  // The algorithm notes already separate the task from the walkthrough.
  const task = /\(LeetCode \d+\)/.test(entry.question) && entry.answer.match(/^\*\*In simple words:\*\* (.+)$/m);
  if (task) return {...entry,question:task[1]+" Explain your approach and its time complexity."};

  const title = entry.question.replace(/^Tricky:\s*/i, "");
  if (/^Difference between /i.test(title)) return {...entry,question:title.replace(/^Difference/i,"What is the difference").replace(/\?$/,"")+"?"};
  if (/^What is Declarative Transactions, Spring Transactions & Spring Data JPA\?$/i.test(title)) {
    return {...entry,question:"How do declarative transactions, Spring transaction management and Spring Data JPA work together?"};
  }
  // Leave complete questions such as “X vs Y — when do you use each?” alone.
  if (/\svs\.?\s/i.test(title) && !/(?:^(?:what|how|why|when|which|explain|compare|is|does)\b)|(?:[?].+)|[—–]|\. /i.test(title)) {
    const parts = title.replace(/[?.]$/,"").split(/\svs\.?\s/i).map(part=>part.trim());
    const last = parts.pop();
    return {...entry,question:`How do ${parts.join(", ")} and ${last} differ? Give an example of each.`};
  }
  return {...entry,question:title};
}
