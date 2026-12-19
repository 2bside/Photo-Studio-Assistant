const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),s=fs.readFileSync(path.join(root,"uxp/index.js"),"utf8");
const out=`const {app,core,action,constants,imaging}=require("photoshop");
function doc(){if(!app.documents.length)throw Error("Apri una foto.");return app.activeDocument}
async function modal(label,fn){return core.executeAsModal(async()=>fn(),{commandName:label})}
async function play(cmd){const r=await action.batchPlay(cmd,{});for(const x of r)if(x._obj==="error")throw Error(x.message);return r}
${s.slice(s.indexOf("// Shape operations"),s.indexOf("function renderShapeStudio("))}
async function thumbnail(d){
 const p=await imaging.getPixels({documentID:d.id,colorSpace:"RGB",componentSize:8,targetSize:{width:64,height:64}});
 try{return Array.from(await p.imageData.getData({chunky:true}))}finally{p.imageData.dispose()}
}
const results=[];let stage="documento";
try{
 const original=doc(),originalId=original.id;
 if(original.mode!==constants.DocumentMode.RGB)throw Error("Apri una foto RGB.");
 stage="duplicazione originale";
 let prep=await modal("Prepara copia test",async()=>original.duplicate("PSA preparazione test forma",false));
 if(prep.id===originalId||doc().id!==prep.id)throw Error("Copia non attiva.");
 const cx=Math.floor(prep.width/2),cy=Math.floor(prep.height/2);
 await modal("Selezione geometrica",async()=>{
  if(prep.selection.bounds)await prep.selection.deselect();
  await prep.selection.selectRectangle({left:cx-100,top:cy-150,right:cx+100,bottom:cy+150});
 });
 stage="allungamento";
 results.push(await shapeCopy("Allungamento gambe",5,8,results));
 const d=doc(),l=d.activeLayers[0],b=l.bounds;
 if(d.id===originalId||d.id===prep.id||!b||b.bottom<=b.top)throw Error("Livello o copia non validi.");
 results.push("Livello · "+Math.round(b.right-b.left)+" × "+Math.round(b.bottom-b.top));
 results.push("Originale lasciato senza interventi dal test · ID "+originalId);

}catch(e){results.push("ERRORE "+stage+" · "+String(e.message||e))}
await core.showAlert("Forma foto · "+results.join("\\n")+"\\nRegione centrale geometrica. Copie di prova lasciate aperte.");
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Forma-Foto.psjs"),out);
