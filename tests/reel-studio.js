const assert=require("assert"),fs=require("fs"),vm=require("vm");
const src=fs.readFileSync("uxp/index.js","utf8");
const part=src.slice(src.indexOf("async function activateReelTool("),src.indexOf("const reelTools="));
let calls=[],fail=false;
const base={id:1},subject={id:2,async delete(){calls.push("delete")},async applyMotionBlur(a,d){calls.push(["blur",a,d]);if(fail)throw Error("filter")}};
const d={title:"test",mode:"RGB",activeLayers:[subject],selection:{bounds:{left:1,top:1,right:8,bottom:8},async deselect(){this.bounds=null}},
 async createPixelLayer(){return subject}};
const ctx={Number,Math,Error,doc:()=>d,rgbDepth:()=>8,requireSelection:async()=>{},
 modal:async(n,f)=>f(),selectedCompositeLayer:async()=>subject,
 constants:{BlendMode:{DISSOLVE:"dissolve"},ElementPlacement:{PLACEAFTER:"after"}},
 async play(commands){calls.push(commands);if(commands[0]._obj==="make"&&commands[0]._target){d.activeLayers=[{id:3,move(){calls.push("move")},async delete(){}}]}},
 async adjustment(){calls.push("curve")},curve:x=>x};
vm.createContext(ctx);vm.runInContext(part,ctx);
(async()=>{
 await assert.rejects(()=>ctx.activateReelTool("bad"));
 await assert.rejects(()=>ctx.reelMotion({angle:0,distance:0}));
 await ctx.reelMotion({angle:90,distance:45});assert.ok(calls.some(x=>Array.isArray(x)&&x[0]==="blur"&&x[1]===90));
 fail=true;await assert.rejects(()=>ctx.reelMotion({angle:0,distance:1}));assert.ok(calls.includes("delete"));fail=false;
 await assert.rejects(()=>ctx.reelLight(101));d.selection.bounds={left:0};await assert.rejects(()=>ctx.reelLight(25));
 d.selection.bounds=null;await ctx.reelLight(25);assert.ok(calls.includes("curve"));
 await ctx.reelDissolve({opacity:75});assert.equal(subject.opacity,75);assert.equal(subject.blendMode,"dissolve");assert.ok(calls.includes("move"));
 assert.ok(fs.existsSync("uxp/assets/fumo.png"));
 console.log("OK · Reel Studio, parametri, maschere, fusione e pulizia");
})().catch(e=>{console.error(e);process.exitCode=1});
