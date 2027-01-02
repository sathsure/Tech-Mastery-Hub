// Version 1 illustrative source fixtures. The application never evaluates a snippet.
const rows=Array.from({length:32},(_,i)=>({id:101+i,status:i%2?"Packed":"Ready",total:15+i}));
export function fixture(c) {
  const soap=c.api==="soap", kotlin=c.language==="kotlin", react=c.ui==="react";
  const path=soap?"/OrderService":"/orders/"+c.id;
  const method=soap?"POST":"GET";
  const xml=c.format==="xml"||soap;
  const envelope=body=>'<s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope"><s:Body>'+body+'</s:Body></s:Envelope>';
  const contract=soap?"GetOrder(id) → GetOrderResponse":method+" /orders/{id}";
  const headers={Accept:soap?"application/soap+xml":xml?"application/xml":"application/json",Authorization:"Bearer [masked]"};
  const wire={method,path,headers};
  if(soap) {
    headers["Content-Type"]=headers.Accept;
    wire.body=envelope('<GetOrder xmlns="urn:orders"><id>'+c.id+'</id></GetOrder>');
  }
  return {wire,contract,
    build:[react?"react + react-dom":"@angular/common/http", "spring-boot-starter-"+(soap?"web-services":"web"),
      kotlin?"kotlin-maven-plugin + kotlin-spring":"maven-compiler-plugin",
      c.store==="hibernate"?"spring-boot-starter-data-jpa":"spring-boot-starter-jdbc",
      c.db==="postgres"?"org.postgresql:postgresql":"org.mariadb.jdbc:mariadb-java-client",
      xml&&!soap?"jackson-dataformat-xml":""].filter(Boolean),
    handler:(soap?'@PayloadRoot(namespace="urn:orders", localPart="GetOrder")\n@ResponsePayload': '@GetMapping("/orders/{id}")')+
      (kotlin? (soap?"\nfun get(@RequestPayload req: GetOrder) = service.get(req.id)":"\nfun get(@PathVariable id: Long) = service.get(id)"):
        (soap?"\npublic GetOrderResponse get(@RequestPayload GetOrder req) { return service.get(req.getId()); }":"\npublic OrderDto get(@PathVariable long id) { return service.get(id); }")),
    test:method+" "+path+" · "+headers.Accept+" · "+(c.access==="denied"?"expect 403 before SQL":c.fault==="offline"?"expect 503":rows.some(r=>r.id===c.id)?"expect order "+c.id:"expect 404"),
    serialize:dto=>xml?(soap?envelope('<GetOrderResponse xmlns="urn:orders"><id>'+dto.id+'</id><status>'+dto.status+'</status></GetOrderResponse>'):
      '<order><id>'+dto.id+'</id><status>'+dto.status+'</status></order>'):JSON.stringify(dto)};
}

function query(c,emit) {
  const read=(operation,output,reason,resources)=>emit(c.db,operation,output,reason,{kind:"storage",resources});
  let page=rows;
  if(c.plan==="btree") {
    // One root and eight sorted four-record leaves. Separators are lower bounds.
    const separators=rows.filter((_,i)=>i>0&&i%4===0).map(r=>r.id);
    const leaf=separators.filter(key=>key<=c.id).length;
    read("Choose leaf "+leaf,{separators,key:c.id,leaf},"Follow the last lower bound no greater than the key.",{pages:1});
    page=rows.slice(leaf*4,leaf*4+4);
    read("Read leaf "+leaf,page.map(r=>r.id),"This illustrative B+ tree stores rows at its leaves. The extra root costs space and updates.",{pages:1});
  }
  for(const [i,row] of page.entries()){
    read("Compare key "+row.id,{key:row.id,match:row.id===c.id},"Stop at the first match on this unique key.",{rows:1,pages:c.plan==="scan"&&i%4===0?1:0});
    if(row.id===c.id) return row;
  }
}

