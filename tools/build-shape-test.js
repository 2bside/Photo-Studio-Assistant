const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),s=fs.readFileSync(path.join(root,"uxp/index.js"),"utf8");
const out=`const {app,core,action,constants,imaging}=require("photoshop");
function doc(){return app.activeDocument}
async function modal(label,fn){return core.executeAsModal(async()=>fn(),{commandName:label})}
async function play(cmd){const r=await action.batchPlay(cmd,{});for(const x of r)if(x._obj==="error")throw Error(x.message);return r}
${s.slice(s.indexOf("// Shape operations"),s.indexOf("function renderShapeStudio("))}
const results=[];let stage="preparazione";
try{
 let original;
 await modal("Campione forma",async()=>{
  original=await app.createDocument({name:"PSA forma test",width:400,height:500,resolution:72,mode:"RGBColorMode",fill:"white"});
  await original.selection.selectRectangle({left:80,top:120,right:320,bottom:400});
 });
 stage="allungamento";
 results.push(await shapeCopy("Allungamento gambe",10,8,results));
 let copy=doc(),layer=copy.activeLayers[0],b=layer.bounds;
 if(copy.id===original.id||!b||b.bottom-b.top<280)throw Error("Copia o trasformazione inattesa.");
 results.push("Livello trasformato · "+Math.round(b.right-b.left)+" × "+Math.round(b.bottom-b.top)+" · origine "+b.left+", "+b.top);
 if(Math.abs(b.left-60)>2||Math.abs(b.top-100)>2)throw Error("Posizione non allineata alla selezione sfumata.");
 stage="marionetta";
 await modal("Attiva originale test",async()=>{app.activeDocument=original});
 results.push(await shapeCopy("Alterazione marionetta",5,0));
 copy=doc();layer=copy.activeLayers[0];
 results.push("Livello avanzato preparato · "+layer.name);
}catch(e){results.push("ERRORE "+stage+" · "+String(e.message||e))}
await core.showAlert("Forma test · "+results.join("\\n"));
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Forma.psjs"),out);
