const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const s=fs.readFileSync(path.join(__dirname,"../uxp/index.js"),"utf8");
const ctx=vm.createContext({require:()=>({storage:{localFileSystem:{}},entrypoints:{setup(){}}}),document:{getElementById:()=>({onclick:null})}});
const pure=s.slice(s.indexOf("const gradeLooks="),s.indexOf("let lastGrade="))+
  s.slice(s.indexOf("function rgbDepth("),s.indexOf("async function analyze("));
vm.runInContext(pure,ctx);
const run=x=>vm.runInContext(x,ctx);
for(const look of ["Neutro","Caldo","Freddo","Editoriale","Cinema"]){
  const curves=run('gradeCurveData('+JSON.stringify(look)+',100,{shadows:-15,mids:15,highlights:-15})');
  assert.equal(curves.length,3);
  for(const c of curves)for(let i=1;i<c.curve.length;i++)assert.ok(c.curve[i].vertical>c.curve[i-1].vertical);
}
assert.deepEqual(Array.from(run('sampleBytes(Uint16Array.from([0,257,32768,65535]),16)')),[0,1,128,255]);
assert.throws(()=>run('sampleBytes(new Uint8Array(1),32)'));
const m=run('skinMetrics(Uint8Array.from([100,100,100,200,200,200,255,255,255,0,0,0]),Uint8Array.from([255,255,0,0]),3,1,2,2)');
assert.equal(m.count,2);assert.equal(m.clipped,0);assert.equal(m.localContrast,100);
assert.equal(m.hist.reduce((a,b)=>a+b,0),2);
assert.throws(()=>run('skinMetrics(new Uint8Array(3),new Uint8Array(1),3,1,1,1)'));
console.log("OK · curve, limiti, campioni e maschere");
