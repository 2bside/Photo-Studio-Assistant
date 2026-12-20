"""Genera un’anteprima HTML locale della GUI con Photoshop simulato."""
from pathlib import Path
import base64
import json

root = Path(__file__).resolve().parents[1]
plugin = root / "uxp"
icons = {p.stem: "data:image/png;base64," + base64.b64encode(p.read_bytes()).decode()
         for p in (plugin / "ui-icons").glob("*.png")}
source = (plugin / "index.js").read_text()
source = source.replace('i.src="ui-icons/"+name+".png"', 'i.src=previewIcons[name]||""')
mock = """
const previewDoc={id:1,title:"Ritratto.NEF",width:4436,height:5390,mode:"RGB",bitsPerChannel:8,selection:{bounds:null},activeLayers:[]};
const previewPs={app:{documents:[previewDoc],activeDocument:previewDoc},
 constants:{DocumentMode:{RGB:"RGB"},BitsPerChannelType:{EIGHT:8,SIXTEEN:16}},
 core:{executeAsModal:async fn=>fn()},action:{batchPlay:async cmds=>cmds.map(()=>({}))},imaging:{}};
window.require=name=>name==="photoshop"?previewPs:{storage:{localFileSystem:{
 getDataFolder:async()=>({getEntries:async()=>[]})}},entrypoints:{setup(){}}};
"""
html = (plugin / "index.html").read_text()
html = html.replace("<body>", '<body><div style="background:#503d20;color:#fff;padding:3px 8px;font:11px system-ui">Anteprima · Photoshop simulato</div>')
html = html.replace('<link rel="stylesheet" href="style.css">', "<style>" + (plugin / "style.css").read_text() + "</style>")
html = html.replace('<script src="index.js"></script>', "<script>const previewIcons=" + json.dumps(icons) + ";" + mock + "\n" + source + "</script>")
out = root / "preview" / "PhotoStudio-GUI-test.html"
out.write_text(html)
print(out)
