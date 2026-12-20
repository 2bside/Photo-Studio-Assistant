const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const s=fs.readFileSync(path.join(__dirname,"../uxp/index.js"),"utf8");
let created=false;
const d={width:100,height:100,selection:{bounds:{left:1,top:1,right:20,bottom:20}},
  layers:[{id:7,isBackgroundLayer:true}],createPixelLayer:async()=>{created=true}};
const ctx=vm.createContext({requireSelection:async()=>{},modal:async(_,fn)=>fn(),
  action:{batchPlay:async()=>[{layerID:7}]}});
vm.runInContext(s.slice(s.indexOf("async function contactShadow("),s.indexOf("async function applyFlowBase(")),ctx);
(async()=>{
 await assert.rejects(vm.runInContext("contactShadow",ctx)(d,20),/Sfondo bloccato/);
 assert.equal(created,false);
 console.log("OK · ombra su Sfondo bloccato bloccata prima di modificare il documento");
})().catch(e=>{console.error(e);process.exitCode=1});
