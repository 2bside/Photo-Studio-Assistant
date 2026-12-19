const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),s=fs.readFileSync(path.join(root,"uxp/index.js"),"utf8");
const studio=s.slice(s.indexOf("const gradeLooks="),s.indexOf("function renderColorStudio("));
const analysis=s.slice(s.indexOf("function rgbDepth("),s.indexOf("function renderExport("));
const checks=s.slice(s.indexOf("async function createSkinCheck("),s.indexOf("function renderSkinStudio("));
const hue=s.slice(s.indexOf("function hueValues("),s.indexOf("async function perform("));
const helpers=s.slice(s.indexOf("async function adjustment("),s.indexOf("const curve="));
const out=`const {app,core,action,constants,imaging}=require("photoshop");
const $=()=>null;
function doc(){return app.activeDocument}
async function modal(label,fn){return core.executeAsModal(async()=>fn(),{commandName:label})}
async function play(cmd){const r=await action.batchPlay(cmd,{});for(const x of r)if(x._obj==="error")throw Error(x.message);return r}
function requireSelection(d){if(!d.selection.bounds)throw Error("Nessuna selezione")}
${helpers}
${studio}
${hue}
${checks}
${analysis}
const results=[];
try{
  let d;
  await modal("Documento sintetico",async()=>{
    d=await app.createDocument({name:"PSA Color Skin test",width:240,height:240,resolution:72,mode:"RGBColorMode",fill:"white"});
    const layer=await d.createPixelLayer({name:"Campione RGB"});
    const data=new Uint8Array(240*240*3);
    for(let i=0;i<data.length;i+=3){data[i]=140;data[i+1]=100;data[i+2]=80}
    const image=await imaging.createImageDataFromBuffer(data,{width:240,height:240,components:3,colorSpace:"RGB",colorProfile:d.colorProfileName});
    try{await imaging.putPixels({documentID:d.id,layerID:layer.id,imageData:image,replace:true})}finally{image.dispose()}
    await d.selection.selectRectangle({left:20,top:20,right:180,bottom:180});
  });
  results.push(await analyze(d));
  if(!skinLast||skinLast.metrics.count<1)throw Error("Campione vuoto");
  const rgb=skinLast.metrics.rgb.map(Math.round);
  if(rgb.some((v,i)=>Math.abs(v-[140,100,80][i])>2))throw Error("RGB inatteso "+rgb.join(","));
  results.push("RGB "+rgb.join(", ")+" · estremi "+skinLast.metrics.clipped.toFixed(1)+"%");
  await modal("Deseleziona",async()=>{await d.selection.deselect()});
  results.push(await applyGrade({look:"Cinema",strength:65,shadows:-5,mids:2,highlights:4}));
  results.push(await toggleTracked(lastGrade));
  results.push(await toggleTracked(lastGrade));
  for(const kind of ["mono","contrast","sat"]){
    results.push(await createSkinCheck(kind));
    if(!trackedLayer(lastCheck))throw Error("Livello controllo mancante: "+kind);
  }
  results.push(await toggleTracked(lastCheck));
}catch(e){results.push("ERRORE "+String(e.message||e))}
await core.showAlert("Color Studio / Analisi pelle · test\\n"+results.join("\\n"));
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Color-Skin.psjs"),out);
// The 16-bit test reuses the synthetic document created by Verifica-Frequenze.
// This avoids host failures when creating or converting a fresh 16-bit document.
let out16=out;
const start16=out16.indexOf('    d=await app.createDocument(');
const end16=out16.indexOf('    await d.selection.selectRectangle',start16);
out16=out16.slice(0,start16)+`    const source=Array.from(app.documents).find(x=>x.title==="PSA frequenze test 16");
    if(!source)throw Error("Aprire prima Verifica-Frequenze.psjs per creare il campione sintetico 16 bit.");
    d=await source.duplicate("PSA Color Skin verifica 16",true);
    if(d.bitsPerChannel!==constants.BitsPerChannelType.SIXTEEN)throw Error("Copia non a 16 bit.");
`+out16.slice(end16);
const rgbStart=out16.indexOf('  const rgb=skinLast.metrics.rgb.map(Math.round);');
const rgbEnd=out16.indexOf('  await modal("Deseleziona"',rgbStart);
out16=out16.slice(0,rgbStart)+`  const rgb=skinLast.metrics.rgb.map(Math.round);
  results.push("RGB campione 16 bit "+rgb.join(", "));
`+out16.slice(rgbEnd);
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Color-Skin-16.psjs"),out16);
