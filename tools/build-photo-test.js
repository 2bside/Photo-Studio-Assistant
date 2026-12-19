const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),s=fs.readFileSync(path.join(root,"uxp/index.js"),"utf8");
const studio=s.slice(s.indexOf("const gradeLooks="),s.indexOf("function renderColorStudio("));
const checks=s.slice(s.indexOf("async function createSkinCheck("),s.indexOf("function renderSkinStudio("));
const analysis=s.slice(s.indexOf("function rgbDepth("),s.indexOf("function renderExport("));
const hue=s.slice(s.indexOf("function hueValues("),s.indexOf("async function perform("));
const adjustment=s.slice(s.indexOf("async function adjustment("),s.indexOf("const curve="));
const out=`const {app,core,action,constants,imaging}=require("photoshop");
const $=()=>null;
function doc(){if(!app.documents.length)throw Error("Nessuna foto aperta.");return app.activeDocument}
async function modal(label,fn){return core.executeAsModal(async()=>fn(),{commandName:label})}
async function play(cmd){const r=await action.batchPlay(cmd,{});for(const x of r)if(x._obj==="error")throw Error(x.message);return r}
function requireSelection(d){if(!d.selection.bounds)throw Error("Nessuna selezione")}
${adjustment}
${hue}
${studio}
${checks}
${analysis}
async function thumbnail(d){
  const depth=rgbDepth(d);
  const r=await imaging.getPixels({documentID:d.id,colorSpace:"RGB",componentSize:depth,targetSize:{width:64,height:64}});
  try{
    const img=r.imageData,n=img.components;
    if(n!==3&&n!==4)throw Error("Formato miniatura non supportato.");
    const data=sampleBytes(await img.getData({chunky:true,fullRange:true}),depth);
    const rgb=new Uint8Array(img.width*img.height*3);
    for(let i=0;i<rgb.length/3;i++)for(let c=0;c<3;c++)rgb[i*3+c]=data[i*n+c];
    return rgb;
  }finally{r.imageData.dispose()}
}
function difference(a,b){
  if(a.length!==b.length)throw Error("Campioni di dimensioni diverse.");
  let sum=0;for(let i=0;i<a.length;i++)sum+=Math.abs(a[i]-b[i]);return sum/a.length;
}
const results=[];let stage="documento",copy;
try{
  const original=doc(),originalId=original.id;
  if(original.mode!==constants.DocumentMode.RGB)throw Error("Aprire una foto RGB.");
  copy=await modal("Copia collaudo foto",async()=>original.duplicate("PSA COLLAUDO · "+original.title,true));
  if(!copy||copy.id===originalId||app.activeDocument.id!==copy.id)throw Error("Copia non attiva.");
  results.push("Copia indipendente · originale non modificato dal test");
  stage="campionamento";
  await modal("Selezione su copia",async()=>{
    if(copy.selection.bounds)await copy.selection.deselect();
    const w=copy.width,h=copy.height;
    await copy.selection.selectRectangle({left:Math.floor(w*.4),top:Math.floor(h*.35),right:Math.floor(w*.6),bottom:Math.floor(h*.5)});
  });
  await analyze(copy);
  if(!skinLast||!skinLast.metrics.count)throw Error("Campione vuoto.");
  results.push("Campione locale · "+skinLast.metrics.count+" pixel ridotti");
  await modal("Deseleziona copia",async()=>copy.selection.deselect());
  stage="grading";
  stage="lettura prima del grading";
  const before=await thumbnail(copy);
  stage="creazione curve";
  await applyGrade({look:"Cinema",strength:65,shadows:-5,mids:2,highlights:4});
  stage="lettura dopo grading";
  const after=await thumbnail(copy),delta=difference(before,after);
  stage="nascondi grading";
  await toggleTracked(lastGrade);
  stage="lettura confronto";
  const restored=difference(before,await thumbnail(copy));
  stage="mostra grading";
  await toggleTracked(lastGrade);
  results.push("Grading · differenza media "+delta.toFixed(2)+"/255");
  results.push("Confronto · scarto dopo disattivazione "+restored.toFixed(2)+"/255");
  if(restored>1)throw Error("Il confronto non ripristina il campione entro la tolleranza.");
  stage="controlli pelle";
  for(const kind of ["mono","contrast","sat"]){
    await createSkinCheck(kind);
    if(!trackedLayer(lastCheck))throw Error("Livello mancante: "+kind);
    results.push("Controllo "+kind+" creato");
  }
  await toggleTracked(lastCheck);
  results.push("Controlli nascosti; grading visibile sulla copia.");
}catch(e){results.push("ERRORE "+stage+" · "+String(e.message||e))}
await core.showAlert("Collaudo foto · "+results.join("\\n")+"\\nLa copia resta aperta. Il campione centrale è geometrico e può non contenere pelle.");
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Foto-Copia.psjs"),out);
