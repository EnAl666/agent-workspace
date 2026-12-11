import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {graph} from './optimizer.mjs';
import {advise} from './leveling.mjs';
const g=graph(JSON.parse(await readFile(new URL('./data.json',import.meta.url),'utf8')));
for(let level=1;level<=100;level++){const r=advise(g,{level,skills:[],allocatedNodeIds:[]});assert(r.stage);assert(r.targetRoutes.every(t=>t.cost!==null));}
assert(advise(g,{level:31,skills:['Freezing Trap','Shroud','Concussive Trap']}).missingSkills.includes('Detonate'));assert.equal(advise(g,{level:31}).missingSkills,null);assert.throws(()=>advise(g,{level:0}));console.log('Leveling tests passed');
