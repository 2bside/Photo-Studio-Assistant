const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),s=fs.readFileSync(path.join(root,"uxp/index.js"),"utf8");
const out=`const {app,core,action,constants,imaging}=require("photoshop");
function doc(){if(!app.documents.length)throw Error("Nessuna foto aperta.");return app.activeDocument}
async function modal(label,fn){return core.executeAsModal(async()=>fn(),{commandName:label})}
async function play(cmd){const r=await action.batchPlay(cmd,{});for(const x of r)if(x._obj==="error")throw Error(x.message);return r}
function requireSelection(d){if(!d.selection.bounds)throw Error("Nessuna selezione")}
${s.slice(s.indexOf("async function adjustment("),s.indexOf("const curve="))}
${s.slice(s.indexOf("function hueValues("),s.indexOf("async function perform("))}
${s.slice(s.indexOf("function rgbDepth("),s.indexOf("function skinMetrics("))}
${s.slice(s.indexOf("const beautyLooks="),s.indexOf("function renderBeautyStudio("))}
const results=[];let stage="copia";
try{
 const original=doc();rgbDepth(original);
 const d=await modal("Copia Beauty",async()=>original.duplicate("PSA Beauty foto · "+original.title,true));
 if(!d||d.id===original.id||doc().id!==d.id)throw Error("Copia non attiva.");
 const cx=Math.floor(d.width/2),cy=Math.floor(d.height/2);
 async function select(b){await modal("Selezione prova",async()=>{if(d.selection.bounds)await d.selection.deselect();await d.selection.selectRectangle(b)})}
 await select({left:cx-160,top:cy-160,right:cx+160,bottom:cy+160});beginBeautyArea();
 stage="campione";await select({left:cx-30,top:cy-30,right:cx+30,bottom:cy+30});
 results.push(await addBeautySample());
 stage="selezione";results.push(await buildBeautySelection(12,35));
 stage="maschera";await applyBeauty("Rossetto",beautyLooks.Rossetto,65);
 const l=d.activeLayers[0],m=await imaging.getLayerMask({documentID:d.id,layerID:l.id});
 try{const a=await m.imageData.getData({chunky:true});if(!a.length)throw Error("Maschera vuota");results.push("Maschera creata, opacità "+l.opacity+"%")}finally{m.imageData.dispose()}
}catch(e){results.push("ERRORE "+stage+" · "+String(e.message||e))}
await core.showAlert("Beauty foto · "+results.join("\\n")+"\\nCampione geometrico, qualità estetica da verificare. La copia resta aperta.");
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Beauty-Foto.psjs"),out);
