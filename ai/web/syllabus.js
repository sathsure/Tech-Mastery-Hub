// The same teaching order drives the outline, narration and chapter navigation.
export const folders = [
  ["How the web works","globe",["checkout","rest"]],
  ["Browser to Java","braces",["angular-http","mvc","jakarta"]],
  ["Identity and access","lock",["identity","tokens"]],
  ["Inside the server","database",["memory","threads","sql","scale"]],
  ["Reliable checkout","wallet",["payment","sagas","choices"]]
];

// Focus question, benefit, cost, explanation of each. Each explanation is
// spoken while the corresponding decision is on screen.
export const decisions={
  checkout:["Why split the work?","Reuse the rules","Handle network failures",
    "A single shop service can calculate the same price for the website and the phone app.",
    "That adds a network call, so a lost reply can leave both screens unsure whether an order was saved."],
  rest:["Why is REST with JSON common?","Familiar web tools","Still needs a contract",
    "Browsers already understand HTTP and can read JSON easily, so teams can inspect a request with familiar tools.",
    "JSON alone cannot tell us whether forty means dollars or cents, so we still need agreed field names, types and units."],
  "angular-http":["Why use HttpClient?","Shared request logic","Duplicate subscriptions",
    "Teams can put common behavior like error handling in an interceptor and reuse it across screens.",
    "An extra subscription can send an extra order, so keep one owner for each write."],
  mvc:["Why use Spring MVC?","Less repeated code","More hidden steps",
    "Spring can route requests, read JSON and check input for every controller, which saves repeating that work.",
    "Those steps can fail before the handler runs, so a breakpoint inside the controller may never fire."],
  jakarta:["Why migrate the imports?","Compatible libraries","A coordinated upgrade",
    "Moving the shop to Jakarta lets its filters and validators work with modern servlet containers.",
    "A single old filter can block the upgrade, so check third party dependencies before changing imports."],
  identity:["Why use an identity provider?","One sign-in policy","An external dependency",
    "One identity provider can enforce the same sign-in rules across the store and its support console.",
    "If that provider is unavailable, new sign-ins may fail even while the shop is healthy."],
  tokens:["Why choose a signed JWT?","Local verification","Revocation takes planning",
    "An API can check a signed token with a trusted key without calling the issuer on every request.",
    "If access is revoked, a locally verified token might still work until it expires unless the API checks for revocation."],
  memory:["Why use both memory and disk?","Fast repeat reads","Memory loses power",
    "Keeping frequently used product data in memory saves repeated storage reads.",
    "Memory loses its contents without power, so the shop still needs durable records for confirmed orders."],
  threads:["Why pool connections?","Reuse existing sessions","Callers can queue",
    "Reusing a database session avoids opening a new connection for every order.",
    "If all sessions are in use, the next caller has to wait or time out."],
  sql:["Why add an index?","Faster targeted reads","Extra work on writes",
    "A sorted index can find one order without checking a million rows.",
    "Every new order also needs an index entry, which costs storage and time."],
  scale:["Why add replicas?","Share the load","More coordination",
    "Several copies let the store serve more shoppers and keep working during some failures.",
    "The copies must share important state and stay within the same database connection budget."],
  payment:["Why host card entry elsewhere?","Less card data to handle","More integration work",
    "A hosted checkout lets the provider collect sensitive payment details on its own page.",
    "The shop still has to verify notifications and handle retries, delays and provider outages."],
  sagas:["Why coordinate a saga?","Independent services","Temporary disagreement",
    "Inventory and payments can update their own databases without holding a shared transaction open.",
    "For a while the order can be pending and the stock reserved, so the team needs retries and a recovery plan."],
  choices:["Why combine tools?","Fewer handoffs","Harder to switch later",
    "A single platform can link code review, builds and image storage without separate integrations.",
    "Moving away later can mean replacing several workflows at once, so first check how to export the work."]
};

// Contrast each worked example with a case where another choice fits.
export const alternatives={
  checkout:"For one simple form, the server can return an HTML receipt. A separate data API becomes useful when a second client needs the same order.",
  rest:"If the warehouse only imports a nightly XML file, send a validated file. Build a live service when it needs answers during checkout.",
  "angular-http":"A plain JavaScript page can call fetch directly. Angular’s HttpClient is useful when several screens share interceptors and error handling.",
  mvc:"If the shop needs thousands of long-lived streams, consider WebFlux with nonblocking dependencies. For blocking JDBC calls, MVC is usually simpler.",
  jakarta:"Keep Java SE imports such as javax.sql.DataSource. Only move packages covered by the Jakarta migration.",
  identity:"A local demo can use test accounts. A shared provider becomes valuable when several real applications need the same sign-in policy.",
  tokens:"When one browser talks to one server and immediate logout matters, a server-side session can be simpler.",
  memory:"Read a rarely viewed receipt from storage on demand. Cache a popular product only when repeated reads justify keeping a copy fresh.",
  threads:"If slow queries occupy every connection, measure them first. Enlarging the pool can increase pressure on the database.",
  sql:"A monthly report that reads most orders may run faster with a table scan. Compare the query plans before adding another index.",
  scale:"If every copy waits on the same slow database, fix the query first. Adding web servers alone can make the queue longer.",
  payment:"For a one-time purchase, a hosted payment link may be enough. Integrate checkout when the shop needs to reconcile individual orders automatically.",
  sagas:"If stock and orders live in one database, a single transaction can keep them consistent with much less recovery logic.",
  choices:"Keep an existing build service if it supports a required deployment step that the combined platform cannot run."
};
