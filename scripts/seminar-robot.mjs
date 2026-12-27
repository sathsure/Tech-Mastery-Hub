// Bake poses from the original articulated model once. The editor moves the
// character and its cargo independently through each shot.
import { createRequire } from "node:module";
import { dirname,join } from "node:path";
import { mkdirSync,writeFileSync } from "node:fs";
import { folder } from "./seminar-audio.mjs";
const require=createRequire(import.meta.url);
const {chromium}=require("playwright-core");
const root=dirname(require.resolve("three"));
mkdirSync(join(folder,"robot"),{recursive:true});
const browser=await chromium.launch({channel:"chrome",headless:true});
try{
  const page=await browser.newPage();
  await page.route("http://studio.local/**",route=>{
    const name=new URL(route.request().url()).pathname.slice(1);
    if(!name)return route.fulfill({contentType:"text/html",body:'<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'});
    return route.fulfill({path:name==="rounded.js"?join(root,"../examples/jsm/geometries/RoundedBoxGeometry.js"):join(root,name),contentType:"application/javascript"});
  });
  await page.goto("http://studio.local/");
  page.on("pageerror",e=>console.log(e.message));
  await page.evaluate(async()=>{
    const T=await import("three");
    const {RoundedBoxGeometry}=await import("/rounded.js");
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
    renderer.setSize(448,480);
    const scene=new T.Scene();
    const camera=new T.OrthographicCamera(-2.8,2.8,3,-3,.1,60);
    camera.position.set(0,2.5,15);camera.lookAt(0,0,0);
    const light=(x,y,z,color,power)=>{
      const lamp=new T.DirectionalLight(color,power);
      lamp.position.set(x,y,z);scene.add(lamp);
    };
    scene.add(new T.HemisphereLight(0xfffbff,0x8494d9,1.65));
    light(-4,6,4,0xfffaf0,2.15); light(5,3,-4,0x92dbff,3.2); light(-2,-1,-3,0xa7a3ff,1.1);
    const pearl=0xd7f4ff,indigo=0x4040b5,teal=0x21b9cc,midnight=0x101736,gold=0xff9f30;
    function add(parent,item,x=0,y=0,z=0){parent.add(item);item.position.set(x,y,z);return item;}
    function part(parent,g,color,x,y,z,shine=0){
      return add(parent,new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.32,metalness:.13,emissive:shine})),x,y,z);
    }
    const ball=(p,r,color,x,y,z)=>part(p,new T.SphereGeometry(r,22,16),color,x,y,z);
    const box=(p,w,h,d,r,c,x,y,z,shine)=>part(p,new RoundedBoxGeometry(w,h,d,4,r),c,x,y,z,shine);
    const robot=add(scene,new T.Group(),-.22,-.13,0);
    const head=add(robot,new T.Group(),0,.82,0);
    box(head,2.55,1.83,1.78,.66,pearl,0,0,0);
    box(head,2.32,1.44,.84,.43,0x313b80,0,-.02,.51);
    box(head,2.23,1.34,.76,.38,midnight,0,-.015,.6).material.roughness=.65;
    const eyes=[],arms=[];
    for(const side of [-1,1]){
      const eye=box(head,.23,.47,.11,.055,0x65f8ff,.47*side,.06,1,0x35cedc);
      eyes.push(eye);
      box(head,.24,.063,.05,.022,0xe87882,.73*side,-.22,.99,0x942a4c);
      const ear=ball(head,.44,indigo,side*1.16,.01,0);ear.scale.x=.59;
      const pad=ball(head,.32,gold,side*1.33,.01,0);pad.scale.x=.45;
      const arm=add(robot,new T.Group(),side*.71,-.42,0);
      arms.push(arm);
      ball(arm,.25,midnight,0,0,0);
      box(arm,.45,.8,.51,.22,pearl,0,-.45,.02);
      box(arm,.45,.18,.5,.08,indigo,0,-.72,.02);
      ball(arm,.295,teal,0,-.98,.035);
      ball(arm,.14,teal,-side*.2,-.94,.16);
      const foot=box(robot,.55,.48,.91,.22,indigo,.4*side,-1.69,.11);
      foot.rotation.y=side*.12;
    }
    // The narrator is off screen. The robot has eyes and no speech animation.
    box(head,.095,.54,.09,.04,midnight,0,1.05,-.13);
    ball(head,.175,gold,0,1.39,-.13);
    box(robot,1.52,1.46,1.19,.46,pearl,0,-.78,0);
    box(robot,1.24,.97,1.1,.36,indigo,0,-.78,.105);
    const core=box(robot,.39,.39,.12,.055,0x52faff,0,-.7,.684,0x21cfe9);
    core.rotation.z=.785;
    box(robot,.9,.19,.98,.094,midnight,0,-.13,0);
    // A continuous sweep of gaze and arm poses. The editor chooses a pose
    // from the screen position of the current object instead of a clock loop.
    window.pose=(action,index)=>{
      const u=index/64;
      const turn=action==="turn";
      const heading=turn?u:1;
      const pitch=turn?.14:-.49+u*1.32;
      robot.rotation.y=.56*heading;
      head.rotation.order="YXZ";
      head.rotation.y=.38*heading;
      head.rotation.z=-.035*heading;
      head.rotation.x=pitch-.13;
      for(const e of eyes){
        e.position.y=.08-.14*pitch;
        e.scale.y=.92;
      }
      arms[0].rotation.z=-.29;
      arms[0].rotation.x=-.15;
      arms[1].rotation.order="YXZ";
      arms[1].rotation.z=.29+heading*(1.50-pitch*.84);
      arms[1].rotation.x=-.12;
      arms[1].rotation.y=-.91*heading;
      renderer.render(scene,camera);
      return renderer.domElement.toDataURL().split(",")[1];
    };
  });
  for(const action of ["aim","turn"]){
    for(let i=0;i<=64;i++){
      const data=await page.evaluate(([a,i])=>window.pose(a,i),[action,i]);
      writeFileSync(join(folder,"robot",action+i+".png"),Buffer.from(data,"base64"));
    }
    console.log("Rendered",action);
  }
}finally{await browser.close();}
