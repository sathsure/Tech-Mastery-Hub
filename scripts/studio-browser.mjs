import assert from 'node:assert/strict';
import {join} from 'node:path';
import {stageConfig} from '../ai/web/studio/stages.js';

export async function verifyStudio(page,base) {
  const click=id=>page.locator(id).click();
  const node=id=>'[data-node="'+id+'"]';
  const fault=id=>click(node(id)+' .chip-fault-btn');
  const visible=id=>page.isVisible(id);
  const text=id=>page.innerText(id);
  const count=id=>page.locator(id).count();
  const rail=async name=>{
    await click('.rail-link[data-view='+name+']');
    await page.waitForSelector('.rail-link[data-view='+name+'][aria-current=page]');
  };
  const inside=async(selector,margin=12)=>{
    await page.waitForSelector(selector);
    const bounds=await page.locator(selector).first().boundingBox();
    const {width,height}=page.viewportSize();
    assert.ok(bounds.x>=margin-.5 && bounds.y>=margin-.5 && bounds.x+bounds.width<=width-margin+.5 && bounds.y+bounds.height<=height-margin+.5,
      selector+' '+JSON.stringify(bounds));
  };
  const shell=async name=>{
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await count('#leftRail .rail-link'),5);
    assert.equal(await count('select'),0);
    assert.equal((await page.locator('#chrome>header').boundingBox()).height,52);
    assert.equal((await page.locator('#leftRail').boundingBox()).width,60);
    assert.equal(await visible('#btnTools'),name==='architecture');
    const overflow=await page.evaluate(()=>{
      const all=[...document.querySelectorAll('html,#thread,.view-pane,#resume-panel,#stepper,#briefCard,#focusCard,.sv-watch>details,button:not(.rail-btn)')];
      return all.filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+1).map(el=>el.id||el.className||el.tagName);
    });
    assert.deepEqual(overflow,[],name+' overflow '+overflow);
    if(process.env.TMH_OUT)await page.screenshot({path:join(process.env.TMH_OUT,name+'-'+page.viewportSize().width+'.png')});
    await click('#btnPersona');await inside('#personaMenu');
    await click('[data-persona=beginner]');
    assert.equal(await text('#personaLabel'),'Beginner');
  };
  const geometry=async label=>{
    const defects=await page.evaluate(()=>{
      const boxes=[...document.querySelectorAll('#stepper,#briefCard,#vscrollWidget,#focusCard,#legend,#zoom,#playback,.arch-node,.edge-badge')]
        .filter(el=>el.offsetWidth).map(el=>[el.id||el.dataset.node||el.textContent,el.getBoundingClientRect()]);
      const errors=[];
      for(const [i,[id,b]] of boxes.entries()){
        if(b.left<60||b.right>innerWidth||b.top<52||b.bottom>innerHeight)errors.push(id+' outside');
        for(const [other,o] of boxes.slice(i+1)){
          if(b.left<o.right-.5 && b.right>o.left+.5 && b.top<o.bottom-.5 && b.bottom>o.top+.5)errors.push(id+' overlaps '+other);
        }
      }
      return errors;
    });
    assert.deepEqual(defects,[],label+' '+defects);
  };
  for(const [width,height] of [[1280,720],[1440,900],[1920,1080]]){
    await page.setViewportSize({width,height});
    await page.goto(base);
    await page.waitForSelector(node('spring'));
    await shell('architecture');
    const openness=await page.evaluate(()=>{
      const canvas=document.querySelector('#canvasViewport');
      const area=el=>el.offsetWidth*el.offsetHeight;
      return 1-['stepper','briefCard','legend','zoom','playback'].reduce((sum,id)=>sum+area(document.getElementById(id)),0)/area(canvas);
    });
    assert.ok(openness>=.85,'open area '+openness);
    await click('#btnTools');await inside('#toolsMenu');await click('#toolCheatSheet');
    assert.equal(await count('#cheatBody tr'),11);
    await click('#btnCloseCheat');
    await click('#btnStageDropdown');await inside('#stageMenu');
    assert.equal(await count('[data-stage]'),12);
    await click('[data-stage="1"]');
    for(let stage=1;stage<=12;stage++){
      const cfg=stageConfig(stage);
      assert.match(await text('#stepperLabel'),new RegExp('Stage '+stage+'/12'));
      assert.equal(await page.getAttribute('#btnPathHappy','aria-pressed'),'true');
      assert.ok(cfg.happyMs<cfg.altMs);
      assert.ok((await text('#btnPathHappy')).includes(cfg.happyMs+'ms'));
      assert.ok((await text('#btnPathAlt')).includes(cfg.altMs+'ms'));
      await geometry(width+' happy '+stage);
      assert.equal(await count('[data-monitor]'),cfg.nodes.filter(n=>!n.bypassed).length);
      await click('#btnPathAlt');
      await geometry(width+' alternate '+stage);
      await click('#btnNextStage');
    }
    await page.hover(node('jaeger'));
    assert.equal(await count('.is-obs-lit:not(.is-obs)'),7);
    assert.equal(await count('#svgObsPaths [stroke="#818CF8"]'),10);
    await click(node('jaeger'));
    await click('#openSignals');
    assert.equal(await count('[data-observe]'),18);
    await click('[data-observe=grafana]');
    assert.match(await text('.signals'),/Jaeger, Tempo, Prometheus, Loki/);
    await click('[data-observe=tempo]');
    await click('[data-route=jaeger]');
    assert.match(await text(node('jaeger')),/Tempo/);
    await click('[data-observe=fluentd]');
    await click('[data-part=processor]');
    assert.match(await text('.signals'),/Blocked/);
    await click('[data-observe="fluent-bit"]');
    await click('[data-part=shipper]');
    assert.doesNotMatch(await text('.signals'),/Blocked/);
    await click('[data-observe=jaeger]');
    await click('[data-route=jaeger]');
    await page.keyboard.press('Escape');
    await click(node('angular'));await click('#fcBtnSwap');
    await click('[data-swap=react]');
    assert.match(await text(node('httpclient')),/Fetch API/);
    assert.doesNotMatch(await text('#nodesLayer'),/Angular HttpClient/);
    assert.match(await text('#edgesLayer'),/Promise/);
    await click('#fcBtnRestore');
    assert.match(await text(node('httpclient')),/Angular HttpClient/);
    await click(node('spring'));
    assert.ok(!await visible('#briefCard'));
    await inside('#focusCard');
    const lenses=new Set();
    for(const id of ['beginner','techlead','manager','developer']){
      await click('#btnPersona');await click('[data-persona='+id+']');
      lenses.add(await text('#fcPersonaBody'));
    }
    assert.equal(lenses.size,4);
    await click('#fcBtnSwap');await click('[data-swap=nestjs]');
    assert.match(await text('#compatibility'),/blocked.*JVM/);
    assert.match(await text(node('spring')),/Spring Boot/);
    await click('#fcBtnFault');
    assert.match(await text(node('angular')),/HTTP 502/);
    assert.match(await text(node('hibernate')),/UNREACHED/);
    assert.equal(await count('[data-from=spring]'),0);
    await click('#btnStepBack');
    assert.equal(await count('#svgPackets polygon'),1);
    await click('#faultActivePill');
    await click('#btnNextStage');
    await fault('podA');
    assert.match(await text('#briefKpi'),/200 OK/);
    await fault('podB');
    assert.match(await text(node('angular')),/503 No Healthy Upstream Pods/);
    assert.equal(await count('[data-mode=error][data-from=nginx]'),1);
    await click('#btnNextStage');
    await click(node('kafka'));
    await click('#fcBtnSwap');
    await click('[data-swap=rabbitmq]');
    assert.ok(await visible('[data-swap=kafka]'));
    await click('#btnStepBack');await click('#btnStepBack');
    assert.equal(await count('#svgPackets[data-beat=push] circle'),2);
    assert.equal(await page.getAttribute(node('consumer'),'data-flow'),'receive');
    await click('.is-push');
    await inside('#wiretapCard');
    assert.match(await text('#wtBody'),/basic.deliver/);
    await click('#btnCloseWt');
    await click('[data-swap=kafka]');
    assert.match(await text('.is-pull'),/CONSUMER PULL/);
    await click('#btnStepBack');await click('#btnStepBack');
    assert.equal(await page.getAttribute(node('consumer'),'data-flow'),'send');
    await click('#btnPlayPause');
    await page.waitForFunction(()=>{
      if(!document.querySelector('#svgPackets[data-beat=batch]'))return false;
      document.getElementById('btnPlayPause').click();
      return true;
    });
    assert.equal(await page.getAttribute(node('consumer'),'data-flow'),'receive');
    await click('[data-swap=rabbitmq]');
    await click('#fcBtnRestore');
    assert.equal(await count('.is-pull'),1);
    await click('#btnNextStage');
    assert.equal(await count('.is-pull'),2);
    await click('#btnNextStage');
    assert.equal(await count('[data-to=mariadb]:not(.is-dormant)'),0);
    await click('#btnCacheMiss');
    assert.equal(await count('[data-to=mariadb]:not(.is-dormant)'),1);
    assert.match(await text('#edgesLayer'),/SETEX/);
    for(const tier of ['cdn','nginx','spring','redis','mariadb','spring','redis']){
      assert.equal(await page.getAttribute(node(tier),'data-flow'),'receive');
      await click('#btnStepFwd');
    }
    await geometry('miss');
    await click('#btnNextStage');
    await page.evaluate(()=>window.firstRow=document.querySelector('#vsRows>div'));
    await page.press('#vsSlider','End');
    assert.equal(await count('#vsRows>div'),15);
    assert.match(await text('#vsRows'),/#1000000/);
    assert.ok(await page.evaluate(()=>window.firstRow===document.querySelector('#vsRows>div')));
    await click(node('angular'));
    assert.ok(!await visible('#vscrollWidget')&&!await visible('#briefCard'));
    await click('#btnCloseFocus');
    assert.ok(await visible('#vscrollWidget'));
    await click('#btnStageDropdown');await click('[data-stage="11"]');
    await click(node('mariadb'));
    assert.match(await text('#compatibility'),/committed change/);
    await click('#changeRow');
    assert.equal(await count('.is-dimmed'),0);
    assert.equal(await count('[data-mode=publish][data-to=kafka]'),1);
    assert.equal(await count('[data-mode=pull][data-to=opensearch]'),1);
    await geometry('CDC');
    await click('#changeRow');
    assert.equal(await count('.is-dimmed'),2);
    await click('#btnNextStage');
    await click(node('qdrant'));await click('#fcBtnSwap');
    await click('[data-swap=milvus]');await click('[data-swap=pinecone]');await click('[data-swap=qdrant]');
    await click('#btnToggleRail');
    await page.waitForFunction(()=>document.getElementById('leftRail').offsetWidth===224);
    await rail('concepts');await shell('concepts');
    await page.fill('#orderNumber','1000000');await click('#seek');
    assert.match(await text('#bt2'),/1000000/);
    await click('[data-lab=lru]');await click('[data-key="order:505"]');
    assert.match(await text('#lruStatus'),/evicted order:404/);
    await click('[data-key="order:505"]');assert.match(await text('#lruStatus'),/HIT/);
    await click('[data-lab=bloom]');await click('#lookup');assert.match(await text('#bloomMsg'),/absent/);
    await click('#insert');await click('#lookup');assert.match(await text('#bloomMsg'),/confirmed/);
    await rail('explorer');await shell('explorer');
    await click('#expNodes [data-pick=mvc]');await click('#expBtnCards');
    assert.ok(await visible('#expCardsWrap button'));
    await page.fill('#expSearch','Qdrant');await click('#results [data-pick=qdrant]');
    assert.match(await text('#expTitle'),/Qdrant/);
    await rail('interviews');await page.waitForSelector('#begin-interview');await shell('interviews');
    assert.ok(!await visible('#sidebar'));
    await page.press('#skill-picker button','Enter');await page.keyboard.type('docker');await page.keyboard.press('Enter');
    assert.ok(await visible('#resume-tags [data-skill=Docker]'));
    await rail('references');await page.waitForSelector('.sv-watch');await shell('references');
    await click('[data-series=videos]');await page.waitForSelector('.sv-stage');
    if(width===1280){
      await page.click('.wb summary');
      await click('[data-step="1"]');
      await click('.cart-order');
      assert.match(await text('.cart-outcome'),/COMMIT/);
      await page.check('.cart-fail');
      await click('.cart-order');
      assert.match(await text('.cart-outcome'),/ROLLBACK/);
      await page.reload();
      await page.waitForSelector('.sv-stage video');
    }
    await click('[data-series=references]');assert.equal(await count('.sv-watch a'),17);
    console.log(width+'x'+height+' · '+(openness*100).toFixed(1)+'% free · all five views and both paths of 12 stages passed');
  }
}
