// A frame pairs a drawing and a visible example with one short explanation.
// Every arrow means "what happens next" in this particular example.
function story(title, frames, tip, decision) {
  return { title, frames, tip, decision };
}

export const stories = {
  map: story("From checkout to confirmation", [
    ["browser","Browser","2 notebooks","You tap Buy. The browser sends the product ID, quantity and a key for this purchase."],
    ["gateway","Gateway","POST /orders","The gateway reads the request path and routes it to the orders API."],
    ["server","Orders API","2 × $20 = $40","The server looks up the price and calculates the total."],
    ["database","Database","Order #42","The app saves the order and a pending receipt together. The API replies with order #42 and the $40 total."],
    ["mail","Email worker","Receipt sent","The browser can show the confirmation right away. A separate worker sends the receipt in the background."]
  ], ["What if the email fails?","Keep the order. Retry the pending email using its receipt ID so a retry can be recognized. This is the transactional outbox pattern."],
  ["Did the email service accept the receipt?","Mark it as sent","Retry the receipt later"]),
  java: story("How Order.java runs", [
    ["code","Source","Order.java","Write a main method that prints the total for two $20 notebooks."],
    ["terminal","Compiler","javac Order.java","The compiler checks your source for errors, including incompatible types."],
    ["file","Bytecode","Order.class","A successful compile produces bytecode. A compatible JVM on another operating system can read it."],
    ["cpu","JVM","java Order","The Java Virtual Machine loads the class and calls main. The console prints $40."]
  ], ["Compile error or runtime error?","An incompatible type can stop compilation. Dividing an integer by a variable whose value is zero fails when that line runs."],
  ["Did javac finish successfully?","Check the runtime error","Fix the compiler error first"]),
  spring: story("Inside a checkout request", [
    ["browser","Browser","POST /orders","The buyer orders two notebooks. The browser sends the product ID and quantity."],
    ["gateway","Controller","Quantity = 2","Spring routes the request to a controller, which reads the JSON and validates the quantity."],
    ["server","Service","2 × $20 = $40","The service uses the shop’s price to calculate the total. A price on the screen can be edited."],
    ["database","Repository","Order #42","The repository saves the order. The controller returns the new ID in a 201 Created response."]
  ], ["How do you avoid duplicate orders?","Use one request key per purchase and enforce uniqueness in the database. A retry with the same key and input gets the original result. This pattern is called idempotency."],
  ["Has this purchase already been saved?","Return order #42","Save the order once"]),
  angular: story("What a Buy click triggers", [
    ["browser","Template","Buy button","The button’s click binding calls the component’s submit method."],
    ["code","Component","Saving…","The component marks the form as busy and calls an order service."],
    ["gateway","HttpClient","POST /orders","The service returns an Observable. Subscribing sends the request to the API."],
    ["server","API","201 Created","The API saves the order and replies with its ID."],
    ["check","View","Order #42","The component updates its state. The template replaces the spinner with a confirmation."]
  ], ["Why did one click send two requests?","Two subscriptions to the same cold HTTP Observable can start two requests. Check the Network panel and make one part of the app responsible for submitting."]),
  html: story("Submitting an email address", [
    ["code","Markup","label + input","Match the label’s for attribute to the input’s id so the field has a name users can hear."],
    ["browser","Form","Email field","Select the label to focus the field. The user types an address."],
    ["check","Browser check","type=email","A required email field blocks an empty or incorrectly formatted value."],
    ["server","Server","email=…","A valid form sends the named field. The server still validates the value."]
  ], ["A quick form check","Navigate with Tab, listen to each label with a screen reader and submit with Enter. An id links the label. A name supplies the form field key."]),
  css: story("A layout that fits a phone", [
    ["browser","Viewport","360 px","A narrow screen leaves too little space for two product cards side by side."],
    ["code","Media query","≤ 600 px","A matching media query changes the grid to a single column."],
    ["stack","Layout","1 column","The browser recalculates each card’s width and stacks the cards vertically."],
    ["check","Paint","No side scroll","The browser draws the cards. Check that a long product name wraps inside its card."]
  ], ["Find the cause of overflow","Inspect the widest element. A fixed image width or a long word can push a grid past its container. Try max-width: 100% on the image."]),
  javascript: story("Predict the console output", [
    ["terminal","Run first","Log A","Synchronous code prints A, then schedules a zero-delay timer to log D."],
    ["queue","Schedule","Promise → C","A callback on an already resolved promise joins the microtask queue."],
    ["terminal","Finish script","Log B","The last synchronous line prints B before either callback can run."],
    ["clock","Callbacks","Log C, then D","The browser runs the microtask before the timer. The complete output is A, B, C, D."]
  ], ["Remember the order","For this script, finish the current code, drain the microtasks, then run the next task. A zero-delay timer still waits its turn."]),
  typescript: story("Catch a wrong price type", [
    ["file","Contract","price: number","The total function expects a number so it can add prices."],
    ["code","Call site","price = “20”","A form field provides text, even though the user typed digits."],
    ["search","Type check","String ≠ number","The compiler flags the call if the field is typed as a string."],
    ["check","Fix","price = 20","Parse the value and reject invalid input before using it in the total."]
  ], ["Check the boundary","A type assertion changes what the compiler believes. It cannot convert a string or validate a response at runtime."]),
  react: story("Why the cart badge changes", [
    ["browser","Click","Add to cart","The current render displays a count of two."],
    ["code","State update","n → n + 1","The handler queues an update based on the previous count."],
    ["stack","Render","Count = 3","React calls the component again to calculate the updated UI."],
    ["check","Commit","3 items","React applies the change to the badge in the page."]
  ], ["Two increments in one click","Use setCount(n => n + 1) twice. Each update receives the previous result, so a count of two becomes four."]),
  rxjs: story("Search as you type", [
    ["browser","Input","ca","The search field emits the text the user types."],
    ["clock","Debounce","Wait 250 ms","A brief pause lets the user finish typing before the search starts."],
    ["gateway","Switch","ca → cat","When the next search begins, switchMap unsubscribes from the earlier request."],
    ["check","Results","cat","Only the active search can update the list, even if an earlier response arrives late."]
  ], ["Choose the operator","For search, the latest input matters. For writes that must all finish in order, consider concatMap."],
  ["Should a new value replace the old work?","switchMap for latest","concatMap for ordered work"]),
  nodejs: story("One server, two requests", [
    ["server","Request A","Read a file","A handler asks for a file using asynchronous I/O."],
    ["clock","Waiting","Read pending","The handler yields while the read is in progress."],
    ["gateway","Request B","Health check","The event loop can handle another request while the file is being read."],
    ["file","Response A","File ready","After the read finishes, the callback can send the contents back."]
  ], ["Spot a blocked event loop","If even a tiny health check slows down during a large calculation, check CPU work on the main thread. Consider a worker for that calculation."]),
  "spring-security": story("Who can approve a refund?", [
    ["browser","Request","Approve $40","A user sends a refund request with a session cookie."],
    ["lock","Identity","Signed in","Spring Security loads the authenticated user from the session."],
    ["gateway","Permission","Can refund?","An authorization rule checks the required permission for this action."],
    ["check","Decision","Allow or deny","The approved request reaches the refund code. A signed-in user without permission receives 403."]
  ], ["Authentication vs authorization","Authentication establishes who is calling. Authorization checks what that identity can do. Test the same request with two different roles."],
  ["Does this signed-in user have permission?","Run the refund handler","Return 403 Forbidden"]),
  "spring-cloud": story("Find a healthy order service", [
    ["browser","Client","GET /orders/42","The client sends one request to a gateway."],
    ["gateway","Route","orders","The gateway maps the path to the logical orders service."],
    ["search","Discovery","2 instances","The load balancer gets available service instances through discovery."],
    ["server","Instance","orders-2","A selected instance reads the order and sends back the response."]
  ], ["When a route fails","Check the path rule, then the service name, then instance health. A correct route can still have no healthy destination."]),
  microservices: story("Reserving the last item", [
    ["server","Orders","Pending","The orders service creates a pending order and requests a stock reservation."],
    ["queue","Event","Reserve 1","A broker delivers the request to the inventory service."],
    ["database","Inventory","1 → 0 left","Inventory reserves the last item and publishes a confirmation."],
    ["check","Orders","Confirmed","The orders service receives the confirmation and updates the order status."]
  ], ["What if payment fails later?","Release the reservation with a compensating action. A saga coordinates local changes and the actions needed to undo them."]),
  "rest-api": story("Read one order with HTTP", [
    ["browser","Client","GET /orders/42","The URL identifies a specific order. GET asks to read it."],
    ["gateway","Handler","ID = 42","The API validates the ID and checks whether the caller may read the order."],
    ["database","Lookup","Order found","The application asks its store for order 42."],
    ["file","Response","200 OK","The API returns a JSON representation that the client can display."]
  ], ["Read the response in order","Check the status code first, then the content type, then the body. An error response can also contain JSON."],
  ["For an authorized request, does order 42 exist?","200 with the order","404 Not Found"]),
  "database/sql": story("Keep customers with no orders", [
    ["database","Customers","Ana · Lee","Start with two customers. Only Ana has placed an order."],
    ["file","Orders","Ana → #42","The order row stores Ana’s customer ID."],
    ["gateway","LEFT JOIN","Match by ID","SQL keeps both customers. Lee gets NULL in the order columns."],
    ["graph","Count","Ana 1 · Lee 0","Group by customer ID and count non-null order IDs. Lee’s count is zero."]
  ], ["Why can zero turn into one?","COUNT(*) counts the retained customer row. COUNT(orders.id) skips the missing order ID."],
  ["Keep customers who have no matching order?","Use LEFT JOIN","Use INNER JOIN"]),
  devops: story("From a commit to a release", [
    ["code","Commit","Change #18","A developer pushes a small fix for a checkout error."],
    ["check","CI tests","Tests pass","The pipeline checks the fix and builds a versioned container image."],
    ["cube","Registry","Image v18","The registry stores the image so environments can use the same build."],
    ["server","Rollout","v17 → v18","The platform replaces old instances gradually while checking readiness."],
    ["graph","Monitor","Errors stable","Compare failed requests and latency with the previous release."]
  ], ["Troubleshoot a bad release","Compare the running image digest with the tested build, then check configuration. A tag alone can point to different builds."],
  ["Did failures spike during the rollout?","Pause and investigate","Continue monitoring"]),
  aws: story("Make a thumbnail on upload", [
    ["browser","Upload","photo.jpg","The user uploads a photo through the app."],
    ["cube","Amazon S3","originals/","S3 stores the original object. An object-created notification invokes a function."],
    ["server","AWS Lambda","Resize image","The function reads the image and creates a smaller version."],
    ["file","Amazon S3","thumbs/","The function writes the thumbnail to a different prefix for the gallery."]
  ], ["Avoid an upload loop","Configure the event to match originals/ only. Otherwise writing a thumbnail can trigger another resize."]),
  "web-architecture": story("Open a product page", [
    ["browser","Browser","/products/7","The browser requests a product page."],
    ["globe","CDN","Cache miss","The edge has no fresh copy, so it asks the origin server."],
    ["server","Origin","Product ID 7","The application loads the product details and builds HTML."],
    ["check","Display","Notebook · $20","The page arrives through the CDN and the browser displays the product."]
  ], ["Remember the boundary","Public images are good candidates for a shared cache. Keep personal account pages out of a shared public cache."]),
  "web-vitals": story("Three checks on a slow shop", [
    ["browser","Load","Hero image","Use LCP to measure when the largest visible content appears."],
    ["stack","Stability","Banner shifts","Look at CLS to spot unexpected layout shifts, such as a late banner pushing the Buy button down."],
    ["clock","Interaction","Tap Buy","Inspect INP to see whether interactions like tapping Buy wait too long for the next paint."]
  ], ["Match the fix to the symptom","Size images in advance to reserve space. For a sluggish click, inspect the work on the browser’s main thread."]),
  dsa: story("Find 7 with binary search", [
    ["stack","Sorted list","1 · 3 · 5 · 7 · 9","The target is 7. Binary search relies on the numbers being in order."],
    ["search","Middle","5 < 7","The middle number is too small. Discard 5 and everything to its left."],
    ["file","Remaining","7 · 9","Only two candidates remain. Choose the lower middle position."],
    ["check","Found","7 at index 3","The value matches. Counting from zero, its original index is 3."]
  ], ["Remember the stopping rule","With inclusive bounds, move past the middle after a mismatch. Stop when left exceeds right. Keeping the old middle can cause an infinite loop."]),
  messaging: story("Send a receipt in the background", [
    ["server","Producer","Order #42","The order service publishes a receipt job for the saved order."],
    ["queue","Broker","Job waiting","A queue holds the job until a worker is available."],
    ["mail","Consumer","Email sent","A worker reads the job and sends the receipt."],
    ["check","Acknowledge","Job complete","The worker tells the broker the job finished so it can be removed from the queue."]
  ], ["Why can a message arrive twice?","A worker can finish the work and crash before acknowledging it. Use the receipt ID to recognize a redelivery."],
  ["Was this receipt already sent?","Acknowledge the duplicate","Send it and record success"]),
  ai: story("How RAG answers a policy question", [
    ["browser","Question","Can I return it?","A customer asks whether a purchase from 12 days ago is returnable."],
    ["search","Retrieve","Returns policy","Search finds the relevant passage in the shop’s current policy."],
    ["file","Context","14-day window","The app includes that passage and the original question in the model input."],
    ["cpu","Generate","Within 14 days","The model explains that 12 days is within this example policy’s time limit."],
    ["check","Verify","Check the source","Show the policy link so the customer can check exclusions before sending the item back."]
  ], ["Debug a confident wrong answer","Read the retrieved passage before changing the prompt. Missing evidence and a misread passage need different fixes."],
  ["Did retrieval find the right policy?","Check the generated claim","Check the index and query"]),
  "under-the-hood": story("Where a temporary object goes", [
    ["cube","Allocate","Cart object","A Java application creates a cart object in the heap."],
    ["branch","Reference","Session → cart","A live session holds a reference, so the program can still reach the cart."],
    ["search","Unreachable","No live path","The session expires and the last reachable reference disappears."],
    ["cpu","Collect","Memory reused","During a later collection, the JVM can reclaim the space for other objects."]
  ], ["How does memory get reclaimed?","Each dot is an object. The collector marks reachable objects and frees the rest. A growing cache can keep unused objects reachable."]),
  "system-design": story("Scale a popular product lookup", [
    ["graph","Demand","1,000 reads/s","Estimate peak reads per second and how fresh the product data must be."],
    ["gateway","Balance","2 app servers","A load balancer distributes requests across available instances."],
    ["stack","Cache","90% hits","In this example the cache serves 900 reads each second."],
    ["database","Database","100 reads/s","With one database read per miss, the remaining 100 requests reach the database each second."]
  ], ["Plan for a cold cache","A restart can drop the hit rate to zero. Estimate the database load in that case and limit how many identical reads run at once."]),
  "design-patterns": story("Strategy pattern for shipping", [
    ["browser","Choice","Express","The shopper chooses a shipping speed at checkout."],
    ["branch","Select","ExpressRate","The app selects an object that implements the shared shipping rate interface."],
    ["code","Calculate","rate(parcel)","Checkout calls the same method for every shipping option. Each strategy owns its calculation."],
    ["check","Result","Shipping $8","Checkout adds the returned amount to the total."]
  ], ["Strategy vs Factory","A factory can create the shipping calculator. A strategy supplies the calculation. The same application can use both."],
  ["Are you choosing how to perform a task?","Consider Strategy","For object creation, consider Factory"]),
  testing: story("Test a discount at three levels", [
    ["code","Unit","$40 → $36","Call the price function with a 10% discount and check the result."],
    ["database","Integration","Saved total $36","Submit an order through the API against a test database and check the saved amount."],
    ["browser","End to end","Receipt $36","Place the order in a test browser and verify the amount the customer sees."]
  ], ["Choose the smallest useful test","Check many discount edge cases in fast unit tests. Use a browser test to confirm the checkout pieces work together."]),
  git: story("Commit one change safely", [
    ["file","Working tree","2 edits","You changed the cart and a draft note. Only the cart fix belongs in this commit."],
    ["stack","Stage","git add cart.js","The staging area now contains the selected version of cart.js."],
    ["search","Inspect","git diff --staged","Check that the staged changes include the fix and leave out the draft."],
    ["check","Commit","Local snapshot","Create the local commit. The unrelated draft stays in your working tree."]
  ], ["Changed the file after staging?","The staged version stays as it was. Use git diff to inspect later edits and stage them again if they belong in the commit."]),
  caching: story("Why the second read is faster", [
    ["search","First read","product:7","The API looks for product 7 in Redis. There is no cached value yet."],
    ["database","Database","Price $20","On a miss the application reads the source record."],
    ["stack","Cache fill","TTL 60 s","The app stores a copy in Redis with a 60-second expiry and returns the price."],
    ["check","Second read","Cache hit","A repeat request within the next minute can use the cached value directly."]
  ], ["Cache-aside pattern","The application fills the cache after a miss. If the price changes, invalidate the cached copy and recheck the trusted price at checkout."],
  ["Is a fresh copy available?","Use the cache","Read the database and refill"]),
  networking: story("Open a site over HTTPS", [
    ["globe","DNS","shop.example","With no cached address, the browser asks a resolver for the server’s IP address."],
    ["gateway","TCP","Connect","For this HTTP/2 example the browser opens a TCP connection to the server."],
    ["lock","TLS","Secure channel","The browser checks the server certificate and sets up an encrypted connection."],
    ["browser","HTTP","GET /cart","The browser requests the cart over that connection and receives a response."]
  ], ["Locate a connection problem","Check name resolution first. Then check connectivity, certificate errors and the HTTP response in that order."]),
  terraform: story("Change a server size", [
    ["code","Configuration","New size","Edit the declared size of a virtual machine."],
    ["search","Plan","Review changes","Terraform compares the desired configuration with state and provider data to propose changes."],
    ["gateway","Apply","Provider API","After review, the provider sends the change to the cloud platform."],
    ["file","State","Updated mapping","Terraform records the resulting resource details for the next plan."]
  ], ["Check before applying","Read the plan for replacements. A new size might require replacing a resource, which can interrupt service."]),
  python: story("Total three prices in Python", [
    ["file","Input","“12,8,20”","A line of text contains three whole-dollar prices."],
    ["stack","Split","3 strings","Split the line at each comma. The pieces are still text."],
    ["code","Convert","12 · 8 · 20","Convert each valid piece to an integer before adding."],
    ["terminal","Sum","40","sum adds the three numbers and returns 40."]
  ], ["Handle a bad row","If a value is empty or contains letters, report the row and the invalid field. Quietly replacing it with zero can hide a pricing error."]),
  linux: story("Find out why a log will not open", [
    ["terminal","Shell","cat app.log","The shell starts cat, which asks the operating system to open the file."],
    ["lock","Kernel","Access check","The kernel checks the process’s access to the path and file."],
    ["file","Result","Permission denied","The process lacks the required access, so cat reports an error."],
    ["search","Inspect","id · ls -l","Compare the current user’s groups with file ownership and permissions."]
  ], ["Check the whole path","A readable file can still be unreachable if the user lacks permission to traverse a parent directory."]),
  security: story("Who may read order #42?", [
    ["lock","Sign in","User A","The app verifies the caller’s identity."],
    ["file","Request","Order #42","The user asks for a particular order by ID."],
    ["gateway","Access check","Owner = B","The service compares the user with the order owner. This user has no other permission to view it."],
    ["check","Decision","Access denied","The service withholds the order details and records the access decision."]
  ], ["Check the object too","Signing in establishes identity. Check permission for the requested record on every read, even when the UI hides other orders."]),
  observability: story("Find a slow checkout", [
    ["graph","Metrics","p95 = 4 s","The slow end of checkout latency has risen. About 95% of measured requests took four seconds or less."],
    ["branch","Trace","3.6 s in SQL","A slow request’s trace shows most of its time inside a database call."],
    ["file","Logs","Lock wait","Search by trace ID. The matching log entry reports a lock wait."],
    ["check","Verify","p95 = 0.5 s","After reducing the lock duration, compare latency under a similar load."]
  ], ["Remember the three signals","Metrics tell you when. Traces show where. Logs help explain what happened in that request."]),
  "data-engineering": story("Turn order events into a report", [
    ["queue","Ingest","3 events","Two orders arrive, plus a duplicate delivery of one event."],
    ["filter","Clean","2 unique IDs","Keep one record per event ID before calculating revenue."],
    ["database","Aggregate","$20 + $35","Group the two valid sales by day and add their amounts."],
    ["graph","Report","Daily sales $55","Publish the total to the dashboard and compare it with the source."]
  ], ["A quick pipeline test","Run the same batch twice in a test environment. The total should stay $55 if the load handles duplicates correctly."]),
  behavioral: story("Answer a conflict question with STAR", [
    ["users","Situation","A late change","A teammate wanted to ship a checkout change on Friday. I was worried about a missing test."],
    ["file","Task","Own the release","As release owner, I needed to protect checkout without delaying a promised fix."],
    ["branch","Action","Agree on a test","I paired with my teammate to reproduce the edge case. We agreed to release only after the new test passed."],
    ["check","Result","Caught a defect","The test caught a duplicate order. We fixed it before release and kept the test in our pipeline."]
  ], ["Make the story yours","Use a real incident. Keep the setup short, spend most of the answer on your own decisions and end with an outcome you can explain."]),
  leadership: story("Handle a checkout incident", [
    ["graph","Impact","Payments delayed","State which customers are affected and how the team will measure recovery."],
    ["users","Owners","Assign roles","One person coordinates, another investigates and a third keeps support informed."],
    ["branch","Decision","Pause rollout","The team pauses the rollout and checks if errors stop rising."],
    ["check","Follow-up","Prevent a repeat","After recovery, assign an owner and a date to test the missing failure case."]
  ], ["Show your reasoning","Name a choice you made, the alternative you considered and the evidence that changed your mind."]),
  agile: story("Improve a confusing form", [
    ["file","Backlog","Failed signups","Support reports that people cannot tell why the signup form failed."],
    ["users","Agree","Define success","The team agrees that an invalid email should produce a clear error beside the field."],
    ["browser","Deliver","Show the error","The team ships the smallest change that meets the agreed behavior."],
    ["graph","Review","Measure retries","Compare repeated failures and ask users whether the message helped."]
  ], ["Write a testable condition","Try Given, When, Then. Given an empty email field, when I submit the form, then I see a message explaining what to enter."]),
  "job-search": story("Turn a skill into evidence", [
    ["search","Role","SQL tuning","Find a concrete requirement in the job description."],
    ["file","Evidence","Slow report","Pick a real example where you diagnosed a slow query."],
    ["code","Action","Added an index","Explain which measurement led to your change and what you personally did."],
    ["graph","Outcome","Faster report","Describe how you checked the improvement under comparable conditions."]
  ], ["A useful résumé formula","Use action, method and outcome. Add a number only if you can explain where it came from."]),
  salary: story("Compare two sample offers", [
    ["file","Offer A","100 fixed","Use the same currency and annual period for both offers."],
    ["stack","Offer B","90 + up to 20","Offer B has 90 fixed and up to 20 in variable pay."],
    ["graph","Compare","90 to 110","At half of the maximum bonus, B totals 100. With no bonus, it totals 90."],
    ["users","Clarify","Ask for terms","Ask how the bonus is measured and when it is paid before comparing the offers."]
  ], ["Separate fixed and variable pay","Compare guaranteed cash first. List bonuses, benefits and one-time payments separately. These are illustrative amounts before deductions."])
};
