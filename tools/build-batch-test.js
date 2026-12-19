const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const s=fs.readFileSync(path.join(root,"uxp/index.js"),"utf8");
const out=`const {app,core,action,constants}=require("photoshop");
const fs=require("uxp").storage.localFileSystem;
function doc(){return app.activeDocument}
async function modal(label,fn){return core.executeAsModal(async()=>fn(),{commandName:label})}
async function play(cmd){const r=await action.batchPlay(cmd,{});for(const x of r)if(x._obj==="error")throw Error(x.message);return r}
${s.slice(s.indexOf("async function placeEffectEntry("),s.indexOf("function renderEffectStudio("))}
${s.slice(s.indexOf("const socialExports="),s.indexOf("let batchState="))}
const results=[];let stage="campione";
try{
 const folder=await (await fs.getTemporaryFolder()).createFolder("PSA-batch-"+Date.now());
 let d;
 await modal("Documento test",async()=>{d=await app.createDocument({name:"PSA batch test",width:512,height:384,resolution:72,mode:"RGBColorMode",fill:"white"})});
 const asset=await folder.createFile("texture.png");
 await modal("Prepara risorsa",async()=>d.saveAs.png(asset,{},true));
 stage="effetto";
 await placeEffectEntry(d,asset,fs.createSessionToken(asset),"test",65,"Scolora",110);
 const layer=d.activeLayers[0];results.push("Effetto · "+layer.name+" · opacità "+layer.opacity);
 stage="export";
 const used=new Set();
 for(const format of ["JPEG","PNG","TIFF"]){
   const cfg=exportSettings({format,profile:"sRGB IEC61966-2.1",size:256,quality:10,suffix:"_test"});
   const name=outputName("Foto.psd",cfg,used);
   await exportOne(d,cfg,folder,name);
   results.push(format+" · "+name);
 }
 const entries=await folder.getEntries();
 if(entries.length!==4)throw Error("Numero file inatteso "+entries.length);
 results.push("File presenti · "+entries.length);
}catch(e){results.push("ERRORE "+stage+" · "+String(e.message||e))}
await core.showAlert("Effetti e batch · "+results.join("\\n")+"\\nDocumenti e file temporanei di prova conservati.");
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Batch-Effetti.psjs"),out);
