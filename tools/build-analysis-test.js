const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,"..");
const s=fs.readFileSync(path.join(root,"uxp/index.js"),"utf8");
const fn=s.slice(s.indexOf("function rgbDepth("),s.indexOf("function renderExport("));
const out=`const {app,core,imaging,constants}=require("photoshop");
let skinLast=null;
function requireSelection(d){if(!d.selection.bounds)throw Error("Nessuna selezione")}
function $(id){return id==="view"?{appendChild(){}}:null}
function el(){return {}}
${fn}
let result;
try{
  let d;
  await core.executeAsModal(async()=>{
    d=await app.createDocument({name:"PSA analisi test",width:800,height:1000,resolution:72,mode:"RGBColorMode",fill:"white"});
    await d.selection.selectRectangle({left:100,top:100,right:500,bottom:600});
  },{commandName:"Prepara analisi sintetica"});
  result=await analyze(d);
}catch(e){result="ERRORE "+String(e.message||e)}
await core.showAlert("Test analisi · "+result);
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Analisi.psjs"),out);
