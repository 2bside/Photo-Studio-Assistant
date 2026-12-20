const assert=require("assert"),fs=require("fs"),vm=require("vm");
const source=fs.readFileSync("uxp/index.js","utf8");
const part=source.slice(source.indexOf("// Preview documents"),source.indexOf("function button(label"));
let next=1,active=1,docs=[],built=[],failure=false;
function make(id,title,bounds={left:1,top:2,right:20,bottom:30}){
  const d={id,title,selection:{bounds},async duplicate(name,merged){
    const c=make(++next,name,this.selection.bounds);c.merged=merged;docs.push(c);active=c.id;return c;
  },async closeWithoutSaving(){docs=docs.filter(x=>x.id!==this.id);if(active===this.id)active=docs[0]?.id}};
  return d;
}
docs.push(make(1,"Originale"));
const app={get documents(){return docs},get activeDocument(){return docs.find(d=>d.id===active)}};
const ctx={app,busy:false,doc:()=>app.activeDocument,modal:async(n,fn)=>fn(),
 play:async commands=>{active=commands[0]._target[0]._id},
 status:()=>{},setTimeout:(fn,ms)=>setTimeout(fn,Math.min(ms,8)),clearTimeout,
 el:()=>({children:[],appendChild(c){this.children.push(c)}}),
 button:(label,fn)=>({label,onclick:fn})};
vm.createContext(ctx);
vm.runInContext(part,ctx);
const delay=()=>new Promise(r=>setTimeout(r,25));
(async()=>{
 let value=3;
 const parent={appendChild(c){this.card=c}};
 const request=ctx.attachPreview(parent,()=>({value,requireSelection:true}),async(v,d)=>{
   if(failure)throw Error("test");built.push([v.value,d.id]);
 },true);
 request();await delay();
 assert.equal(docs.length,2);assert.equal(docs[1].merged,true);assert.notEqual(active,1);
 assert.deepEqual(built[0][0],3);
 value=8;request();await delay();
 assert.equal(docs.length,2);assert.equal(built.at(-1)[0],8);
 await ctx.discardPreview();assert.equal(docs.length,1);assert.equal(active,1);
 failure=true;request();await delay();assert.equal(docs.length,1);assert.equal(active,1);
 await ctx.discardPreview();
 failure=false;request();await ctx.discardPreview();await delay();assert.equal(docs.length,1);
 request();await delay();docs.push(make(++next,"Altro"));active=next;
 await ctx.discardPreview();assert.equal(docs.length,2);assert.equal(active,next);
 console.log("OK · anteprima, aggiornamento, annullamento, errore e cambio documento");
})().catch(e=>{console.error(e);process.exitCode=1});
