const assert=require("assert"),fs=require("fs"),vm=require("vm");
const src=fs.readFileSync("uxp/index.js","utf8");
const part=src.slice(src.indexOf("function selectionRGBA("),src.indexOf("function renderVideoTechnique("));
let id=1,written=[],fail=false;
const base={id:1};
const d={id:10,width:20,height:20,layers:[base],activeLayers:[base],
 selection:{bounds:{left:2,top:3,right:4,bottom:5},async feather(){},async deselect(){this.bounds=null}},
 async createPixelLayer({name}){
   const l={id:++id,name,async delete(){d.layers=d.layers.filter(x=>x!==l)},
     async applyMedianNoise(r){l.radius=r}};
   this.layers.unshift(l);this.activeLayers=[l];return l;
 }};
function image(w,h,n,value){return {width:w,height:h,components:n,colorProfile:"test",
 async getData(){return new Uint8Array(w*h*n).fill(value)},dispose(){}}}
const imaging={
 async getPixels(){return {imageData:image(fail?1:2,2,3,80)}},
 async getSelection(){return {imageData:image(2,2,1,128)}},
 async createImageDataFromBuffer(data,o){written.push(data);return {dispose(){}}},
 async putPixels(){}
};
const ctx={Uint8Array,Uint16Array,Number,Math,Error,imaging,doc:()=>d,
 rgbDepth:()=>8,constants:{DocumentMode:{RGB:"RGB"}},requireSelection:async()=>{},
 layerIds:doc=>new Set(doc.layers.map(l=>l.id)),modal:async(n,fn)=>fn(),
 curve:x=>({x}),async adjustment(){await d.createPixelLayer({name:"curve"})},
 async play(){},};
d.mode="RGB";vm.createContext(ctx);vm.runInContext(part,ctx);
(async()=>{
 assert.deepEqual(Array.from(ctx.selectionRGBA(Uint8Array.from([20,30,40,200]),4,Uint8Array.from([128]),1,8)),[20,30,40,100]);
 assert.throws(()=>ctx.selectionRGBA(new Uint8Array(3),3,new Uint8Array(2),1,8));
 await ctx.videoRetouch("hair",{feather:0,strength:60,radius:2});
 assert.equal(d.layers[0].radius,2);assert.equal(d.layers[0].opacity,60);assert.equal(written[0][3],128);
 d.selection.bounds={left:2,top:3,right:4,bottom:5};
 await ctx.videoRetouch("eyes",{feather:0,strength:35});
 assert.equal(d.layers[0].opacity,35);
 d.selection.bounds={left:2,top:3,right:4,bottom:5};fail=true;
 const before=d.layers.length;
 await assert.rejects(()=>ctx.videoRetouch("hair",{feather:0,strength:50,radius:1}));
 assert.equal(d.layers.length,before);assert.ok(d.layers.includes(base));
 await assert.rejects(()=>ctx.videoRetouch("bad",{feather:0,strength:50}));
 console.log("OK · tecniche locali, selezione, opacità e pulizia errori");
})().catch(e=>{console.error(e);process.exitCode=1});
