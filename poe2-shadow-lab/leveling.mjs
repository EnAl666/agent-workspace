import * as core from './optimizer.mjs';
const stages=[
  {
    "min": 1,
    "max": 5,
    "chapter": "Act 1 early",
    "required": [
      "Freezing Trap",
      "Shroud"
    ],
    "optional": [
      "Frost Bomb",
      "Ethereal Knives"
    ],
    "rotation": [
      "Shrapnel Trap",
      "Freezing Trap"
    ],
    "gear": "Prioritize usable trap weapon and movement speed boots.",
    "targets": [],
    "next": "Concussive Trap at level 6"
  },
  {
    "min": 6,
    "max": 15,
    "chapter": "Act 1",
    "required": [
      "Freezing Trap",
      "Shroud",
      "Concussive Trap"
    ],
    "optional": [
      "Frost Bomb"
    ],
    "rotation": [
      "Shrapnel Trap",
      "Freezing Trap",
      "Concussive Trap (only after Freeze)"
    ],
    "gear": "Upgrade weapon if damage or freeze buildup is inadequate.",
    "targets": [
      "55114"
    ],
    "next": "Urn Trap base around level 16"
  },
  {
    "min": 16,
    "max": 30,
    "chapter": "Act 2",
    "required": [
      "Freezing Trap",
      "Shroud",
      "Concussive Trap"
    ],
    "optional": [
      "Frost Bomb",
      "Freezing Mark"
    ],
    "rotation": [
      "Frost Bomb (optional)",
      "Shrapnel Trap",
      "Freezing Trap",
      "Concussive Trap"
    ],
    "gear": "Evaluate Urn Trap; compare actual skill damage, not just item DPS.",
    "targets": [
      "55114",
      "63659"
    ],
    "next": "Detonate at level 31",
    "ascendancy": "Expert Planning (candidate first ascendancy)"
  },
  {
    "min": 31,
    "max": 40,
    "chapter": "Act 3",
    "required": [
      "Freezing Trap",
      "Shroud",
      "Concussive Trap",
      "Detonate"
    ],
    "optional": [
      "Electrocution Trap"
    ],
    "rotation": [
      "Build Darkness if supported",
      "Prepare Freeze",
      "Place armed Concussive Traps",
      "Detonate while in Stealth if feasible"
    ],
    "gear": "Check mana and cooldown availability before stacking damage.",
    "targets": [
      "55114",
      "63659",
      "30408"
    ],
    "next": "Evaluate Null Trap at level 41"
  },
  {
    "min": 41,
    "max": 51,
    "chapter": "Act 4",
    "required": [
      "Freezing Trap",
      "Shroud",
      "Concussive Trap",
      "Detonate"
    ],
    "optional": [
      "Electrocution Trap",
      "Null Trap"
    ],
    "rotation": [
      "Freeze",
      "Concussive Trap",
      "Detonate if useful"
    ],
    "gear": "Improve life, resistances, evasion/ES and weapon.",
    "targets": [
      "55114",
      "63659",
      "30408"
    ],
    "next": "Evaluate Cluster Trap at level 52",
    "ascendancy": "Target: The Lord's Labyrinth (candidate; verify trial and path)"
  },
  {
    "min": 52,
    "max": 59,
    "chapter": "Act 5 estimate",
    "required": [
      "Freezing Trap",
      "Shroud",
      "Concussive Trap",
      "Detonate"
    ],
    "optional": [
      "Cluster Trap",
      "Electrocution Trap"
    ],
    "rotation": [
      "Compare existing Freeze/Concussive loop against Cluster Trap impale application and extraction"
    ],
    "gear": "Do not respec before checking Cluster Trap performance and attribute requirements.",
    "targets": [
      "55114",
      "63659",
      "18357"
    ],
    "next": "Choose a tested main skill before maps"
  },
  {
    "min": 60,
    "max": 100,
    "chapter": "Act 6 / maps estimate",
    "required": [
      "Freezing Trap",
      "Shroud",
      "Concussive Trap",
      "Detonate"
    ],
    "optional": [
      "Cluster Trap",
      "Electrocution Trap"
    ],
    "rotation": [
      "Retain the tested damage loop; test repeated detonation separately"
    ],
    "gear": "Prioritize resistance cap, survivability and reliable resource cycle.",
    "targets": [
      "55114",
      "63659",
      "18357"
    ],
    "next": "Map progression",
    "ascendancy": "Grand Heist / Izaro prototype candidate; verify prerequisites and point budget"
  }
];
function leveling(snapshot, stages, g, core){
 const level=snapshot.level;
 if(!Number.isInteger(level)||level<1||level>100)throw Error("level must be 1..100");
 if(snapshot.class&&String(snapshot.class).toLowerCase()!=="shadow")throw Error("Only Shadow supported");
 const stage=stages.find(s=>level>=s.min&&level<=s.max);
 const skills=snapshot.skills;
 if(skills!==undefined&&(!Array.isArray(skills)||skills.length>200||skills.some(s=>typeof s!=="string")))throw Error("skills must be English name array");
 const owned=skills===undefined?null:new Set(skills.map(s=>s.trim().toLowerCase()));
 const missing=owned?stage.required.filter(s=>!owned.has(s.toLowerCase())):null;
 const allocated=snapshot.allocatedNodeIds;
 let routes=null;
 if(allocated!==undefined){
 if(!Array.isArray(allocated)||allocated.length>150||!core.valid(g,allocated.map(String)))throw Error("Invalid ordinary topology allocation");
 const ids=allocated.map(String);
 routes=stage.targets.map(id=>{const p=core.path(g,ids,id);return {id,name:g.m.get(id)?.name||null,cost:p?.length??null,route:p};});
 }
 const alerts=[];
 if(missing?.length)alerts.push({kind:"missing_skill",items:missing,detail:"Check gem availability and level/attribute requirements; not a mandatory purchase."});
 if(snapshot.resistances!==undefined){const r=snapshot.resistances;if(!r||typeof r!=="object")throw Error("resistances must be object");for(const k of ["fire","cold","lightning"])if(typeof r[k]==="number"&&Number.isFinite(r[k])&&r[k]<75)alerts.push({kind:"resistance_gap",element:k,current:r[k],target:75,detail:"Planning target; not a campaign requirement."});}
 if(snapshot.problem==="freeze")alerts.push({kind:"diagnosis",detail:"Check Freezing Trap gem level, cold hit damage, freeze buildup and enemy resistance before investing in consume damage."});
 if(snapshot.problem==="cooldown")alerts.push({kind:"diagnosis",detail:"Check cooldown uses, recovery and arming before adding more skills."});
 return {version:"1.0.0",status:"provisional_guide_not_live_verified",level,stage,missingSkills:missing,targetRoutes:routes,alerts,limitations:["Chapter is a level estimate, not detected from Client.txt.","Skill unlocks and rotation are prior research hypotheses, not a complete validated gem database.","Missing skill detection uses English names only.","No DPS or mandatory ascendancy claim."]};
}
export {stages};
export function advise(g,snapshot){return leveling(snapshot,stages,g,core);}
