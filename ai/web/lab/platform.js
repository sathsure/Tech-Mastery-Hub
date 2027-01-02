import {name} from "./catalog.js";

// Preserve the broker → provider associations from the former receipt example.
export const providers={
  ibmmq:["ibmclient","https://www.ibm.com/docs/en/ibm-mq/9.3.x?topic=interfaces-mq-classes-jmsjakarta-messaging"],
  rabbit:["rabbitclient","https://www.rabbitmq.com/client-libraries/jms-client"],
  solace:["solaceclient","https://docs.solace.com/API/Solace-Jakarta-API/Solace-Jakarta-Overview.htm"]
};
export const messaging={
  id:"messaging",title:"Send a receipt",problem:"Can the order complete while the email worker is offline?",
  assumptions:"Order commit precedes the send. This example assumes successful publication and a durable queue. A real dual write needs failure handling such as a transactional outbox.",
  fields:{broker:["Broker",Object.keys(providers)],consumer:["Worker",["online","paused","resume"]],count:["Orders",[3,1,5]]},
  nodes:c=>["boot","jms",providers[c.broker][0],c.broker,"worker"],
  execute(c,emit){
    const queue=[],client=providers[c.broker][0];
    const consume=()=>{
      const id=queue.shift();
      emit("worker","Acknowledge receipt",{id,queue},"Finish one item before acknowledging delivery.",{kind:"response",delta:{queue},resources:{sent:1}});
    };
    for(let i=0;i<c.count;i++){
      const id=123+i;
      emit("boot","Commit order",id,"The receipt is asynchronous.");
      emit("jms","Create message",{event:"OrderPlaced",id},"Keep the messaging API.");
      emit(client,"Send via "+name(client),{destination:"receipts",id},"Use the provider library, connection settings and destination.",{source:"producer.send(receipts, message)"});
      queue.push(id);
      emit(c.broker,"Enqueue",{queue},"Outstanding work persists while the worker is stopped.",{delta:{queue},resources:{queued:1}});
      if(c.consumer==="online")consume();
    }
    if(c.consumer==="resume")while(queue.length)consume();
  }
};
export const deployment={
  id:"deploy",title:"Ship an image",problem:"A build passes. What could stop the pod from starting?",
  assumptions:"Two eligible nodes. The selected node starts without a cached tag unless it was preloaded. A reachable registry has an authorized pull path.",
  evidence:"https://kubernetes.io/docs/concepts/containers/images/#pre-pulled-images",
  fields:{method:["Delivery",["registry","preload"]],node:["Schedule on",["A","B"]],loaded:["Preloaded nodes",["A","both"]],fault:["Registry",["online","offline"]],tests:["Build tests",["pass","fail"]]},
  nodes:c=>["jenkins","maven","junit","docker","oci",...(c.method==="registry"?["registry"]:[]),"k8s","containerd","pod"],
  execute(c,emit){
    const image="orders:1.0",local=c.method==="preload";
    emit("jenkins","Build commit","release-1","Start a pipeline.");
    emit("maven","Compile","orders.jar inputs","Prepare classes for tests.");
    emit("junit","Run tests",c.tests,"Block publication on test failure.",{kind:c.tests==="fail"?"error":"request"});
    if(c.tests==="fail")return;
    emit("docker","Package application",image,"Build an image from the application artifact.");
    emit("oci","Tag image",image,"An image is a packaged filesystem and configuration.");
    if(!local)emit("registry","Publish",image,"Make the image available before scheduling.");
    const policy=local?"Never":"IfNotPresent";
    emit("k8s","Assign pod",{node:c.node,imagePullPolicy:policy},"Choose an eligible worker.");
    const available=local?c.loaded==="both"||c.node===c.loaded:c.fault==="online";
    emit("containerd",local?"Find local image":"Pull from registry",available?image:"Image unavailable",
      local?"Never forbids a fallback pull. Load the image on every eligible node.":"The node needs registry connectivity.",{resources:{pulls:local?0:1}});
    emit("pod","Report status",available?"Running":"Waiting for image","A scheduled pod still needs an image.",{kind:available?"response":"error"});
  }
};
