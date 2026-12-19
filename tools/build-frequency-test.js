const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,"..");
const s=fs.readFileSync(path.join(root,"uxp/index.js"),"utf8");
const helpers=s.slice(s.indexOf("async function play("),s.indexOf("function button("));
const functions=s.slice(s.indexOf("async function frequencyCopy("),s.indexOf("async function applyFlowBase("));
const out=`const {app,core,action,constants,imaging}=require("photoshop");
${helpers}
async function requireSelection(d){if(!d.selection.bounds)throw Error("Nessuna selezione")}
${functions}
const results=[];
for(const depth of [8,16]){
  try{
    let source;
    await core.executeAsModal(async()=>{
      source=await app.createDocument({name:"PSA frequenze test "+depth,width:128,height:128,resolution:72,depth,mode:"RGBColorMode",fill:"white"});
      const layer=await source.createPixelLayer({name:"Gradiente sintetico"});
      const data=depth===8?new Uint8Array(128*128*3):new Uint16Array(128*128*3);
      const max=depth===8?255:65535;
      for(let y=0;y<128;y++)for(let x=0;x<128;x++){
        const i=(y*128+x)*3;
        data[i]=Math.round(x/127*max);data[i+1]=Math.round(y/127*max);data[i+2]=Math.round((x+y)/254*max);
      }
      const img=await imaging.createImageDataFromBuffer(data,{width:128,height:128,components:3,colorSpace:"RGB",colorProfile:source.colorProfileName,fullRange:true});
      try{await imaging.putPixels({documentID:source.id,layerID:layer.id,imageData:img,replace:true})}finally{img.dispose()}
    },{commandName:"Prepara gradiente"});
    await frequencyCopy(source,3);
    const copy=app.activeDocument;
    const a=await imaging.getPixels({documentID:source.id,componentSize:depth,colorSpace:"RGB"});
    const b=await imaging.getPixels({documentID:copy.id,componentSize:depth,colorSpace:"RGB"});
    try{
      const av=await a.imageData.getData({fullRange:true}),bv=await b.imageData.getData({fullRange:true});
      if(av.length!==bv.length)throw Error("Dimensioni diverse "+av.length+" / "+bv.length);
      let err=0,maxErr=0;for(let i=0;i<av.length;i++){const e=Math.abs(av[i]-bv[i]);err+=e;maxErr=Math.max(maxErr,e)}
      results.push(depth+" bit · errore medio "+(err/av.length).toFixed(2)+" · massimo "+maxErr);
    }finally{a.imageData.dispose();b.imageData.dispose()}
    await core.executeAsModal(async()=>{await copy.selection.selectRectangle({left:25,top:85,right:103,bottom:112})},{commandName:"Selezione ombra"});
    await contactShadow(copy,3);
    results.push(depth+" bit · ombra OK");
  }catch(e){results.push(depth+" bit · ERRORE "+String(e.message||e))}
}
await core.showAlert("Diagnostica frequenze e ombra\\n"+results.join("\\n"));
`;
fs.writeFileSync(path.join(root,"diagnostics/Verifica-Frequenze.psjs"),out);