export const orders={
  id:"orders",title:"View Orders",problem:"Which records does the server read to show one order?",
  assumptions:"32 synthetic orders, unique IDs 101–132. Forced scan or two-level B+ tree, four rows per page. Same origin, authenticated caller, read-only query. One tick per operation. Error status mapping is local to this example.",
  fields:{
    id:["Order ID",[123,101,131,999]],access:["Permission",["allowed","denied"]],plan:["Access path",["scan","btree"]],
    fault:["Database",["healthy","offline"]],connection:["HTTPS connection",["reuse","new"]],
    ui:["Frontend",["angular","react"]],api:["API",["rest","soap"]],format:["Representation",["json","xml"]],
    language:["Implementation",["java","kotlin"]],store:["Persistence",["hibernate","jdbc"]],db:["SQL engine",["mariadb","postgres"]]
  },
  nodes:c=>[c.ui,"http",c.api,"springsec","boot",c.language,...(c.store==="hibernate"?["hibernate"]:[]),"jdbc",c.db,c.api==="soap"?"xml":c.format],
  execute(c,emit) {
    const f=fixture(c), react=c.ui==="react", orm=c.store==="hibernate", soap=c.api==="soap";
    const send=(node,op,out,reason,source,extra)=>emit(node,op,out,reason,{source,...extra});
    const reply=(status,body)=>{
      const kind=status===200?"response":"error";
      send("http","HTTP "+status,{status,body},"Return over the established connection.",null,{kind});
      send(c.ui,"Render result",status===200?"Order "+c.id+" · "+body.status:status+" · "+body,
        "Update component state and paint the visible result.",react?"setResult(result)":"this.result = result",{kind,delta:{status}});
    };
    send(c.ui,"View Orders",{id:c.id},"A click selects the order.",react?"onClick={() => load(id)}":'(click)="load(id)"');
    send(c.ui,"Build request",f.wire,"The client service binds the order ID. "+(react?"A fetch wrapper":"An HTTP interceptor")+" adds the masked credential.",
      react?"fetch(path, options)":soap?"this.http.post(path, envelope, options)":"this.http.get(path, options)");
    if(c.connection==="new") for(const [step,why] of [["DNS","Resolve the host on a cache miss."],["TCP","Connect to the chosen server."],["TLS","Establish an encrypted channel for HTTP/2."]])
      send("http",step,{host:"shop.example",stage:step},why);
    send("http",c.connection==="reuse"?"Reuse TLS connection":"Send over HTTPS",f.wire,"No cross-origin preflight in this same-origin example.",null,{resources:{requests:1}});
    send(c.api,f.contract,{id:c.id},soap?"SOAP 1.2 message with an XML body.":"Resource lookup with content negotiation.");
    send("springsec","Check orders:read",{authorized:c.access==="allowed"},"A filter checks access before dispatch.",'hasAuthority("orders:read")',{kind:"security"});
    if(c.access==="denied") return reply(403,"Access denied");
    send("boot",soap?"Dispatch SOAP endpoint":"Dispatch controller",{id:c.id},soap?"Map by payload root.":"Spring MVC maps the path variable.",f.handler);
    send(c.language,"Call service",{id:c.id},"Open the read transaction and apply the business rule.",c.language==="java"?"return repository.findById(id);":"return repository.findById(id)");
    send(c.language,"Call repository",{key:c.id},"Choose object mapping or explicit SQL.",orm?"repository.findById(id)":"jdbcTemplate.query(sql, mapper, id)");
    const sql="SELECT id, status, total FROM orders WHERE id = ?";
    if(orm) send("hibernate","Generate SQL",{sql},"A JPA provider maps entity fields to columns.","entityManager.find(Order.class, id)");
    send("jdbc","Acquire connection",{driver:c.db},"Borrow a pooled connection for the selected driver.","dataSource.getConnection()");
    if(c.fault==="offline") return reply(503,"Database unavailable");
    send("jdbc","Bind parameter",{sql,params:[c.id]},"Pass data separately from the statement.","statement.setLong(1, id)",{resources:{queries:1},kind:"storage"});
    const row=query(c,emit);
    send("jdbc","Return result set",row??[],"The driver decodes the database response.","resultSet.next()",{kind:"response"});
    if(row) send(c.store,"Map row",row,orm?"Hydrate the entity in the persistence context.":"Read named columns into a record.",null,{kind:"response"});
    send(c.language,"Complete transaction",{found:!!row},"Release the connection back to the pool.",null,{kind:"response"});
    if(!row) return reply(404,"No matching order");
    const dto={id:row.id,status:row.status};
    send("boot","Map DTO",dto,"Omit total from the public view.",null,{kind:"response",input:row});
    const body=f.serialize(dto);
    send(soap?"xml":c.format,"Serialize response",body,"Encode the selected representation.",null,{kind:"response"});
    send("http","HTTP 200",{status:200,body,contentType:f.wire.headers.Accept},"Return over the established connection.",null,{kind:"response"});
    send(c.ui,"Decode response",dto,"Extract the order from the response body.",react?"await decode(response)":"orders$.subscribe(update)",{kind:"response"});
    send(c.ui,"Render result","Order "+dto.id+" · "+dto.status,"Update component state and paint the visible result.",react?"setOrder(order)":"this.order = order",{kind:"response",delta:{status:200}});
  }
};
