const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),s=fs.readFileSync(path.join(root,"uxp/index.js"),"utf8");
const beauty=s.slice(s.indexOf("const beautyLooks="),s.indexOf("function renderBeautyStudio("));
const analysis=s.slice(s.indexOf("function rgbDepth("),s.indexOf("function skinMetrics("));
const adjustment=s.slice(s.indexOf("async function adjustment("),s.indexOf("const curve="));
const hue=s.slice(s.indexOf("function hueValues("),s.indexOf("async function perform("));
const out=`const {app,core,action,constants,imaging}=require("photoshop");
function doc(){return app.activeDocument}
async function modal(label,fn){return core.executeAsModal(async()=>fn(),{commandName:label})}
async function play(cmd){const r=await action.batchPlay(cmd,{});for(const x of r)if(x._obj==="error")throw Error(x.message);return r}
function requireSelection(d){if(!d.selection.bounds)throw Error("Nessuna selezione")}
${adjustment}
${hue}
${analysis}
${beauty}
const results=[];let d;
try{
 await modal("Prepara campione Beauty",async()=>{
  d=await app.createDocument({name:"PSA Beauty test",width:256,height:256,resolution:72,mode:"RGBColorMode",fill:"white"});
  const layer=await d.createPixelLayer({name:"Due colori"});
  const data=new Uint8Array(256*256*3);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const i=(y*256+x)*3,c=x<128?[180,90,70]:[40,110,180];
   data.set(c,i);
  }
  const img=await imaging.createImageDataFromBuffer(data,{width:256,height:256,components:3,colorSpace:"RGB",colorProfile:d.colorProfileName});
  try{await imaging.putPixels({documentID:d.id,layerID:layer.id,imageData:img,replace:true})}finally{img.dispose()}
  await d.selection.selectRectangle({left:16,top:16,right:240,bottom:240});
 });
 beginBeautyArea();
 async function select(box){await modal("Seleziona campione",async()=>d.selection.selectRectangle(box))}
 async function inspect(){
  const p=await imaging.getSelection({documentID:d.id,sourceBounds:{left:0,top:0,right:256,bottom:256}});
  try{
   const a=await p.imageData.getData({chunky:true}),n=p.imageData.components,b=p.sourceBounds;
   function at(x,y){
    const xx=x-b.left,yy=y-b.top;
    if(xx<0||yy<0||xx>=p.imageData.width||yy>=p.imageData.height)return 0;
    return a[(yy*p.imageData.width+xx)*n];
   }
   return [at(80,128),at(180,128),at(0,0)];
  }
  finally{p.imageData.dispose()}
 }
 await select({left:40,top:40,right:60,bottom:60});await addBeautySample();
 await buildBeautySelection(8,35);
 const one=await inspect();if(one[0]<240||one[1]>10||one[2]>10)throw Error("Maschera singola inattesa "+one);
 results.push("Un campione · "+one.join(","));
 await select({left:180,top:40,right:200,bottom:60});await addBeautySample();
 await buildBeautySelection(8,35);
 const two=await inspect();if(two[0]<240||two[1]<240||two[2]>10)throw Error("Maschera multipla inattesa "+two);
 results.push("Due campioni · "+two.join(","));
 await applyBeauty("Rossetto",beautyLooks.Rossetto,65);
 const layer=d.activeLayers[0];
 const mask=await imaging.getLayerMask({documentID:d.id,layerID:layer.id});
 try{const a=await mask.imageData.getData({chunky:true});if(!a.length)throw Error("Maschera vuota");results.push("Regolazione e maschera create · opacità "+layer.opacity+"%")}
 finally{mask.imageData.dispose()}
}catch(e){results.push("ERRORE "+String(e.message||e))}
await core.showAlert("Beauty Studio · "+results.join("\\n"));
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Beauty.psjs"),out);
const head=out.slice(0,out.indexOf("const results=[];let d;"));
const test16=`${head}
const results=[];let d;
try{
 await modal("Prepara copia 16 bit",async()=>{
  const source=Array.from(app.documents).find(x=>x.title==="PSA frequenze test 16");
  if(!source)throw Error("Eseguire prima Verifica-Frequenze.psjs.");
  d=await source.duplicate("PSA Beauty verifica 16",true);
  if(d.bitsPerChannel!==constants.BitsPerChannelType.SIXTEEN)throw Error("Profondità inattesa.");
  await d.selection.selectRectangle({left:10,top:10,right:110,bottom:110});
 });
 beginBeautyArea();
 await modal("Seleziona campione",async()=>d.selection.selectRectangle({left:20,top:20,right:30,bottom:30}));
 await addBeautySample();await buildBeautySelection(10,35);
 await requireSelection(d);
 results.push("Selezione 16 bit creata");
 await applyBeauty("Denti",beautyLooks.Denti,65);
 const m=await imaging.getLayerMask({documentID:d.id,layerID:d.activeLayers[0].id});
 try{const a=await m.imageData.getData();if(!a.length)throw Error("Maschera vuota");results.push("Regolazione e maschera 16 bit create")}finally{m.imageData.dispose()}
}catch(e){results.push("ERRORE "+String(e.message||e))}
await core.showAlert("Beauty 16 bit · "+results.join("\\n"));
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Beauty-16.psjs"),test16);
