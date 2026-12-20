const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
class Element {
  constructor(tag){this.tag=tag;this.children=[];this.style={};this.value="";this.textContent=""}
  setAttribute(name,value){this[name]=value}
  appendChild(x){this.children.push(x);return x}
  set innerHTML(x){this.children=[]}
  get innerHTML(){return ""}
}
const elements=new Map();
const document={
  createElement:tag=>new Element(tag),
  getElementById:id=>{if(!elements.has(id))elements.set(id,new Element(id));return elements.get(id)}
};
const commands=[];
const doc={
  id:1,title:"Test.psd",width:1200,height:1800,selection:{bounds:{left:1,top:1,right:100,bottom:100}},
  createPixelLayer:async o=>({name:o.name}),
  layers:[],createLayerGroup:async o=>({id:42,name:o.name,layers:[]})
};
const photoshop={
  app:{documents:[doc],activeDocument:doc},
  core:{executeAsModal:async fn=>fn()},
  action:{batchPlay:async list=>{commands.push(...list);return list.map(()=>({}))}},
  constants:{Intent:{RELATIVECOLORIMETRIC:1}},imaging:{}
};
const uxp={storage:{localFileSystem:{}},entrypoints:{setup(){}}};
const context=vm.createContext({document,require:name=>name==="photoshop"?photoshop:uxp,console});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../uxp/index.js"),"utf8"),context);
(async()=>{
  vm.runInContext('for(const t of catalog){renderTool(document.createElement("main"),t)}',context);
  const rows=vm.runInContext('catalog.map(t=>rowTool(t))',context);
  const names=vm.runInContext('catalog.map(t=>t[1])',context);
  rows.forEach((row,i)=>{
    assert.equal(row.children[0].children[0].textContent,names[i]);
    assert.equal(row.children[0].children[0].className,"row-label");
    assert.ok(!row.children[0].children.some(c=>c.textContent==="Azione"));
    assert.equal(typeof row.onclick,"function");
  });
  assert.equal(vm.runInContext('Object.values(flows).flat().filter(t=>t!=="Export"&&!catalog.some(x=>x[1]===t)).length',context),0);
  for(const kind of ["group","layer","brightness","curves","hue","masked","teeth","vignette","dodge","subject"]){
    await vm.runInContext('perform(["test","test","test",'+JSON.stringify(kind)+'],{})',context);
  }
  await vm.runInContext('prepareFlow("Ritratto naturale")',context);
  vm.runInContext('renderExport(document.createElement("main"))',context);
  assert(commands.length>0);
  console.log("OK · catalogo, flussi, rendering e invocazioni simulate");
})().catch(e=>{console.error(e);process.exitCode=1});
