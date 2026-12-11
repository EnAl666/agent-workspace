import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {graph} from './optimizer.mjs';
import {recommend,treeView} from './service.mjs';
const g=graph(JSON.parse(await readFile(new URL('./data.json',import.meta.url),'utf8')));
const tree=JSON.stringify(treeView(g));
const port=Number(process.env.PASSIVE_PORT||8765);
const server=http.createServer(async(req,res)=>{const send=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));};try{if(req.method==='GET'&&req.url==='/health')return send(200,{ok:true,version:'1.0.0',evaluation:'heuristic_not_dps'});if(req.method==='GET'&&req.url==='/tree'){res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'});return res.end(tree);}if(req.method==='POST'&&req.url==='/recommend'){if(!String(req.headers['content-type']).startsWith('application/json'))return send(415,{error:'application/json required'});let body='';for await(const chunk of req){body+=chunk.toString();if(body.length>65536)return send(413,{error:'request too large'});}return send(200,recommend(g,JSON.parse(body)));}return send(404,{error:'not found'});}catch(e){send(400,{error:String(e.message||e)});}});
server.listen(port,'127.0.0.1',()=>console.log('Passive service http://127.0.0.1:'+port));
