const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
class Element {
  constructor(tag){this.tag=tag;this.children=[];this.style={};this.attrs={};this.value="";this.textContent="";this.scrollTop=0}
  setAttribute(k,v){this.attrs[k]=v}
  getAttribute(k){return this.attrs[k]}
  appendChild(x){this.children.push(x);return x}
  set innerHTML(v){this.children=[]}
  get innerHTML(){return ""}
}
const roots=Object.fromEntries(["nav","view","doc","docMeta","status","panelScroll","refresh","scrollTop"].map(id=>[id,new Element(id)]));
const document={createElement:t=>new Element(t),getElementById:id=>roots[id]||null};
let tool=null,modal=false;
const d={id:1,title:"Test.psd",width:800,height:600,mode:"RGB",bitsPerChannel:8,selection:{bounds:null}};
const ps={app:{documents:[d],activeDocument:d},constants:{DocumentMode:{RGB:"RGB"},BitsPerChannelType:{EIGHT:8,SIXTEEN:16}},imaging:{},
  core:{async executeAsModal(fn){assert.equal(modal,false);modal=true;try{return await fn()}finally{modal=false}}},
  action:{async batchPlay(cmd){assert.equal(modal,true);tool=cmd[0]._target[0]._ref;return [{}]}}};
const uxp={storage:{localFileSystem:{getDataFolder:async()=>({getEntries:async()=>[]})}},entrypoints:{setup(){}}};
const ctx=vm.createContext({document,require:n=>n==="photoshop"?ps:uxp,console,setTimeout,clearTimeout});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../uxp/index.js"),"utf8"),ctx);
function all(node){return [node,...node.children.flatMap(all)]}
function find(node,p){const n=all(node).find(p);assert.ok(n,"Elemento UI mancante");return n}
function tab(name){return find(roots.nav,n=>n.children.some(c=>c.textContent===name))}
function byText(root,name){return find(root,n=>n.textContent===name)}
(async()=>{
 await new Promise(resolve=>setImmediate(resolve));
 for(const name of ["Flussi","Strumenti","Colore","Export"]){
   tab(name).onclick();assert.equal(tab(name).attrs["aria-current"],"page");
   assert.ok(roots.view.children.length);
 }
 tab("Strumenti").onclick();
 const search=find(roots.view,n=>n.tag==="input"&&n.className==="search");
 search.value="Beauty Studio";search.oninput();
 find(roots.view,n=>n.className==="tool-row").onclick();
 assert.ok(byText(roots.view,"SELEZIONE ASSISTITA"));
 const area=find(roots.view,n=>n.className==="accordion-toggle"&&n.children.some(c=>c.textContent==="1 · Delimita la zona"));
 assert.equal(area.attrs["aria-expanded"],"true");area.onclick();assert.equal(area.attrs["aria-expanded"],"false");area.onclick();
 const activate=byText(roots.view,"Attiva · Selezione rettangolare");
 await find(roots.view,n=>n.children.includes(activate)).onclick();
 assert.equal(tool,"marqueeRectTool");
 assert.match(roots.status.textContent,/Strumento attivo/);
 const lasso=byText(roots.view,"Attiva · Lazo");
 await find(roots.view,n=>n.children.includes(lasso)).onclick();assert.equal(tool,"lassoTool");
 await byText(roots.view,"Salva zona").onclick();
 assert.match(roots.status.textContent,/selezione/i);
 let finish;
 ctx.pending=()=>new Promise(resolve=>{finish=resolve});
 const work=vm.runInContext("runSafe(pending)",ctx);
 assert.equal(roots.panelScroll.style.bottom,"72px");
 tab("Colore").onclick();assert.ok(byText(roots.view,"Conferma grading"));
 await Promise.resolve();finish("Completato");await work;
 vm.runInContext('status("")',ctx);assert.equal(roots.panelScroll.style.bottom,"0px");
 assert.equal(roots.status.style.display,"none");
 tab("Export").onclick();assert.ok(byText(roots.view,"Riprova solo i file falliti"));
 console.log("OK · navigazione GUI, ricerca, Beauty, strumenti, messaggi ed Export simulati");
})().catch(e=>{console.error(e);process.exitCode=1});
