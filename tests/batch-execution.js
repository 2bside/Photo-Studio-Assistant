const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../uxp/index.js"),"utf8"),ctx=vm.createContext({});
vm.runInContext(source.slice(source.indexOf("async function executeBatch("),source.indexOf("let batchState=")),ctx);
const execute=vm.runInContext("executeBatch",ctx);
(async()=>{
  const events=[],seen=[],control={cancel:false};
  const out=await execute(["a","b","c","d"],async job=>{
    seen.push(job);if(job==="b")throw Error("Profilo non disponibile");
    if(job==="c")control.cancel=true;
  },control,e=>events.push(e.phase));
  assert.deepEqual(seen,["a","b","c"]);
  assert.deepEqual(Array.from(out.results,r=>r.status),["ok","error","ok"]);
  assert.equal(out.results[1].message,"Profilo non disponibile");
  assert.deepEqual(Array.from(out.remaining),["d"]);
  assert.deepEqual(events,["start","done","start","done","start","done"]);
  const retry=await execute(Array.from(out.results).filter(r=>r.status==="error").map(r=>r.job),async()=>{}, {cancel:false});
  assert.equal(retry.results[0].status,"ok");
  const stopped=await execute(["a"],async()=>{throw Error("Non deve partire")},{cancel:true});
  assert.equal(stopped.results.length,0);assert.equal(stopped.remaining.length,1);
  console.log("OK · avanzamento batch, errori, ripetizione e interruzione");
})().catch(e=>{console.error(e);process.exitCode=1});
