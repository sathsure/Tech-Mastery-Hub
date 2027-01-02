export const delivery={
  id:"delivery",title:"Kafka redelivery",problem:"What happens if a consumer stops after a write but before committing its offset?",
  fields:{interrupt:["Consumer",["interrupt","normal"]],dedupe:["Effect",["deduplicate","repeat"]],id:["Order ID",[123,124]]},
  assumptions:"Two partitions with an illustrative integer modulo partitioner. One group resumes at its committed next offset. The deduplication record and effect share one transaction.",
  evidence:"https://kafka.apache.org/documentation/#semantics",
  nodes:()=>["boot","kafka","worker","mariadb"],
  execute(c,emit){
    const record={id:c.id,partition:c.id%2,offset:0};
    emit("boot","Publish order",{id:c.id},"Use order ID as the key.");
    emit("kafka","Append record",record,"The offset is local to this partition.",{delta:{nextOffset:0,lag:1}});
    const seen=new Set();
    for(let attempt=0;attempt<(c.interrupt==="interrupt"?2:1);attempt++){
      emit("worker",attempt?"Resume at committed position":"Poll partition",record,"The group has not advanced.");
      const duplicate=seen.has(record.id)&&c.dedupe==="deduplicate";
      seen.add(record.id);
      emit("mariadb",duplicate?"Ignore duplicate":"Create receipt",record.id,"Guard the effect with a durable key.",{resources:{effects:duplicate?0:1},kind:"storage"});
      if(!attempt&&c.interrupt==="interrupt")emit("worker","Consumer stops","Uncommitted offset","The database write already committed.",{kind:"error"});
    }
    emit("kafka","Commit next offset",{partition:record.partition,nextOffset:1},"The next poll can start after this record.",{delta:{nextOffset:1,lag:0}});
  }
};
export const transfer={
  id:"transfer",title:"Retry a transfer",problem:"Can a lost response cause two balanced but unintended transfers?",
  fields:{amount:["Units",[25,40,120]],retry:["Response",["lost","received"]],key:["Retry ID",["same","new"]]},
  assumptions:"Synthetic integer units. Sequential attempts, one atomic posting per new ID, no overdrafts. A real implementation must handle concurrent attempts and conflicting payloads.",
  nodes:()=>["client","boot","ledger"],
  execute(c,emit){
    const journal=new Map();
    let a=100,b=0;
    for(let attempt=0;attempt<(c.retry==="lost"?2:1);attempt++){
      const key=attempt&&c.key==="new"?"T2":"T1";
      emit("client",attempt?"Retry":"Submit",{key,amount:c.amount},"Use the original key to identify the same intent.");
      if(journal.has(key)){
        emit("boot","Reuse result",journal.get(key),"The first transaction is already durable.",{kind:"response"});
        continue;
      }
      if(a<c.amount)return emit("boot","Reject transfer",{a,b},"No overdrafts.",{kind:"error"});
      const lines=[-c.amount,c.amount];
      a+=lines[0];b+=lines[1];
      const result={key,lines,a,b,total:a+b};
      journal.set(key,result);
      emit("ledger","Commit balanced pair",result,"Save the operation ID and both entries atomically.",{delta:result,resources:{postings:1},kind:"storage"});
      emit("boot",!attempt&&c.retry==="lost"?"Response lost":"Confirm",result,"Losing a response does not undo the commit.",{kind:!attempt&&c.retry==="lost"?"error":"response"});
    }
  }
};
export const memory={
  id:"memory",title:"JVM reachability",problem:"Does returning from a method free its object?",
  fields:{retention:["Cache",["retained","none","evict"]],count:["Calls",[3,6,1]]},
  assumptions:"One conceptual allocation per call. A live static cache holds strong references. No other roots. Counts describe eligibility, not heap bytes or actual GC timing. Runtime optimizations are omitted.",
  nodes:()=>["jvm","heap","local"],
  execute(c,emit){
    const roots=new Set();
    for(let i=1;i<=c.count;i++){
      emit("jvm","Enter method",{local:"ref-"+i},"A stack frame holds a reference.");
      emit("heap","Allocate object",i,"The new object is reachable from the frame.",{resources:{allocated:1}});
      if(c.retention!=="none"){
        roots.add(i);
        if(c.retention==="evict")roots.delete(i-1);
        emit("local","Store strong reference",[...roots],"Eviction removes the previous cache reference.");
      }
      emit("jvm","Return",{reachable:[...roots],eligible:i-roots.size},"The local reference is gone. Eligibility does not promise immediate collection.",{delta:{retained:roots.size},kind:"response"});
    }
  }
};
