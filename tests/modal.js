const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../uxp/index.js"),"utf8");
let modalDepth=0,disposed=0,selectedTool,selectionWritten=false;
const box={left:0,top:0,right:4,bottom:4};
const d={id:1,width:4,height:4,mode:"RGB",bitsPerChannel:8,selection:{bounds:box}};
function inside(){assert.equal(modalDepth,1,"Photoshop API fuori dall’ambito modale")}
function image(w,h,n,values){
  const data=Uint8Array.from({length:w*h*n},(_,i)=>values[i%n]);
  return {width:w,height:h,components:n,async getData(){inside();return data},dispose(){disposed++}};
}
const imaging={
  async getPixels(o){inside();const b=o.sourceBounds,t=o.targetSize||{width:b.right-b.left,height:b.bottom-b.top};return {imageData:image(t.width,t.height,3,[180,90,70])}},
  async getSelection(o){inside();const b=o.sourceBounds,t=o.targetSize||{width:b.right-b.left,height:b.bottom-b.top};return {imageData:image(t.width,t.height,1,[255])}},
  async createImageDataFromBuffer(b,o){inside();return image(o.width,o.height,1,[255])},
  async putSelection(){inside();selectionWritten=true}
};
const ctx=vm.createContext({Uint8Array,Infinity,Math,imaging,app:{documents:[d],activeDocument:d},
  constants:{DocumentMode:{RGB:"RGB"},BitsPerChannelType:{EIGHT:8,SIXTEEN:16}},
  core:{async executeAsModal(fn){assert.equal(modalDepth,0,"Ambito modale annidato");modalDepth++;try{return await fn({})}finally{modalDepth--}}},
  action:{async batchPlay(cmd){inside();selectedTool=cmd[0]._target[0]._ref;return [{}]}},
  $:()=>null,doc:()=>d,drawSkinResult:()=>{},requireSelection:async()=>{}});
function slice(a,b){return source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))}
vm.runInContext(slice("async function play(","function button(")+slice("const beautyLooks=","async function applyBeauty(")+
  slice("async function activateSelectionTool(","function renderBeautyStudio(")+slice("function rgbDepth(","// Batch plans are built"),ctx);
const run=s=>vm.runInContext(s,ctx);
(async()=>{
  await run("beginBeautyArea()");await run("addBeautySample()");
  await run("buildBeautySelection(8,35)");assert.equal(selectionWritten,true);
  await run("analyze(app.activeDocument)");
  await run('activateSelectionTool("marqueeRectTool")');assert.equal(selectedTool,"marqueeRectTool");
  await run('activateSelectionTool("lassoTool")');assert.equal(selectedTool,"lassoTool");
  assert.equal(modalDepth,0);assert.ok(disposed>=5);
  await assert.rejects(run('activateSelectionTool("unknown")'));
  console.log("OK · ambiti modali, campioni, selezione, analisi e strumenti");
})().catch(e=>{console.error(e);process.exitCode=1});
