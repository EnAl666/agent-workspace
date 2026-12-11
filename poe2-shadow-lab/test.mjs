import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {graph,path,valid,optimize} from './optimizer.mjs';
const g=graph(JSON.parse(await readFile('data.json','utf8')));assert.equal(g.root,'44683');assert(!g.m.has('54987'));assert(!valid(g,['55114']));for(const id of ['55114','63659'])assert(valid(g,path(g,[],id)));let ids=[];for(const b of [10,20,30]){const p=optimize(g,b,ids);assert.equal(p.ids.length,b);assert(valid(g,p.ids));assert(ids.every(x=>p.ids.includes(x)));ids=p.ids;}console.log('Tests passed');
