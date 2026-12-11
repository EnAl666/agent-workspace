function simulate(input){
 const defaults={seconds:20,step:.05,weaponHit:100,freezeHit:100,consumeHit:200,shockwaveHit:500,impaleHit:100,impaleFraction:.1,impaleLimit:20,impalesPerHit:1,extractPerHit:2,freezePerHit:50,freezeThreshold:100,freezeDuration:4,freezeConsumes:3,freezeCooldown:4,consumeCooldown:4,impaleCooldown:3,freezeUses:2,consumeUses:2,impaleUses:2,cooldownRecovery:0,armTime:.5,actionTime:.5,trapLimit:4,rearmChance:0,rearmDelay:.5,maxRearms:3,mana:200,manaRegen:10,manaCost:10,seed:42};
 const p={...defaults,...input};
 for(const k of Object.keys(input))if(!(k in defaults))throw Error("Unknown parameter "+k);
 for(const [k,v] of Object.entries(p))if(typeof v!=="number"||!Number.isFinite(v)||v<0)throw Error("Invalid "+k);
 if(p.seconds<1||p.seconds>120||p.step<.02||p.step>.25||p.actionTime<.1||p.armTime<p.step||p.rearmDelay<p.step||p.freezeThreshold<=0||p.freezeDuration<=0||p.rearmChance>1||p.cooldownRecovery>5||[p.freezeCooldown,p.consumeCooldown,p.impaleCooldown].some(x=>x<.1)||[p.freezeUses,p.consumeUses,p.impaleUses,p.trapLimit,p.freezeConsumes,p.impaleLimit,p.impalesPerHit,p.extractPerHit,p.maxRearms,p.seed].some(x=>!Number.isInteger(x)||x>10000)||p.trapLimit<1||p.trapLimit>30||p.impaleLimit>100||p.freezeConsumes>20||p.maxRearms>20||[p.freezeUses,p.consumeUses,p.impaleUses].some(x=>x<1||x>20))throw Error("Parameter outside simulation bounds");
 let seed=p.seed>>>0;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const cd={freeze:p.freezeCooldown,consume:p.consumeCooldown,impale:p.impaleCooldown},max={freeze:p.freezeUses,consume:p.consumeUses,impale:p.impaleUses},charges={...max},recharge={freeze:0,consume:0,impale:0};
 let pending=[],stored=[],buildup=0,expires=-1,remaining=0,mana=p.mana,nextAction=0;
 const out={damage:0,baseDamage:0,shockwaveDamage:0,extractionDamage:0,freezes:0,consumes:0,unusedConsumes:0,impalesApplied:0,impalesExtracted:0,impalesOverflow:0,rearms:0,casts:{freeze:0,consume:0,impale:0},hits:{freeze:0,consume:0,impale:0},manaBlocked:0,idleActions:0,peakTraps:0};
 const log=[];const event=(t,type,detail)=>{if(log.length<400)log.push({t:+t.toFixed(3),type,...detail});};
 function hit(tr,t){
  const k=tr.kind;out.hits[k]++;let dmg=(k==="freeze"?p.freezeHit:k==="consume"?p.consumeHit:p.impaleHit)*p.weaponHit/100;
  out.baseDamage+=dmg;out.damage+=dmg;
  if(k==="impale"){for(let j=0;j<p.impalesPerHit;j++){if(stored.length>=p.impaleLimit){out.impalesOverflow++;continue;}stored.push(dmg*p.impaleFraction);out.impalesApplied++;}}
  if(k==="freeze"){for(let j=0;j<p.extractPerHit&&stored.length;j++){const x=stored.shift();out.extractionDamage+=x;out.damage+=x;out.impalesExtracted++;}if(!remaining){buildup+=p.freezePerHit;if(buildup>=p.freezeThreshold){buildup=0;remaining=p.freezeConsumes;expires=t+p.freezeDuration;out.freezes++;event(t,"freeze",{remaining});}}}
  if(k==="consume"&&remaining>0){remaining--;const x=p.shockwaveHit*p.weaponHit/100;out.damage+=x;out.shockwaveDamage+=x;out.consumes++;event(t,"consume",{remaining});}
  if(tr.rearms<p.maxRearms&&pending.length<p.trapLimit&&rand()<p.rearmChance){pending.push({kind:k,due:t+p.rearmDelay,rearms:tr.rearms+1});out.rearms++;}
 }
 for(let i=0;i*p.step<p.seconds-1e-9;i++){
  const t=i*p.step;
  if(i)mana=Math.min(p.mana,mana+p.manaRegen*p.step);
  if(remaining&&t>=expires-1e-9){out.unusedConsumes+=remaining;remaining=0;}
  for(const k of Object.keys(cd))if(charges[k]<max[k]){recharge[k]+=p.step*(1+p.cooldownRecovery);while(recharge[k]>=cd[k]-1e-9&&charges[k]<max[k]){charges[k]++;recharge[k]-=cd[k];}if(charges[k]===max[k])recharge[k]=0;}
  const due=pending.filter(x=>x.due<=t+1e-9);pending=pending.filter(x=>x.due>t+1e-9);for(const tr of due)hit(tr,t);
  if(t+1e-9<nextAction)continue;
  nextAction=t+p.actionTime;
  if(pending.length>=p.trapLimit){out.idleActions++;continue;}
  if(mana<p.manaCost){out.manaBlocked++;continue;}
  const queuedConsume=pending.filter(x=>x.kind==="consume").length;
  const priority=remaining>queuedConsume&&t+p.armTime<expires?["consume","impale","freeze"]:stored.length<p.extractPerHit?["impale","freeze"]:["freeze","impale"];
  const k=priority.find(x=>charges[x]>0);
  if(!k){out.idleActions++;continue;}
  charges[k]--;mana-=p.manaCost;out.casts[k]++;pending.push({kind:k,due:t+p.armTime,rearms:0});out.peakTraps=Math.max(out.peakTraps,pending.length);
 }
 const modelDps=out.damage/p.seconds;
 return {evaluation:"scenario_model_not_game_dps",parameters:p,metrics:{...out,modelDps,remainingImpales:stored.length,remainingConsumes:remaining,pendingTraps:pending.length,manaEnd:mana},events:log,limitations:["All default damage/cooldown values are synthetic placeholders, not verified gem data.","Single stationary target; automatic trigger on arming, no Detonate, no Darkness, no resistance or armor calculation.","Sequential cooldown recharge, independent rearm probability and simplified freeze/impale rules are modeling assumptions.","No ailment decay or threshold growth, no hit avoidance or player movement.","Results compare supplied scenarios only, not real game DPS."]};
}

