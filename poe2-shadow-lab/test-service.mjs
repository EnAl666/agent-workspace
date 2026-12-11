import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {graph,valid} from './optimizer.mjs';
import {recommend,contextScore,treeView} from './service.mjs';
const g=graph(JSON.parse(await readFile(new URL('./data.json',import.meta.url),'utf8')));
const req={snapshot:{class:'Shadow',allocatedNodeIds:[]},availablePoints:10};
const r=recommend(g,req);assert(r.candidates.length);assert.equal(r.evaluation,'heuristic_not_dps');
for(const c of r.candidates){assert.equal(c.addedNodeIds.length,10);assert(valid(g,c.allocatedNodeIds));}
const next=recommend(g,{...req,snapshot:{allocatedNodeIds:r.candidates[0].allocatedNodeIds},availablePoints:5});assert(next.candidates.every(c=>c.addedNodeIds.length===5&&valid(g,c.allocatedNodeIds)));
assert.equal(contextScore(g.m.get('55982'),{features:{necrotic:false}}).score,0);assert.throws(()=>recommend(g,{...req,snapshot:{allocatedNodeIds:['55114']}}));assert.throws(()=>recommend(g,{...req,availablePoints:21}));assert.equal(treeView(g).root,g.root);console.log('Service core tests passed');
