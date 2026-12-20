const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const s=fs.readFileSync(path.join(root,"uxp/index.js"),"utf8");
const out=`const {app,core,action,constants,imaging}=require("photoshop");
const fs=require("uxp").storage.localFileSystem;
function doc(){return app.activeDocument}
function $(id){return null}
function drawSkinResult(){}
async function requireSelection(d){if(!d.selection.bounds)throw Error("Nessuna selezione")}
async function adjustment(type,name,values){
 await play([{_obj:"make",_target:[{_ref:"adjustmentLayer"}],using:{_obj:"adjustmentLayer",name,type:{_obj:type,...values}}}]);
}
${s.slice(s.indexOf("async function play("),s.indexOf("function button("))}
${s.slice(s.indexOf("const beautyLooks="),s.indexOf("function renderBeautyStudio("))}
${s.slice(s.indexOf("function hueValues("),s.indexOf("async function perform("))}
${s.slice(s.indexOf("function rgbDepth("),s.indexOf("// Batch plans are built"))}
${s.slice(s.indexOf("const socialExports="),s.indexOf("async function executeBatch("))}
${s.slice(s.indexOf("async function detailCopy("),s.indexOf("function renderDetailStudio("))}
${s.slice(s.indexOf("async function frequencyCopy("),s.indexOf("async function applyFlowBase("))}
${s.slice(s.indexOf("async function productCopy("),s.indexOf("async function runSafe("))}
${s.slice(s.indexOf("const gradeLooks="),s.indexOf("function findLayer("))}

const results=[];let d,originalTool,folder;
async function test(name,fn){try{await fn();results.push("OK · "+name)}catch(e){results.push("ERRORE · "+name+" · "+String(e.message||e))}}
try{
 await modal("Documento sintetico",async()=>{
   originalTool=app.currentTool.id;
   d=await app.createDocument({name:"PSA collaudo sintetico",width:256,height:256,resolution:72,mode:"RGBColorMode",fill:"white"});
   const layer=await d.createPixelLayer({name:"Campioni sintetici"});
   const data=new Uint8Array(256*256*3);
   for(let y=0;y<256;y++)for(let x=0;x<256;x++)data.set(x<128?[180,90,70]:[40,110,180],(y*256+x)*3);
   const img=await imaging.createImageDataFromBuffer(data,{width:256,height:256,components:3,colorSpace:"RGB",colorProfile:d.colorProfileName});
   try{await imaging.putPixels({documentID:d.id,layerID:layer.id,imageData:img,replace:true})}finally{img.dispose()}
   await d.selection.selectRectangle({left:16,top:16,right:240,bottom:240});
 });
 await test("Strumenti selezione",async()=>{
   await activateSelectionTool("marqueeRectTool");await activateSelectionTool("lassoTool");
 });
 await test("Beauty campione e selezione",async()=>{
   beginBeautyArea();
   await modal("Campione",()=>d.selection.selectRectangle({left:40,top:40,right:60,bottom:60}));
   await addBeautySample();await buildBeautySelection(8,35);
   const p=await imaging.getSelection({documentID:d.id,sourceBounds:{left:0,top:0,right:256,bottom:256}});
   try{
     const a=await p.imageData.getData({chunky:true}),n=p.imageData.components,b=p.sourceBounds;
     function at(x,y){const xx=x-b.left,yy=y-b.top;return xx<0||yy<0||xx>=p.imageData.width||yy>=p.imageData.height?0:a[(yy*p.imageData.width+xx)*n]}
     if(at(80,128)<240||at(180,128)>10)throw Error("Maschera inattesa");
   }finally{p.imageData.dispose()}
 });
 await test("Analisi pelle",async()=>{await analyze(d);if(!skinLast||!skinLast.metrics.count)throw Error("Misure assenti")});
 await test("Regolazione Beauty",async()=>{await applyBeauty("Rossetto",beautyLooks.Rossetto,65);if(!d.activeLayers.length)throw Error("Livello assente")});
 async function onCopy(fn){
   try{await fn()}finally{
     const current=app.activeDocument;
     if(current&&current.id!==d.id)await modal("Chiudi copia di prova",()=>current.closeWithoutSaving());
     await modal("Riattiva campione",async()=>{app.activeDocument=d});
   }
 }
 await modal("Deseleziona campione",()=>d.selection.deselect());
 await test("Curve di grading",async()=>{
   await modal("Curve di prova",()=>adjustment("curves","PS test grading",{adjustment:gradeCurveData("Cinema",65,{shadows:0,mids:0,highlights:0})}));
 });
 await test("Separazione frequenze",()=>onCopy(()=>frequencyCopy(d,3)));
 await test("Dettaglio",()=>onCopy(()=>detailCopy({amount:80,radius:1,threshold:3,median:1})));
 await test("Ombra di contatto",()=>onCopy(async()=>{
   const c=await modal("Copia ombra",async()=>{
     const c=await d.duplicate("PSA ombra test",true);
     await c.createPixelLayer({name:"Soggetto di prova"});
     await c.selection.selectRectangle({left:35,top:170,right:220,bottom:220});return c
   });await contactShadow(c,3);
 }));
 await test("Analisi RGB 16 bit",async()=>{
   let c;
   try{
     c=await modal("Campione 16 bit",async()=>{
       const c=await app.createDocument({name:"PSA 16 bit sintetico",width:128,height:128,resolution:72,depth:16,mode:"RGBColorMode",fill:"white"});
       await c.selection.selectRectangle({left:10,top:10,right:100,bottom:100});return c
     });
     if(rgbDepth(c)!==16)throw Error("Profondità inattesa.");
     await analyze(c);
     if(!skinLast||!skinLast.metrics.count)throw Error("Misure assenti.");
   }finally{
     if(c)await modal("Chiudi 16 bit",()=>c.closeWithoutSaving());
     await modal("Riattiva campione",async()=>{app.activeDocument=d});
   }
 });
 await test("Catalogo con selezione automatica",async()=>{
   let source;
   try{
     source=await modal("Prodotto sintetico",async()=>{
       const c=await app.createDocument({name:"PSA prodotto sintetico",width:400,height:400,resolution:72,mode:"RGBColorMode",fill:"white"});
       await c.selection.selectRectangle({left:110,top:80,right:290,bottom:320});
       await play([{_obj:"fill",using:{_enum:"fillContents",_value:"black"}}]);
       await c.selection.deselect();return c
     });
     await productCopy("Bianco");
     if(app.activeDocument.id===source.id)throw Error("Copia catalogo assente.");
   }finally{
     if(source){
       const current=app.activeDocument;
       if(current.id!==source.id&&current.id!==d.id)await modal("Chiudi catalogo test",()=>current.closeWithoutSaving());
       await modal("Chiudi prodotto test",()=>source.closeWithoutSaving());
       await modal("Riattiva campione",async()=>{app.activeDocument=d});
     }
   }
 });
 await test("Esportazione JPEG PNG TIFF",async()=>{
   await modal("Deseleziona",()=>d.selection.deselect());
   folder=await (await fs.getTemporaryFolder()).createFolder("PSA-collaudo-"+Date.now());
   for(const format of ["JPEG","PNG","TIFF"]){
     const settings=exportSettings({format,profile:"sRGB IEC61966-2.1",size:128,quality:10,suffix:"_test"});
     await exportOne(d,settings,folder,outputName("Test.psd",settings,new Set()));
   }
   if((await folder.getEntries()).length!==3)throw Error("File mancanti");
 });
}catch(e){results.push("ERRORE preparazione · "+String(e.message||e))}
finally{
 if(d)try{await modal("Chiudi solo documento di prova",()=>d.closeWithoutSaving())}catch(e){results.push("Chiusura · "+e.message)}
 if(originalTool)try{await modal("Ripristina strumento",()=>play([{_obj:"select",_target:[{_ref:originalTool}]}]))}catch(e){results.push("Ripristino strumento · "+e.message)}
}
await core.showAlert("Collaudo Photo Studio Assistant · "+results.join("\\n")+"\\nFile esportati nella cartella temporanea.");
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Integrazione.psjs"),out);
