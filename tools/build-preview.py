"""Build a self-contained, interactive visual preview. Photoshop actions are unavailable."""
from pathlib import Path
import base64,json
r=Path(__file__).resolve().parents[1]
u=r/"uxp"
html=(u/"index.html").read_text()
css=(u/"style.css").read_text()
js=(u/"index.js").read_text()
icons={p.stem:"data:image/png;base64,"+base64.b64encode(p.read_bytes()).decode() for p in (u/"ui-icons").glob("*.png")}
js=js.replace('i.src="ui-icons/"+name+".png"','i.src=previewIcons[name]')
shim='''const previewIcons=ICONS;
window.require=function(name){
 if(name==="photoshop")return {app:{documents:[{title:"Ritratto_01.psd",width:4436,height:5390}],activeDocument:{title:"Ritratto_01.psd",width:4436,height:5390}},core:{},action:{},constants:{},imaging:{}};
 const folder={
  async getEntries(){return localStorage.getItem("psa-preview-presets")?[{name:"studio-presets.json",read:async()=>localStorage.getItem("psa-preview-presets")}]:[]},
  async createFile(){return {write:async text=>localStorage.setItem("psa-preview-presets",text)}}
 };
 return {storage:{localFileSystem:{getDataFolder:async()=>folder}},entrypoints:{setup(){}}};
};'''.replace("ICONS",json.dumps(icons))
a=js.index("async function runSafe(")
b=js.index("async function adjustment(",a)
js=js[:a]+'async function runSafe(){status("Anteprima grafica · esecuzione disponibile in Photoshop.");$("panelScroll").scrollTop=0}\n'+js[b:]
html=html.replace('<div id="panelScroll"', '<div class="preview-notice">Anteprima interattiva · nessuna modifica alle foto</div><div id="panelScroll"')
css += ".preview-notice{display:none}"
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>').replace('<script src="index.js"></script>','<script>'+shim+'\n'+js.replace('</script','<\\/script')+'</script>')
out=r/"preview"/"PhotoStudio-anteprima.html";out.parent.mkdir(exist_ok=True);out.write_text(html)
print(out)
