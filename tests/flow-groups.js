const assert=require("assert"),fs=require("fs"),vm=require("vm");
const src=fs.readFileSync("uxp/index.js","utf8");
const part=src.slice(src.indexOf("let activeFlowGroup="),src.indexOf("function refresh("));
let id=0;
const d={id:1,layers:[],async createLayerGroup({name}){const g=layer(name,true);this.layers.unshift(g);return g}};
function layer(name,group=false){
 const l={id:++id,name,layers:group?[]:null,async move(target,where){
   function remove(list){const i=list.indexOf(l);if(i>=0){list.splice(i,1);return true}return list.some(x=>x.layers&&remove(x.layers))}
   remove(d.layers);
   if(where==="inside")target.layers.push(l);else d.layers.unshift(l);
 }};return l;
}
const original=layer("Foto");d.layers.push(original);
const ctx={app:{documents:[d],activeDocument:d},doc:()=>d,flows:{Ritratto:[],Moda:[]},
 constants:{ElementPlacement:{PLACEINSIDE:"inside",PLACEBEFORE:"before"}},modal:async(n,fn)=>fn()};
vm.createContext(ctx);vm.runInContext(part,ctx);
(async()=>{
 await ctx.withFlowGroup("Ritratto",async()=>{d.layers.unshift(layer("Curve"),layer("Dodge"))});
 let g=d.layers[0];assert.equal(g.name,"PS · Ritratto");assert.equal(g.layers.length,2);
 const previous=ctx.layerIds(d);d.layers.unshift(layer("Nuovo"));
 await ctx.collectFlowLayers(d,g,previous);assert.equal(g.layers.length,3);assert.ok(d.layers.includes(original));
 await ctx.withFlowGroup("Moda",async()=>{d.layers.unshift(layer("Colore"))});
 assert.equal(d.layers[0].name,"PS · Moda");assert.equal(d.layers[0].layers.length,1);assert.ok(d.layers.includes(g));
 await assert.rejects(()=>ctx.withFlowGroup("Moda",async()=>{d.layers.unshift(layer("Parziale"));throw Error("test")}));
 assert.equal(d.layers[0].layers.length,2);
 console.log("OK · gruppi flusso, livelli successivi e operazioni parziali");
})().catch(e=>{console.error(e);process.exitCode=1});
