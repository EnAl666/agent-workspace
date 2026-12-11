import * as core from './optimizer.mjs';
function contextScore(node,ctx={}){
 const profile=ctx.profile||"balanced", features={trap:true,freeze:true,impale:true,poison:false,necrotic:false,stealth:true,spell:false,crit:false,...ctx.features};
 const weights={balanced:{damage:1,defense:1,control:1,cycle:1},boss:{damage:1.6,defense:.8,control:1.4,cycle:1.2},survival:{damage:.7,defense:2.5,control:1,cycle:1},clear:{damage:1.2,defense:.8,control:.8,cycle:1.6}}[profile];
 if(!weights)throw Error("Unknown profile");
 let components={damage:0,defense:0,control:0,cycle:0}, skipped=[];
 for(const line of node.stats||[]){
 const s=line.replace(/\[([^\]|]+)\|([^\]]+)\]/g,"$2").replace(/[\[\]]/g,"").toLowerCase();
 const gates=[[/necrotic poison/,"necrotic"],[/\bpoisons?\b/,"poison"],[/\bimpales?\b/,"impale"],[/\btraps?\b|\bhazards?\b/,"trap"],[/\bfreeze\b|\bfrozen\b|\bcold damage\b/,"freeze"],[/\bstealth\b|\bambush(?:ing)?\b|\bdarkness\b/,"stealth"],[/\bspells?\b/,"spell"],[/\bcritical\b/,"crit"]];
 const gate=gates.find(([r,k])=>r.test(s)&&!features[k]);
 if(gate){skipped.push({line,reason:"requires "+gate[1]});continue;}
 if(/\bminions?\b|\btotems?\b|\bgrenades?\b|\bwarcries\b|\bshapeshift|\bbow\b|\bcrossbow\b|\bspear\b|\bmace\b|\bstaff\b|\bsword\b|\baxe\b|\bshield\b.*block/.test(s)){skipped.push({line,reason:"unsupported skill/weapon condition"});continue;}
 if(/\breduced\b|\bless\b/.test(s)&&!/reduced (?:mana|skill) cost|reduced.*(?:damage taken|arming time)/.test(s)){skipped.push({line,reason:"unmodeled reduction or downside"});continue;}
 const pct=Number(s.match(/(\d+(?:\.\d+)?)%/)?.[1]||0);
 if(/trap skills|trap limit/.test(s))components.damage+=8;
 else if(/consum(?:ed|able).*additional|consum(?:ed|able).*?\+1/.test(s))components.control+=8;
 else if(/rearm|cooldown recovery|arming time/.test(s))components.cycle+=Math.min(6,pct/5);
 else if(/impale.*magnitude|magnitude.*impale/.test(s))components.damage+=Math.min(6,pct/8);
 else if(/extract.*additional.*impale/.test(s))components.damage+=4;
 else if(/freeze|immobilisation|immobilization/.test(s))components.control+=Math.min(4,pct/10);
 else if(/evasion|energy shield|maximum life|resistance|damage taken/.test(s))components.defense+=Math.min(5,pct/10||1);
 else if(/movement speed|mana regeneration|mana cost|skill speed/.test(s))components.cycle+=Math.min(4,pct/8||1);
 else if(/damage/.test(s)&&/attack|physical|projectile|area|cold|hazard|trap|hit/.test(s))components.damage+=Math.min(5,pct/10);
 }
 return {score:Object.entries(components).reduce((a,[k,v])=>a+v*weights[k],0),components,skipped};
}

function resolveSnapshot(g,snapshot){
 if(snapshot.class&&snapshot.class.toLowerCase()!=="shadow")throw Error("Only Shadow supported");
 const ids=snapshot.allocatedNodeIds;
 if(!Array.isArray(ids)||ids.length>150)throw Error("allocatedNodeIds must be an array of at most 150 IDs");
 const format=snapshot.idFormat||"topology";
 if(!["topology","effective"].includes(format))throw Error("Unknown idFormat");
 const aliases=new Map();
 for(const [id,n] of g.m){const key=String(n.skill);if(aliases.has(key))aliases.set(key,null);else aliases.set(key,id);}
 const normalized=ids.map(x=>format==="effective"?aliases.get(String(x)):String(x));
 if(normalized.some(x=>!x||!g.m.has(x)))throw Error("Unknown or unsupported node in snapshot; separate ascendancy/weapon sets first");
 if(!core.valid(g,normalized))throw Error("Disconnected or duplicate allocation");
 return normalized;
}

function recommend(g,request){
 const initial=resolveSnapshot(g,request.snapshot||{allocatedNodeIds:[]});
 const points=request.availablePoints;
 if(!Number.isInteger(points)||points<1||points>20||initial.length+points>150)throw Error("availablePoints must be 1..20, total <=150");
 const features=request.features||{};
 for(const [k,v] of Object.entries(features))if(!["trap","freeze","impale","poison","necrotic","stealth","spell","crit"].includes(k)||typeof v!=="boolean")throw Error("Invalid feature "+k);
 const profiles=[...new Set([request.profile||"balanced","boss","survival","clear"])];
 const known=new Set(initial),candidates=[],seen=new Set();
 for(const profile of profiles){
 const ctx={profile,features},scores=new Map([...g.m].map(([id,n])=>[n,contextScore(n,ctx)]));
 const p=core.optimize(g,initial.length+points,initial,8,n=>scores.get(n).score);
 if(!core.valid(g,p.ids))throw Error("Invalid generated plan");
 const added=p.ids.filter(x=>!known.has(x)),key=[...added].sort().join(",");
 if(seen.has(key))continue;seen.add(key);
 candidates.push({profile,allocatedNodeIds:p.ids,addedNodeIds:added,effectiveSkillIds:p.ids.map(id=>g.m.get(id).skill),heuristicGain:added.reduce((a,id)=>a+scores.get(g.m.get(id)).score,0),nodes:added.map(id=>({id,name:g.m.get(id).name,stats:g.m.get(id).stats,...scores.get(g.m.get(id))}))});
 }
 return {version:"1.0.0",evaluation:"heuristic_not_dps",initialNodeIds:initial,availablePoints:points,candidates,limitations:["Ordinary passive connectivity only; no ascendancy or weapon-set allocation","Profile scores are not comparable across weights","No PoB damage simulation","Feature flags are user supplied; not inferred from equipment"]};
}

function treeView(g){return {root:g.root,nodes:[...g.m].map(([id,n])=>({id,skillId:n.skill,name:n.name,stats:n.stats,x:n.x,y:n.y,notable:!!n.isNotable,keystone:!!n.isKeystone,links:[...n.links]}))};}
export {contextScore,resolveSnapshot,recommend,treeView};
