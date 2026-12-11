import * as core from './optimizer.mjs';
import * as rotation from './rotation.mjs';
function evaluatePlans(g,request,core,rotation){
 const normalize=ids=>{if(!Array.isArray(ids)||ids.length>150||!core.valid(g,ids.map(String)))throw Error("Invalid ordinary topology allocation");return ids.map(String);};
 const initial=normalize(request.initialNodeIds||[]);
 if(!Array.isArray(request.candidates)||!request.candidates.length||request.candidates.length>8)throw Error("Provide 1..8 candidate allocations");
 const base=request.base||{};
 if(request.rearmStacking!==undefined&&!["independent","ignore"].includes(request.rearmStacking))throw Error("Invalid rearmStacking");
 const stack=request.rearmStacking||"ignore";
 const project=ids=>{
 let delta={freezeConsumes:0,trapLimit:0,cooldownRecovery:0},rearms=[],mapped=[],unmapped=[];
 for(const id of ids){
 const node=g.m.get(id);
 for(const raw of node.stats||[]){
 const s=raw.replace(/\[([^\]|]+)\|([^\]]+)\]/g,"$2").replace(/[\[\]]/g,"");
 let match;
 if(/^Freeze you inflict with Hazards can be Consumed an additional time$/i.test(s)){delta.freezeConsumes++;mapped.push({id,raw});}
 else if((match=s.match(/^\+(\d+) to Trap Limit$/i))){delta.trapLimit+=Number(match[1]);mapped.push({id,raw});}
 else if((match=s.match(/^(\d+)% increased Cooldown Recovery Rate$/i))){delta.cooldownRecovery+=Number(match[1])/100;mapped.push({id,raw});}
 else if((match=s.match(/^Hazards have (\d+)% Surpassing Chance to Rearm$/i))&&stack==="independent"){rearms.push(Number(match[1])/100);mapped.push({id,raw,assumption:"independent rearm chance"});}
 else unmapped.push({id,raw});
 }}
 return {delta,rearms,mapped,unmapped};
 };
 const ref=rotation.simulate(base).parameters,baseline=project(initial);
 const variants=request.candidates.map(c=>{
 if(typeof c.name!=="string"||c.name.length>100)throw Error("Invalid candidate name");
 const ids=normalize(c.allocatedNodeIds);
 const p=project(ids);
 const overrides={};
 for(const k of Object.keys(p.delta))overrides[k]=ref[k]+p.delta[k]-baseline.delta[k];
 if(stack==="independent"){
 const oldMiss=baseline.rearms.reduce((a,x)=>a*(1-x),1),newMiss=p.rearms.reduce((a,x)=>a*(1-x),1);
 overrides.rearmChance=1-(1-ref.rearmChance)*newMiss/oldMiss;
 if(overrides.rearmChance< -1e-9)throw Error("Base rearm chance inconsistent with baseline allocation");
 overrides.rearmChance=Math.max(0,overrides.rearmChance);
 }
 return {name:c.name,overrides,allocatedNodeIds:ids,mapped:p.mapped,unmapped:p.unmapped};
 });
 const comparison=rotation.compareScenarios({base,variants,seeds:request.seeds});
 return {...comparison,initialNodeIds:initial,baselineMapped:baseline.mapped,baselineUnmapped:baseline.unmapped,coverage:variants.map(({name,allocatedNodeIds,mapped,unmapped})=>({name,allocatedNodeIds,mapped,unmapped})),limitations:["Base parameters must already include current allocation; only mapped deltas are applied.","Partial scenario evaluator: skill levels, damage, defense, attributes, support gems and conditional modifiers are not modeled.","Do not select a build solely by this comparison. Rearm stacking ignored unless explicitly enabled as an assumption."]};
}
export function evaluate(g,request){return evaluatePlans(g,request,core,rotation);}
