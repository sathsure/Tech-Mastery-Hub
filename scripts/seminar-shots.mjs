// Highlight one line of the same example as the narrator follows it.
export const shots={};
function panel(file,rows,cues){
  for(const [key,[line,note,focus]] of Object.entries(cues))shots[key]={file,rows,line,note,focus};
}
panel("cart.component.html",[
  "<button (click)=\"add()\"> + </button>",
  "<span>{{ quantity }}</span>"
],{html:[1,"Angular keeps this number in sync"],markup:[0,"HTML creates the plus button"]});
panel("cart.component.css",["button {","  background: #6246d5;","  border-radius: 50%;","}"],{css:[2,"50% turns a square into a circle"]});
panel("cart.component.ts",["quantity = 1;","add() {","  this.quantity += 1;","}"],{script:[2,"One click changes 1 to 2"],render:[1,"TypeScript compiles to JavaScript"]});
panel("order.service.ts",[
  "placeOrder(productId: string, quantity: number) {",
  "  const body = { productId, quantity };",
  "  return this.http.post<Order>('/orders', body);",
  "}"
],{method:[1,"The cart supplies NB-7 and 2"],post:[2,"POST sends the body to /orders"]});
panel("cart.component.ts",["this.orders.placeOrder('NB-7', 2)","  .subscribe(order => {","    this.order = order;","  });"],{subscribe:[1,"Subscribe once to send the order"]});
panel("Network   /   Request",[
  "POST /orders HTTP/1.1","Host: shop.example","Content-Type: application/json",
  "{","  \"productId\": \"NB-7\",","  \"quantity\": 2","}"
],{network:[0,"Method and path"],headers:[2,"The body contains JSON"],payload:[5,"Two copies of product NB-7"],price:[4,"The server looks up the unit price"]});
panel("OrderController.java",[
  "@PostMapping(\"/orders\")",
  "ResponseEntity<OrderDto> create(",
  "    @Valid @RequestBody NewOrder input) {",
  "  var order = service.place(input);",
  "  return createdResponse(order);","}"
],{mapping:[0,"POST and /orders must both match"],binding:[2,"@RequestBody reads the JSON","@RequestBody"],valid:[2,"@Valid checks the quantity rule","@Valid"],serviceCall:[3,"Only valid input reaches the service"]});
panel("OrderService.java   /   simplified",[
  "@Transactional",
  "public Order place(NewOrder input) {",
  "  var item = catalog.requireAvailable(input);",
  "  long cents = item.priceCents() * input.quantity();",
  "  var order = Order.pending(input, cents);",
  "  return reserveAndSave(order, input);","}"
],{begin:[0,"The service owns this transaction"],lookup:[2,"NB-7 is available at 2,000 cents each"],calculate:[3,"Two notebooks cost 4,000 cents"],draft:[4,"Payment status starts as PENDING"]});
panel("OrderService.java   /   reserve stock",[
  "private Order reserveAndSave(",
  "    Order order, NewOrder input) {",
  "  var saved = orders.save(order);",
  "  if (!stock.reserve(input))",
  "    throw new OutOfStockException();",
  "  return saved;","}"
],{repo:[2,"The repository joins this transaction"],managed:[2,"New order → persist → managed entity"],beforeFailure:[3,"A second shopper took the last item"],fail:[4,"OutOfStockException extends RuntimeException"]});
panel("Network   /   Response",[
  "HTTP/1.1 201 Created","Location: /orders/42","Content-Type: application/json",
  "{ \"id\": 42,","  \"totalCents\": 4000,","  \"status\": \"PENDING\" }"
],{created:[0,"The order now exists"],location:[1,"Read it later at /orders/42"],response:[5,"The shop is waiting for payment"]});
panel("Network   /   Refresh receipt",["GET /orders/42 HTTP/1.1","HTTP/1.1 200 OK",
  "{ \"id\": 42,","  \"totalCents\": 4000,","  \"status\": \"PAID\" }"],{read:[4,"The same order now shows PAID"]});

export const routes={
  address:["Browser","https://shop.example/orders","Host and path","Only the host goes to DNS"],
  reuse:["Browser","shop.example","Connection pool","Can we reuse an open connection?"],
  dns:["Browser","shop.example","DNS resolver","Which IP address serves this name?"],
  ip:["DNS resolver","192.0.2.40","Browser","Example public IP address"],
  tcp:["Browser","192.0.2.40   •   port 443","Load balancer","TCP opens a connection"],
  certificate:["Shop","Certificate for shop.example","Browser","The site presents its identity"],
  checkcert:["Browser","shop.example   ✓","Trust store","Name matches   ·   Valid dates   ·   Trusted issuer"],
  encrypted:["Browser","POST /orders","Load balancer","TLS protects the order in transit"],
  edge:["TLS endpoint","POST /orders","Routing rules","The load balancer can now read the path"],
  route:["Load balancer","/orders  →  order-app:8080","Healthy server","The same method and path travel with the body"],
  tomcat:["Tomcat","POST /orders","Servlet filters","Check the request before routing it"],
  dispatch:["DispatcherServlet","POST /orders","OrderController","Spring matches @PostMapping(\"/orders\")"]
};
export const ledger={
  flush:["INSERT INTO orders …","Pending","Transaction open","SQL sent. The row can still be undone."],
  open:["INSERT succeeded","Pending","Transaction open","Other readers cannot rely on it yet."],
  rollback:["ROLLBACK","Removed","Rolled back","Undo the insert and the stock changes."],
  gone:["SELECT … FROM orders","No rows","Rolled back","A fresh query finds no order."],
  retry:["BEGIN","Pending","10 in stock","Start the successful example with ten notebooks."],
  stock:["UPDATE stock SET … WHERE sku = 'NB-7' AND available >= 2","Pending","8 in stock","Both changes are still part of one transaction."],
  commit:["COMMIT","Saved","8 in stock","The order and stock change become permanent together."],
  visible:["SELECT … WHERE id = 42","Saved","8 in stock","A new transaction can now read the order."],
  paidEvent:["UPDATE orders SET status = 'PAID' WHERE id = 42","Saved","Payment verified","The shop records the provider’s confirmation."]
};
