// Small deterministic workloads. These are logical operations, not timings from a service.
export const caching={
  id:"cache",title:"Repeated reads",problem:"Can two instances agree on an order after a write?",
  assumptions:"Alternate instances. TTL counts operations. Each write increments the current order version and invalidates the writer’s entry. FIFO eviction. One slot per cached order.",
  fields:{cache:["Cache",["none","local","redis"]],instances:["Instances",[2,1,3]],repeat:["Distinct orders",[1,2,8]],ttl:["Lifetime",[8,2,1]],capacity:["Slots per cache",[2,1,8]],write:["Write every N operations",[3,0,4]],stale:["Allowed version lag",[0,1]],fault:["Cache status",["online","offline"]]},
  nodes:c=>["boot",...(c.cache==="none"?[]:[c.cache]),"mariadb"],
  execute(c,emit){
    const db=new Map(),stores=Array.from({length:c.instances},()=>new Map());
    for(let i=0;i<8;i++){
      const key=123+i%c.repeat, instance=i%c.instances, store=stores[c.cache==="local"?instance:0];
      const version=db.get(key)??1,tx="op-"+(i+1);
      const write=c.write&&(i+1)%c.write===0;
      const send=(node,op,out,why,resources={},kind="request")=>emit(node,op,out,why,{tx,resources,kind,delta:{instance,key}});
      send("boot",write?"Update order":"Read order",{key,instance},"Route to the next process.");
      const available=c.cache!=="none"&&c.fault==="online";
      if(write){
        db.set(key,version+1);
        send("mariadb","Commit write",{key,version:version+1},"The database owns the latest value.",{writes:1},"storage");
        if(available){
          store.delete(key);
          send(c.cache,"Invalidate",{key},"Local invalidation cannot reach another process.",{invalidations:1});
        }
        continue;
      }
      let cached=available&&store.get(key);
      if(cached&&cached.until<=i){store.delete(key);cached=null;}
      if(c.cache!=="none")send(c.cache,!available?"Bypass":cached?"Hit":"Miss",cached||"Read through to storage",
        available?"Check the key and deadline.":"Fail open to the database.",{checks:1,...(available?cached?{hits:1}:{misses:1}:{fallbacks:1})});
      if(!cached){
        send("mariadb","Read row",{version,key},"Read the authoritative record.",{reads:1},"storage");
        if(available){
          if(store.size>=c.capacity)store.delete(store.keys().next().value);
          store.set(key,{version,until:i+c.ttl});
          send(c.cache,"Fill cache",[...store],"A miss adds work. Compare eight distinct orders.",{fills:1});
        }
      }
      const served=cached?.version??version, lag=version-served;
      send("boot",lag>c.stale?"Stale read":"Return order",{served,latest:version,lag,slots:stores.map(m=>m.size)},
        "The simulation knows the latest version for comparison. A hit does not query storage.",{violations:Number(lag>c.stale)} ,lag>c.stale?"error":"response");
    }
  }
};

export function positions(value,size,count) {
  return Array.from({length:count},(_,i)=>{
    let n=i+1;
    for(const char of String(value))n=(n*(31+2*i)+char.charCodeAt(0))>>>0;
    return n%size;
  });
}
export const bloom={
  id:"bloom",title:"Bloom filter",problem:"Can a missing product skip storage? Try a collision.",
  assumptions:"Toy polynomial hashes with no independence guarantee. With m bits, n entries and k independent uniform hashes, estimated false-positive probability ≈ (1 − exp(−kn/m))^k. Insert every stored key and never clear shared bits.",
  evidence:"https://github.com/facebook/rocksdb/wiki/RocksDB-Bloom-Filter",
  fields:{mode:["Filter",["enabled","disabled"]],sample:["Lookup",["absent","collision","present"]],size:["Bits",[16,8,32]],hashes:["Hash functions",[2,1,3]],count:["Stored keys",[4,2,6]]},
  nodes:c=>["client",...(c.mode==="enabled"?["bloom"]:[]),"mariadb"],
  execute(c,emit){
    const keys=Array.from({length:c.count},(_,i)=>100+i);
    const bits=Array(c.size).fill(0);
    const at=v=>positions(v,c.size,c.hashes);
    const enabled=c.mode==="enabled";
    for(const key of keys){
      for(const p of at(key))bits[p]=1;
      if(enabled)emit("bloom","Insert "+key,{positions:at(key),bits:bits.join("")},"Set shared bits. Clearing them on deletion can hide other keys.",{delta:{bits:bits.join("")}});
    }
    const maybe=v=>at(v).every(p=>bits[p]);
    let key=keys[0];
    if(c.sample!=="present"){
      for(key=200;key<10000&&maybe(key)!==(c.sample==="collision");key++);
      if(key===10000)return emit("client","No such example","Change the bit count or workload.","The filter may be saturated.");
    }
    emit("client","Look up product",key,"Replay the same lookup with the filter disabled.");
    if(enabled){
      emit("bloom",maybe(key)?"Possibly present":"Definitely absent",{positions:at(key),bits:bits.join(""),estimated:(1-Math.exp(-c.hashes*c.count/c.size))**c.hashes},"Any zero excludes the key under the insertion assumptions.",{resources:{bits:c.size,hashes:c.hashes}});
      if(!maybe(key))return emit("client","Skip storage","Absent","Saved a lookup.",{resources:{avoided:1},kind:"response"});
    }
    emit("mariadb","Verify membership",keys.includes(key)?"Found":enabled?"False positive":"Absent","A positive filter result requires confirmation.",{resources:{reads:1},kind:"storage"});
  }
};
export const retrieval={
  id:"rag",title:"Retrieval and answers",problem:"Can we answer a question with only the available passages?",
  assumptions:"A toy bag-of-words retriever counts shared terms. Responses extract a sentence verbatim. No trained model or external service runs.",
  fields:{ask:["Question",["return window","delivery time","warranty length"]],library:["Collection",["all","shipping only"]],threshold:["Minimum shared terms",[2,1]]},
  nodes:()=>["client","embedding","vector","llm"],
  execute(c,emit){
    const docs=[["S1","Delivery time is five days."],["R2","The return window is thirty days."]].slice(0,c.library==="all"?2:1);
    const terms=c.ask.split(" ");
    emit("client","Ask",c.ask,"Use only the supplied policy.");
    emit("embedding","Encode query",terms,"One binary dimension per query term.");
    const matches=docs.map(([id,text])=>({id,text,score:terms.filter(t=>text.toLowerCase().split(/\W+/).includes(t)).length})).sort((a,b)=>b.score-a.score);
    emit("vector","Rank passages",matches,"Dot product of binary term indicators.",{resources:{passages:docs.length}});
    const best=matches[0];
    emit("llm","Ground answer",best.score>=c.threshold?best.text+" ["+best.id+"]":"Insufficient evidence","Reject a result below the threshold. Word overlap alone cannot establish truth.",{kind:"response"});
  }
};
