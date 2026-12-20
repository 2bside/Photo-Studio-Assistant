const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const s=fs.readFileSync(path.join(root,"uxp/index.js"),"utf8");
const out=`const {app,core,action,constants,imaging}=require("photoshop");
function doc(){return app.activeDocument}
async function modal(label,fn){return core.executeAsModal(async()=>fn(),{commandName:label})}
async function play(cmd){const r=await action.batchPlay(cmd,{});for(const x of r)if(x._obj==="error")throw Error(x.message);return r}
${s.slice(s.indexOf("const adobeTools="),s.indexOf("function renderAdobeStudio("))}
${s.slice(s.indexOf("async function detailCopy("),s.indexOf("function renderDetailStudio("))}
const results=[];let stage="campione";
try{
 let d;
 await modal("Campione Adobe",async()=>{
  d=await app.createDocument({name:"PSA Adobe test",width:400,height:400,resolution:72,mode:"RGBColorMode",fill:"white"});
  await d.selection.selectRectangle({left:80,top:90,right:220,bottom:260});
 });
 stage="selezione";
 results.push(await prepareAdobeCopy("Generative Fill"));
 let c=doc(),b=c.selection.bounds;
 if(!b||Math.abs(b.left-80)>1||Math.abs(b.bottom-260)>1)throw Error("Selezione non conservata.");
 stage="Camera Raw";
 results.push(await prepareAdobeCopy("Camera Raw"));
 stage="dettaglio";
 c=doc();await modal("Deseleziona",async()=>{if(c.selection.bounds)await c.selection.deselect()});
 results.push(await detailCopy({amount:80,radius:1,threshold:3,median:1}));
 stage="menu";
 const title=await core.getMenuCommandTitle({commandID:1017});
 results.push("Titolo comando di controllo · "+title);
 if(matchesAdobeTitle("Camera Raw",title))throw Error("Titolo inatteso.");
}catch(e){results.push("ERRORE "+stage+" · "+String(e.message||e))}
await core.showAlert("Adobe test · "+results.join("\\n")+"\\nCopie sintetiche lasciate aperte.");
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Adobe.psjs"),out);
