const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,"..");
const src=fs.readFileSync(path.join(root,"uxp/index.js"),"utf8");
const helpers=src.slice(src.indexOf("async function play("),src.indexOf("function button("));
const product=src.slice(src.indexOf("async function productCopy("),src.indexOf("async function runSafe("));
const ops=src.slice(src.indexOf("async function adjustment("),src.indexOf("async function requireSelection("));
const out=`// Generato da tools/build-diagnostic.js. Crea solo un nuovo documento di prova.
const {app,core,action,constants}=require("photoshop");
let productTest=false;
${helpers.replace("async function play(","async function nativePlay(")}
async function play(commands){
  if(productTest && commands.some(c=>c._obj==="autoCutout")){
    await app.activeDocument.selection.selectRectangle({left:200,top:200,right:600,bottom:800});
    return [];
  }
  return nativePlay(commands);
}
function doc(){if(!app.documents.length)throw Error("Nessun documento");return app.activeDocument}
async function requireSelection(d){if(!d.selection.bounds)throw Error("Nessuna selezione")}
${ops}
${product}
await (async()=>{
  const results=[];
  let testDoc;
  try{
    await core.executeAsModal(async()=>{
      testDoc=await app.createDocument({name:"PSA diagnostica",width:800,height:1000,resolution:72,mode:"RGBColorMode",fill:"white"});
    },{commandName:"Crea documento diagnostico"});
    for(const kind of ["layer","group","brightness","curves","hue","vignette","dodge","masked","teeth"]){
      try{
        await core.executeAsModal(async()=>{
          if(testDoc.selection.bounds)await testDoc.selection.deselect();
          if(kind==="masked"||kind==="teeth")await testDoc.selection.selectAll();
        },{commandName:"Prepara test"});
        await perform(["Test",kind,"Test",kind],{grade:"Caldo",mid:4,sat:-10});
        results.push("OK "+kind);
      }catch(e){results.push("ERRORE "+kind+": "+String(e.message||e))}
    }
    try{
      // Selection deterministica sul documento sintetico, senza invocare l’AI.
      await core.executeAsModal(async()=>{
        if(testDoc.selection.bounds)await testDoc.selection.deselect();
        await testDoc.selection.selectRectangle({left:200,top:200,right:600,bottom:800});
        await action.batchPlay([{_obj:"fill",using:{_enum:"fillContents",_value:"black"}}],{});
        await testDoc.selection.deselect();
      },{commandName:"Prepara soggetto sintetico"});
      productTest=true;
      await productCopy("Bianco");
      results.push("OK catalogo con selezione di prova");
    }catch(e){results.push("ERRORE catalogo: "+String(e.message||e))}
    finally{productTest=false}
  }catch(e){results.push("ERRORE iniziale: "+String(e.message||e))}
  await core.showAlert("Photo Studio Assistant · Diagnostica\\n"+results.join("\\n")+"\\nIl documento di prova resta aperto.");
})().catch(e=>console.log(e));
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Photoshop.psjs"),out);