function compareScenarios(input){
 if(!input||typeof input!=="object"||!Array.isArray(input.variants)||input.variants.length<1||input.variants.length>12)throw Error("Provide 1..12 variants");
 const base=input.base||{},seeds=input.seeds||[42,43,44,45,46];
 if(!Array.isArray(seeds)||!seeds.length||seeds.length>20||seeds.some(s=>!Number.isInteger(s)||s<0||s>10000))throw Error("Invalid seeds");
 const run=overrides=>{const runs=seeds.map(seed=>simulate({...base,...overrides,seed}).metrics);let mean={};for(const k of ["modelDps","damage","freezes","consumes","unusedConsumes","impalesApplied","impalesExtracted","impalesOverflow","rearms","manaBlocked","idleActions"])mean[k]=runs.reduce((s,r)=>s+r[k],0)/runs.length;return mean;};
 const baseline=run({});return {evaluation:"scenario_model_not_game_dps",baseline,variants:input.variants.map(v=>{if(!v||typeof v.name!=="string"||v.name.length>100||!v.overrides||typeof v.overrides!=="object"||Array.isArray(v.overrides))throw Error("Invalid variant");const mean=run(v.overrides);return {name:v.name,overrides:v.overrides,mean,deltaPct:baseline.modelDps?100*(mean.modelDps/baseline.modelDps-1):null};}),seeds,warning:"Synthetic inputs unless caller supplies verified values; not a ranking of real builds."};
}
export {simulate,compareScenarios};
