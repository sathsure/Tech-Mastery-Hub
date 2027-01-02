export const identity={
  id:"identity",title:"Signup and login",problem:"Does logging out invalidate a copied credential?",
  evidence:"https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html",
  assumptions:"Synthetic account on HTTPS. Both credentials can use cookies. Cookie transport needs CSRF defenses. No denylist for signed JWTs here. Browser memory is exposed to page scripts. No secrets are collected.",
  fields:{credential:["Credential",["session","jwt"]],transport:["Transport",["cookie","header"]],action:["Last action",["logout","expire","dashboard","reject login"]],access:["Orders permission",["allowed","denied"]]},
  nodes:c=>["client","authn",c.credential,"authz","boot"],
  execute(c,emit){
    const session=c.credential==="session",cookie=c.transport==="cookie";
    emit("client","Signup",{account:"sample"},"Synthetic account. No password input.");
    emit("authn","Verify account","Registered","Establish identity before issuing a credential.");
    if(c.action==="reject login")return emit("authn","Reject login","401","Do not issue a credential.",{kind:"error"});
    emit("authn","Login",session?"Rotate opaque ID":"Issue signed claims","Issue a short-lived credential.",{kind:"security"});
    emit(c.credential,"Issue credential",cookie?"Set-Cookie: auth=[masked]; Secure; HttpOnly; SameSite=Lax":"Return [masked] to memory",
      session?"Replicas need access to session state.":"Replicas need trusted keys and consistent validation.",{delta:{sessionRecord:session,browser:true}});
    const check=(valid,why)=>{
      emit("client","Request dashboard",cookie?"Cookie: auth=[masked]":"Authorization: Bearer [masked]",why);
      emit(c.credential,session?"Look up session and expiry":"Check signature, issuer, audience and expiry",valid?"Valid":"401 expired or revoked",
        "Validate before authorization.",{kind:valid?"security":"error",resources:{lookups:session?1:0}});
      if(!valid)return;
      emit("authz","Check permission",c.access==="allowed"?"Granted":"403 forbidden","A valid credential does not grant every permission.",{kind:c.access==="allowed"?"security":"error"});
      if(c.access==="allowed")emit("boot","Dashboard","Order 123","Access allowed.",{kind:"response"});
    };
    check(true,"Use the browser credential.");
    if(c.action==="dashboard")return;
    const logout=c.action==="logout";
    emit(c.credential,logout?"Logout":"Advance beyond expiry",logout?"Remove browser credential":"Credential expired",
      session?"Remove the server record.":"A copied JWT remains usable until expiry in this model.",{delta:{browser:!logout,sessionRecord:false}});
    check(logout&&!session,"Simulate a separate copy issued before this action.");
  }
};
export const composition={
  id:"composition",title:"Backend for frontend",problem:"Who should assemble order and delivery details for a phone?",
  fields:{path:["Aggregation",["direct","bff"]],fault:["Failure",["none","bff","shipping"]],device:["Client",["phone","desktop"]]},
  assumptions:"Sequential calls, one tick each. The BFF holds the downstream credential. A missing shipping estimate is tolerated. The extra hop is a new failure point.",
  nodes:c=>["client",...(c.path==="bff"?["bff"]:[]),"boot","worker"],
  execute(c,emit){
    const bff=c.path==="bff",owner=bff?"bff":"client";
    emit("client","Open order",123,"The display needs two services.",{resources:{browserCalls:bff?1:2}});
    if(bff){
      if(c.fault==="bff")return emit("bff","Aggregation offline","503","The new dependency failed.",{kind:"error"});
      emit("bff","Accept browser session","Downstream token [masked]","Keep service credentials off the client.");
    }
    const dto={order:123,eta:c.fault==="shipping"?null:"Friday"};
    emit("boot","Load order",{id:123,status:"Packed"},"Validate the caller and read order data.",{resources:{serviceCalls:1}});
    emit(owner,"Request shipping",{order:123},"Use order ID as the join key.");
    emit("worker","Read shipment",{estimate:dto.eta},"A failed estimate need not hide the order.",{resources:{serviceCalls:1},kind:dto.eta?"response":"error"});
    if(c.device==="desktop")dto.status="Packed";
    emit(owner,"Merge responses",dto,"Adapt to the selected screen.",{kind:"response"});
    emit("client","Render",dto,"The display contract is unchanged across paths.",{kind:"response"});
  }
};
export const balancing={
  id:"balance",title:"Distribute requests",problem:"Which server gets the next request while the first is busy?",
  fields:{strategy:["Policy",["round robin","least busy"]],health:["Server B",["healthy","offline","recover"]],arrivals:["Request interval",[1,3]],duration:["Server A work",[7,2]]},
  policies:["strategy"],assumptions:"Six arrivals. Each worker has one slot and an unbounded FIFO. Least busy counts active and waiting work. Ties favor A. Health is known before routing. B takes two ticks.",
  nodes:()=>["balance","boot","worker"],
  execute(c,emit){
    const end=[[],[]],counts=[0,0];
    for(let i=0;i<6;i++){
      const t=i*c.arrivals,tx="req-"+(i+1);
      const online=c.health==="healthy"||c.health==="recover"&&i>=3;
      const depths=end.map(q=>q.filter(v=>v>t).length);
      const target=!online?0:c.strategy==="round robin"?i%2:Number(depths[0]>depths[1]);
      const start=Math.max(t,end[target].at(-1)??0);
      end[target].push(start+(target?2:c.duration));counts[target]++;
      emit("balance","Route to "+(target?"B":"A"),{arrival:t,depths,online,counts},online?c.strategy:"Health check excluded B.",{tx,start:t,duration:0,delta:{counts}});
      emit(target?"worker":"boot","Schedule request",{wait:start-t,finish:end[target].at(-1),counts},"Reservations show future completion, not finished work.",{tx,start:t,duration:1,resources:{wait:start-t}});
    }
  }
};
export const incident={
  id:"incident",title:"Pool incident",problem:"Requests time out under a burst. Which change restores service?",
  fields:{poolSize:["Connections",[1,2,4]],arrival:["Arrival gap",[1,4]],duration:["Lease duration",[4,1]],leak:["Release",["normal","retained"]]},
  assumptions:"Six arrivals. A caller unable to acquire immediately times out. Retained leases last for the run. Try shorter transactions before increasing the pool.",
  nodes:()=>["boot","pool","jdbc"],
  execute(c,emit){
    let busy=[];
    for(let i=0;i<6;i++){
      const start=i*c.arrival,tx="req-"+i;
      busy=busy.filter(until=>until>start);
      emit("boot","Request connection",{active:busy.length},"Inspect occupied slots at arrival.",{tx,start,duration:0});
      if(busy.length>=c.poolSize){
        emit("pool","Acquisition timeout","503 · No lease available","All slots are occupied.",{tx,kind:"error",resources:{errors:1}});
        continue;
      }
      busy.push(c.leak==="retained"?999:start+c.duration);
      emit("pool","Lease connection",{active:busy.length,limit:c.poolSize},"Reserve one slot.",{tx,duration:0});
      emit("jdbc","Schedule release",c.leak==="retained"?"No release":busy.at(-1),"The lease remains busy until release.",{tx,resources:{served:1}});
    }
  }
};
