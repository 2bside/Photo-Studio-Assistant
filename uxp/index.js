const {app, core, action, constants, imaging} = require("photoshop");
const fs = require("uxp").storage.localFileSystem;
const $ = id => document.getElementById(id);
const catalog = [
  ["Studio","Gruppo di lavoro","Crea un gruppo vuoto per organizzare il ritocco.","group","Seleziona il gruppo e trascina al suo interno i livelli da organizzare."],
  ["Studio","Livelli di ritocco","Prepara un livello vuoto per il ritocco manuale.","layer","Usa il correttivo con Campiona tutti i livelli attivo."],
  ["Studio","Fusione e stili FX","Regola fusione, opacità ed effetti del livello.","guide","Nel pannello Livelli scegli il metodo di fusione; usa fx per gli stili."],
  ["Studio","Area di lavoro","Salva la disposizione dei pannelli fotografici.","guide","Apri Finestra > Area di lavoro > Nuova area di lavoro e assegna un nome."],
  ["Colore","Esposizione e contrasto","Crea una regolazione modificabile della luminosità.","brightness","Regola i cursori nel pannello Proprietà di Photoshop."],
  ["Colore","Bilanciamento bianco","Correggi una dominante usando un riferimento neutro.","raw","Converti il livello in oggetto avanzato, apri Filtro > Filtro Camera Raw e usa il contagocce su un riferimento neutro."],
  ["Colore","Color grading","Crea curve RGB modificabili per il grading.","curves","In Proprietà modifica i canali RGB. Usa la maschera per limitare il grading."],
  ["Colore","Variazione colore","Prepara una regolazione di tonalità e saturazione.","hue","In Proprietà scegli un intervallo cromatico o modifica la saturazione."],
  ["Colore","Vignettatura","Prepara una curva scura da applicare ai bordi.","vignette","Nella maschera del livello dipingi in nero al centro con un pennello morbido."],
  ["Pelle e beauty","Beauty Studio","Seleziona colori locali e crea regolazioni beauty modificabili.","beauty","Delimita la zona, aggiungi piccoli campioni di colore e controlla la selezione."],
  ["Pelle e beauty","Analisi pelle","Misura luminosità e clipping della selezione di pelle.","analysis","Con il lazo seleziona una zona di pelle rappresentativa, evitando occhi e capelli. Avvia l’analisi."],
  ["Pelle e beauty","Dodge & Burn","Crea due curve per schiarire e scurire selettivamente.","dodge","Le maschere sono nere. Dipingi in bianco a basso flusso sulle zone da schiarire o scurire."],
  ["Pelle e beauty","Separazione frequenze","Crea una copia con livelli separati per tono e texture.","frequency","Deseleziona tutto. Scegli il raggio e crea la copia. Ritocca il tono sul livello basso e la texture sul livello alto. Verifica la ricostruzione prima di ritoccare."],
  ["Pelle e beauty","Capelli","Prepara una regolazione colore sulla selezione dei capelli.","masked","Seleziona i capelli con Seleziona e maschera. Crea la regolazione e modifica Tonalità/Saturazione."],
  ["Pelle e beauty","Rossetto","Applica colore modificabile alle labbra selezionate.","masked","Seleziona le labbra con il lazo. Regola Tonalità/Saturazione e riduci l’opacità per una finitura naturale."],
  ["Pelle e beauty","Smalto","Prepara il colore sulle unghie selezionate.","masked","Seleziona le unghie, crea la regolazione e rifinisci i bordi sulla maschera."],
  ["Pelle e beauty","Occhi e trucco","Regola colore sulle aree scelte.","masked","Seleziona iride o zona del trucco. Modifica tonalità e saturazione con moderazione."],
  ["Pelle e beauty","Denti","Prepara una correzione della dominante sui denti.","teeth","Seleziona solo i denti e controlla la maschera della regolazione."],
  ["Forma e pulizia","Alterazione marionetta","Riposiziona parti della figura con perni.","shape","Duplica il livello, converti in oggetto avanzato e scegli Modifica > Alterazione marionetta. Posiziona i perni e trascinali con cautela."],
  ["Forma e pulizia","Allungamento gambe","Prepara una trasformazione controllata della figura.","shape","Duplica il livello. Seleziona l’area delle gambe, proteggi lo sfondo con una maschera e usa Trasformazione libera o Alterazione marionetta. Controlla proporzioni e bordi."],
  ["Forma e pulizia","Fluidifica","Correggi localmente la forma su una copia.","shape","Converti una copia in oggetto avanzato. Apri Filtro > Fluidifica, usa una pressione bassa e confronta con l’originale."],
  ["Forma e pulizia","Rimuovi","Prepara un livello di pulizia.","layer","Seleziona Rimuovi e attiva Campiona tutti i livelli se disponibile. Verifica la modalità AI nelle opzioni."],
  ["Forma e pulizia","Correttivo e clone","Prepara un livello vuoto per la pulizia.","layer","Scegli Pennello correttivo o Timbro clone e campiona i livelli sottostanti. Per Toppa usa una copia raster."],
  ["Forma e pulizia","Prospettiva","Guida la correzione delle linee.","guide","Su una copia usa Modifica > Alterazione prospettica. Per clonare su piani usa Filtro > Fuoco prospettico."],
  ["Prodotto","Soggetto e sfondo","Seleziona automaticamente il soggetto per la maschera.","subject","Verifica il contorno, poi usa il pulsante Crea maschera sulla copia. Aggiungi un livello di riempimento sotto il soggetto."],
  ["Prodotto","Ombra prodotto","Crea un’ombra di contatto regolabile.","shadow","Seleziona un’area ellittica o rettangolare nella zona di contatto sotto il prodotto. Seleziona il livello del prodotto e crea l’ombra. La selezione sarà rimossa."],
  ["Effetti","Pioggia e polvere","Inserisce un overlay locale di particelle o pioggia.","effect","Scegli un pennello con particelle autorizzato o inserisci un overlay. Regola opacità e maschera."],
  ["Effetti","Luce e flare","Inserisce un overlay luminoso locale.","effect","Usa un pennello morbido o un overlay di luce. Prova Scolora e regola opacità."],
  ["Effetti","Fumo e bokeh","Prepara il compositing di una texture.","layer","Inserisci una texture autorizzata su un livello separato e regola fusione e maschera."],
  ["Dettaglio","Foto sfocate","Valuta la nitidezza su una copia protetta.","guide","Duplica il livello e convertilo in oggetto avanzato. Prova Nitidezza avanzata al 100%. Il fuori fuoco grave può non essere recuperabile."],
  ["Dettaglio","Nitidezza e rumore","Rifinisci il dettaglio su una copia.","guide","Converti una copia in oggetto avanzato. Applica Riduzione disturbo e Nitidezza avanzata, controllando al 100%."],
  ["Adobe","Camera Raw","Apri lo sviluppo fotografico di Adobe.","raw","Converti il livello in oggetto avanzato e scegli Filtro > Filtro Camera Raw."],
  ["Adobe","Neural Filters","Accedi ai filtri neurali disponibili.","guide","Apri Filtro > Filtri neurali. Scarica il filtro se richiesto e scegli un nuovo livello come output."],
  ["Adobe","Harmonize","Integra luce e colore in un composito.","guide","Se la tua versione lo supporta, seleziona il livello da integrare e cerca Harmonize nelle opzioni Adobe. Verifica il risultato."],
  ["Adobe","Generative Fill","Genera contenuto su una selezione.","guide","Seleziona l’area, scegli Riempimento generativo e verifica crediti e impostazioni prima di generare."],
  ["Adobe","Upscale","Valuta l’ingrandimento della foto.","guide","Verifica se Generative Upscale è disponibile nella tua versione. Controlla crediti e dettagli della copia generata."]
];
let page="Flussi", chosen=null, busy=false;
const pages=["Flussi","Strumenti","Colore","Export"];
const flows={
  "Ritratto naturale":["Analisi pelle","Dodge & Burn","Denti","Color grading"],
  "Beauty / moda":["Capelli","Rossetto","Smalto","Occhi e trucco","Color grading"],
  "Glamour / nude art":["Analisi pelle","Dodge & Burn","Allungamento gambe","Color grading"],
  "Wedding / eventi":["Esposizione e contrasto","Bilanciamento bianco","Color grading"],
  "Prodotto / e-commerce":["Soggetto e sfondo","Ombra prodotto","Export"],
  "Food / still life":["Esposizione e contrasto","Color grading","Nitidezza e rumore"],
  "Fashion editoriale":["Alterazione marionetta","Capelli","Luce e flare","Color grading"]
};
function status(message,error=false){
  const box=$("status");box.textContent=message;box.className=error?"error":"";
  box.style.display=message?"block":"none";
  $("panelScroll").style.bottom=message?"72px":"0px";
}
function refresh(){
  const name=$("doc"),meta=$("docMeta");
  if(!app.documents.length){name.textContent="Nessun documento aperto";meta.textContent="";return}
  const d=app.activeDocument,title=String(d.title);
  name.textContent="●  "+(title.length>22?title.slice(0,19)+"…":title);
  name.title=title;
  meta.textContent=Math.round(d.width)+" × "+Math.round(d.height)+" px";
}
function doc(){if(!app.documents.length)throw Error("Apri una fotografia in Photoshop.");return app.activeDocument}
async function play(commands){
  const results=await action.batchPlay(commands,{});
  for(const r of results)if(r._obj==="error")throw Error(r.message||"Comando Photoshop non riuscito.");
  return results;
}
async function modal(label,fn){
  return core.executeAsModal(async()=>fn(),{commandName:label});
}
function button(label,fn,cls="tool"){
  const b=document.createElement("button");b.className=cls;b.textContent=label;b.onclick=fn;return b
}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
function icon(name,cls="ui-icon"){
  const i=el("img",cls);
  const size=cls==="chevron"?12:16;
  i.src="ui-icons/"+name+".png";i.alt="";i.width=size;i.height=size;return i;
}
function interactiveRow(fn,cls){
  const n=el("div",cls);
  n.setAttribute("role","button");n.setAttribute("tabindex","0");
  n.onclick=fn;
  n.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn()}};
  return n;
}
function iconButton(label,ico,fn,cls){
  const b=interactiveRow(fn,cls);b.appendChild(icon(ico));b.appendChild(el("span","",label));return b;
}
const navIcons={Flussi:"studio",Strumenti:"tools",Colore:"color",Export:"export"};
const flowIcons={"Ritratto naturale":"portrait","Beauty / moda":"beauty","Glamour / nude art":"spark","Wedding / eventi":"event","Prodotto / e-commerce":"product","Food / still life":"food","Fashion editoriale":"fashion"};
const groupIcons={"Studio":"studio","Colore":"color","Pelle e beauty":"beauty","Forma e pulizia":"tools","Prodotto":"product","Effetti":"spark","Dettaglio":"search","Adobe":"layers"};
let selectedFlow=null;
function nav(){
  $("nav").innerHTML="";
  pages.forEach((p,index)=>{
    const tab=iconButton(p,navIcons[p],()=>{
      page=p;chosen=null;selectedFlow=null;render();
    },(page===p?"tab active":"tab")+" tab-"+index);
    tab.setAttribute("aria-current",page===p?"page":"false");
    $("nav").appendChild(tab);
  });
}
function openTool(t){page="Strumenti";chosen=t;selectedFlow=null;render()}
function rowTool(t){
  const b=interactiveRow(()=>openTool(t),"tool-row");
  const label=el("div","tool-label");
  label.appendChild(el("span","row-label",t[1]));
  if(["guide","raw"].includes(t[3]))label.appendChild(el("span","row-kind","Guida Photoshop"));
  b.appendChild(label);
  b.appendChild(icon("chevron","chevron"));return b;
}
function section(v,title,caption){
  if(caption)v.appendChild(el("div","eyebrow",caption));
  v.appendChild(el("h1","",title));
}
function render(){
  $("panelScroll").scrollTop=0;
  nav();refresh();const v=$("view");v.innerHTML="";
  if(page==="Export"){renderExport(v);return}
  if(chosen){renderTool(v,chosen);return}
  if(page==="Flussi"){
    if(selectedFlow){renderFlow(v,selectedFlow);return}
    section(v,"Flussi di lavoro","STUDIO");
    v.appendChild(el("p","intro","Scegli un percorso per la tua sessione."));
    const grid=el("div","flow-grid");v.appendChild(grid);
    Object.keys(flows).forEach(name=>{
      const b=interactiveRow(()=>{selectedFlow=name;render()},"flow-row");
      b.appendChild(icon(flowIcons[name],"flow-icon"));
      const label=el("div","flow-label");
      label.appendChild(el("span","tile-title",name));
      label.appendChild(el("span","tile-meta",flows[name].length+" passaggi"));
      b.appendChild(label);b.appendChild(icon("chevron","chevron"));
      grid.appendChild(b);
    });return;
  }
  if(page==="Colore"){
    renderColorStudio(v);
    v.appendChild(el("div","group-head","Altri strumenti colore"));
    catalog.filter(t=>t[0]==="Colore"&&t[1]!=="Color grading").forEach(t=>v.appendChild(rowTool(t)));
    return;
  }
  section(v,"Libreria strumenti","STRUMENTI");
  const search=el("input","search");search.placeholder="Cerca uno strumento…";v.appendChild(search);
  const list=el("div","tool-list");v.appendChild(list);
  function fill(){
    list.innerHTML="";const q=search.value.toLowerCase();
    [...new Set(catalog.map(t=>t[0]))].forEach(group=>{
      const items=catalog.filter(t=>t[0]===group&&(t[1]+" "+t[2]).toLowerCase().includes(q));
      if(!items.length)return;
      const head=el("div","group-head");head.appendChild(icon(groupIcons[group]||"tools"));
      head.appendChild(el("span","",group));list.appendChild(head);
      items.forEach(t=>list.appendChild(rowTool(t)));
    });
    if(!list.children.length)list.appendChild(el("p","muted","Nessun risultato."));
  }
  search.oninput=fill;fill();
}
function renderFlow(v,name){
  v.appendChild(button("← Tutti i flussi",()=>{selectedFlow=null;render()},"back"));
  v.appendChild(icon(flowIcons[name],"tile-icon"));
  section(v,name,"FLUSSO");
  const actions=el("div","action-panel");
  actions.appendChild(el("h2","","Prepara il lavoro"));
  if(name!=="Prodotto / e-commerce"){
    actions.appendChild(el("p","muted","Crea regolazioni colore modificabili e, dove previsto, maschere Dodge & Burn."));
    actions.appendChild(button("Applica base automatica",()=>runSafe(()=>applyFlowBase(name)),"primary"));
  }else{
    actions.appendChild(button("Crea copia catalogo bianca",()=>runSafe(()=>productCopy("Bianco")),"primary"));
  }
  actions.appendChild(button("Prepara gruppi e livelli vuoti",()=>runSafe(()=>prepareFlow(name)),"secondary"));
  v.appendChild(actions);
  v.appendChild(el("div","group-head","Passaggi del flusso"));
  flows[name].forEach(t=>{
    const item=catalog.find(x=>x[1]===t);
    if(item)v.appendChild(rowTool(item));
    else if(t==="Export")v.appendChild(button("Export →",()=>{page="Export";selectedFlow=null;render()},"secondary"));
  });
}
const guided=["guide","raw"];
const gradeLooks={
  "Neutro":[[0,0,0],[0,0,0],[0,0,0]],
  "Caldo":[[5,1,-5],[8,2,-7],[4,1,-4]],
  "Freddo":[[-5,0,7],[-7,1,8],[-3,0,5]],
  "Editoriale":[[-5,2,7],[5,-2,3],[7,2,-5]],
  "Cinema":[[-9,3,9],[3,0,-2],[9,3,-7]]
};
function gradeCurveData(look,strength,zones){
  const offsets=gradeLooks[look]||gradeLooks.Neutro;
  const amount=Math.max(0,Math.min(100,Number(strength)||0))/100;
  const tones=[zones.shadows||0,zones.mids||0,zones.highlights||0];
  return ["red","green","blue"].map((ch,c)=>({
    _obj:"curvesAdjustment",channel:{_ref:"channel",_enum:"channel",_value:ch},
    curve:[{_obj:"paint",horizontal:0,vertical:0},
      ...[64,128,192].map((x,z)=>{
        const tint=tones[z]*[1,0,-1][c];
        const delta=Math.max(-28,Math.min(28,Math.round((offsets[z][c]+tint)*amount)));
        return {_obj:"paint",horizontal:x,vertical:x+delta};
      }),
      {_obj:"paint",horizontal:255,vertical:255}]
  }));
}
let lastGrade=null,lastCheck=null,skinLast=null;
function findLayer(d,id){
  return Array.from(d.layers).find(l=>l.id===id)||null;
}
function trackedLayer(record){
  if(!record||!app.documents.length||app.activeDocument.id!==record.docId)return null;
  try{return findLayer(app.activeDocument,record.layerId)}catch(e){return null}
}
function recordLayer(d){
  const layer=d.activeLayers[0];
  if(!layer)throw Error("Photoshop non ha selezionato il livello creato.");
  return {docId:d.id,layerId:layer.id};
}
async function applyGrade(settings){
  const d=doc();
  if(d.selection.bounds)throw Error("Deseleziona l’area per applicare il grading a tutta la foto.");
  if(d.mode!==constants.DocumentMode.RGB)throw Error("Il grading richiede un documento RGB.");
  return modal("Color Studio",async()=>{
    await adjustment("curves","PS · Grading · "+settings.look,{
      adjustment:gradeCurveData(settings.look,settings.strength,settings)
    });
    lastGrade=recordLayer(d);
    return "Grading creato su un livello Curve. Confronta il livello con la foto sottostante.";
  });
}
async function toggleTracked(record){
  const layer=trackedLayer(record);
  if(!layer)throw Error("Il livello di confronto non è disponibile nel documento attivo.");
  return modal("Confronto livello",async()=>{
    layer.visible=!layer.visible;
    return layer.visible?"Effetto visibile.":"Effetto nascosto.";
  });
}
// Local presets are stored in the plugin data folder.
let presetItems=[],presetReady=false,presetError="",pendingPreset=null;
function presetName(value){
  const n=String(value||"").trim();
  if(!n||n.length>48||/[\\/\x00-\x1f]/.test(n))throw Error("Inserisci un nome da 1 a 48 caratteri senza barre.");
  return n;
}
function presetNumber(value,min,max,fallback){
  const n=Number(value);return Number.isFinite(n)?Math.max(min,Math.min(max,Math.round(n))):fallback;
}
function normalizePreset(kind,data){
  if(!data||typeof data!=="object")throw Error("Impostazioni non valide.");
  if(kind==="Colore"){
    if(!Object.prototype.hasOwnProperty.call(gradeLooks,data.look))throw Error("Look non valido.");
    return {look:data.look,strength:presetNumber(data.strength,0,100,65),shadows:presetNumber(data.shadows,-15,15,0),mids:presetNumber(data.mids,-15,15,0),highlights:presetNumber(data.highlights,-15,15,0)};
  }
  if(kind==="Beauty"){
    if(!Object.prototype.hasOwnProperty.call(beautyLooks,data.target))throw Error("Area Beauty non valida.");
    const colorize=!!data.colorize;
    return {target:data.target,colorize,hue:presetNumber(data.hue,colorize?0:-180,colorize?360:180,0),sat:presetNumber(data.sat,colorize?0:-100,100,0),light:presetNumber(data.light,-100,100,0),opacity:presetNumber(data.opacity,0,100,65),tolerance:presetNumber(data.tolerance,1,100,16),softness:presetNumber(data.softness,0,100,35)};
  }
  if(kind==="Export"){
    if(!["JPEG","PNG","TIFF"].includes(data.format)||!["Mantieni originale","sRGB IEC61966-2.1","Adobe RGB (1998)"].includes(data.profile))throw Error("Formato o profilo non valido.");
    const suffix=String(data.suffix||"");
    if(/[\\/:*?"<>|\x00-\x1f]/.test(suffix)||suffix.length>80)throw Error("Suffisso non valido.");
    return {format:data.format,profile:data.profile,size:presetNumber(data.size,0,30000,0),quality:presetNumber(data.quality,0,12,10),suffix};
  }
  throw Error("Tipo di preset non valido.");
}
function decodePresets(text){
  const obj=JSON.parse(text);
  if(obj.version!==1||!Array.isArray(obj.items)||obj.items.length>50)throw Error("Archivio preset non valido.");
  const seen=new Set();
  return obj.items.map(p=>{
    const name=presetName(p.name),data=normalizePreset(p.kind,p.data),key=p.kind+":"+name.toLowerCase();
    if(seen.has(key))throw Error("Nomi duplicati nell’archivio.");
    seen.add(key);return {name,kind:p.kind,data};
  });
}
async function loadPresets(){
  try{
    const folder=await fs.getDataFolder(),files=await folder.getEntries(),file=files.find(f=>f.name==="studio-presets.json");
    presetItems=file?decodePresets(await file.read()):[];
    presetReady=true;
  }catch(e){presetError=String(e.message||e);presetReady=false}
}
let presetWriting=false;
async function writePresets(next){
  if(!presetReady)throw Error("Archivio non disponibile. "+presetError);
  if(presetWriting)throw Error("Salvataggio già in corso.");
  if(next.length>50)throw Error("Puoi salvare fino a 50 preset.");
  const serialized=JSON.stringify({version:1,items:next});
  decodePresets(serialized);
  presetWriting=true;
  try{
    const folder=await fs.getDataFolder(),file=await folder.createFile("studio-presets.json",{overwrite:true});
    await file.write(serialized);presetItems=next;
  }finally{presetWriting=false}
}
async function savePreset(kind,name,data){
  name=presetName(name);data=normalizePreset(kind,data);
  if(presetItems.some(p=>p.kind===kind&&p.name.toLowerCase()===name.toLowerCase()))throw Error("Nome già presente per questo tipo di preset.");
  await writePresets([...presetItems,{kind,name,data}]);return "Preset salvato · "+name;
}
function takePreset(kind){
  if(!pendingPreset||pendingPreset.kind!==kind)return null;
  const data=pendingPreset.data;pendingPreset=null;return data;
}
function presetControls(parent,kind,read,apply){
  const card=el("div","card");parent.appendChild(card);
  card.appendChild(el("h2","","Preset personali"));
  card.appendChild(el("p","muted","Salva e richiama le impostazioni sul dispositivo."));
  if(!presetReady){card.appendChild(el("p","muted",presetError?"Archivio non disponibile · "+presetError:"Caricamento archivio…"));return}
  const name=el("input");name.placeholder="Nome del preset";card.appendChild(name);
  const list=el("div");let items=[],confirmName=null;
  async function act(fn){try{status(await fn())}catch(e){status(String(e.message||e),true)}}
  card.appendChild(button("Salva impostazioni",()=>act(async()=>{
    const msg=await savePreset(kind,name.value,read());name.value="";fill();return msg;
  }),"secondary"));
  card.appendChild(list);
  function fill(){
    list.innerHTML="";confirmName=null;items=presetItems.filter(p=>p.kind===kind);
    if(!items.length)return;
    const select=el("select");items.forEach((p,i)=>{const o=el("option","",p.name);o.value=String(i);select.appendChild(o)});select.value="0";list.appendChild(select);
    list.appendChild(button("Carica preset",()=>{const p=items[Number(select.value)];if(p){apply({...p.data});status("Preset caricato · "+p.name)}},"secondary"));
    const del=button("Elimina preset",()=>act(async()=>{
      const p=items[Number(select.value)];if(!p)throw Error("Preset non selezionato.");
      if(confirmName!==p.name){confirmName=p.name;del.textContent="Conferma eliminazione";return "Conferma per eliminare "+p.name+"."}
      await writePresets(presetItems.filter(x=>x!==p));fill();return "Preset eliminato · "+p.name;
    }),"quiet");select.onchange=()=>{confirmName=null;del.textContent="Elimina preset"};list.appendChild(del);
  }
  fill();
}
function reopenPreset(kind,data){pendingPreset={kind,data};render()}
function renderColorStudio(v,back){
  if(back)v.appendChild(button("← Strumenti",back,"back"));
  section(v,"Color Studio","COLORE");
  v.appendChild(el("p","intro","Grading su curve RGB per ombre, mezzitoni e luci."));
  const settings=takePreset("Colore")||{look:"Editoriale",strength:65,shadows:0,mids:0,highlights:0};
  const card=el("div","card");v.appendChild(card);
  card.appendChild(el("h2","","Look"));
  const look=el("select");Object.keys(gradeLooks).forEach(n=>{
    const o=el("option","",n);o.value=n;look.appendChild(o);
  });look.value=settings.look;look.onchange=()=>{settings.look=look.value};card.appendChild(look);
  function range(parent,label,key,min,max,start){
    const l=el("label","range-label",label+" · "+start);
    const input=el("input");input.type="range";input.min=String(min);input.max=String(max);input.value=String(start);
    input.oninput=()=>{settings[key]=Number(input.value);l.textContent=label+" · "+input.value};
    parent.appendChild(l);parent.appendChild(input);
  }
  range(card,"Intensità","strength",0,100,settings.strength);
  card.appendChild(el("p","muted","Bilanciamento da freddo (−) a caldo (+)."));
  range(card,"Ombre","shadows",-15,15,settings.shadows);
  range(card,"Mezzitoni","mids",-15,15,settings.mids);
  range(card,"Luci","highlights",-15,15,settings.highlights);
  v.appendChild(el("div","guide","Deseleziona tutto per il grading globale. Il livello Curve resta modificabile in Photoshop."));
  v.appendChild(button("Applica grading",()=>runSafe(()=>applyGrade(settings)),"primary"));
  const compare=button("Mostra / nascondi ultimo grading",()=>runSafe(()=>toggleTracked(lastGrade)),"secondary");
  v.appendChild(compare);
  presetControls(v,"Colore",()=>settings,data=>reopenPreset("Colore",data));
}
async function createSkinCheck(kind){
  const d=doc();
  if(d.selection.bounds)throw Error("Deseleziona tutto prima di creare il controllo globale.");
  return modal("Controllo pelle",async()=>{
    const previous=trackedLayer(lastCheck);
    const wasVisible=previous?previous.visible:false;
    if(previous&&wasVisible)previous.visible=false;
    try{
    if(kind==="mono")await adjustment("hueSaturation","PS · Controllo pelle · B/N",hueValues({sat:-100}));
    else if(kind==="sat")await adjustment("hueSaturation","PS · Controllo pelle · Saturazione",hueValues({sat:60}));
    else if(kind==="contrast")await adjustment("curves","PS · Controllo pelle · Contrasto",{
      adjustment:[{_obj:"curvesAdjustment",channel:{_ref:"channel",_enum:"channel",_value:"composite"},
        curve:[{_obj:"paint",horizontal:0,vertical:0},{_obj:"paint",horizontal:64,vertical:46},
          {_obj:"paint",horizontal:192,vertical:210},{_obj:"paint",horizontal:255,vertical:255}]}]
    });
    else throw Error("Controllo non valido.");
    lastCheck=recordLayer(d);
    return "Livello di controllo creato. Nascondilo prima dell’esportazione.";
    }catch(e){if(previous&&wasVisible)previous.visible=true;throw e}
  });
}
function renderSkinStudio(v,back){
  if(back)v.appendChild(button("← Strumenti",back,"back"));
  section(v,"Analisi pelle","PELLE");
  v.appendChild(el("p","intro","Seleziona con il lazo una zona rappresentativa di pelle, evitando capelli, occhi e labbra."));
  v.appendChild(button("Analizza selezione",()=>runSafe(()=>analyze(doc())),"primary"));
  const result=el("div");result.id="skinResults";v.appendChild(result);
  if(skinLast&&app.documents.length&&skinLast.docId===app.activeDocument.id)drawSkinResult(result,skinLast.metrics);
  const c=el("div","card");c.appendChild(el("h2","","Controlli visivi"));
  c.appendChild(el("p","muted","Deseleziona tutto. Crea un livello temporaneo per esaminare tono o colore. Nascondilo prima di esportare."));
  [["Bianco e nero","mono"],["Contrasto","contrast"],["Saturazione","sat"]].forEach(([name,kind])=>
    c.appendChild(button(name,()=>runSafe(()=>createSkinCheck(kind)),"secondary")));
  c.appendChild(button("Mostra / nascondi ultimo controllo",()=>runSafe(()=>toggleTracked(lastCheck)),"quiet"));
  v.appendChild(c);
}
function drawSkinResult(target,m){
  target.innerHTML="";
  const c=el("div","card");c.appendChild(el("h2","","Ultimo campione"));
  c.appendChild(el("p","muted","Distribuzione della luminosità · scuro → chiaro"));
  const chart=el("div","histogram");
  const peak=Math.max(1,...m.hist);
  m.hist.forEach(n=>{
    const slot=el("div","hist-slot"),bar=el("div","hist-bar");
    bar.style.height=Math.max(1,Math.round(52*n/peak))+"px";slot.appendChild(bar);chart.appendChild(slot);
  });c.appendChild(chart);
  const lines=[
    "RGB medio · "+m.rgb.map(Math.round).join(", "),
    "Scarto canali R−G / B−G · "+[m.rgb[0]-m.rgb[1],m.rgb[2]-m.rgb[1]].map(x=>Math.round(x)).join(" / "),
    "Luminosità P10 / P50 / P90 · "+m.percentiles.join(" / ")+" (0–255)",
    "Pixel agli estremi · "+m.clipped.toFixed(1)+"%",
    "Differenza locale media · "+m.localContrast.toFixed(1)+" / 255"
  ];
  lines.forEach(x=>c.appendChild(el("p","metric-line",x)));
  c.appendChild(el("p","muted","Misure indicative sul campione al momento dell’analisi. Ripeti dopo modifiche alla foto. La differenza locale dipende da bordi, luce e risoluzione e non misura direttamente i pori."));
  target.appendChild(c);
}
const beautyLooks={
  "Capelli":{colorize:false,hue:0,sat:8,light:0,opacity:70,tolerance:20},
  "Rossetto":{colorize:true,hue:350,sat:38,light:0,opacity:65,tolerance:16},
  "Smalto":{colorize:true,hue:350,sat:42,light:0,opacity:75,tolerance:15},
  "Iride":{colorize:true,hue:190,sat:25,light:4,opacity:50,tolerance:12},
  "Trucco":{colorize:true,hue:325,sat:30,light:-3,opacity:50,tolerance:16},
  "Denti":{colorize:false,hue:0,sat:-25,light:5,opacity:65,tolerance:12}
};
let beautySession=null;
function selectionBox(d){
  const b=d.selection.bounds;if(!b)throw Error("Crea prima una selezione in Photoshop.");
  const box={left:Math.max(0,Math.floor(b.left)),top:Math.max(0,Math.floor(b.top)),
    right:Math.min(d.width,Math.ceil(b.right)),bottom:Math.min(d.height,Math.ceil(b.bottom))};
  if(box.right<=box.left||box.bottom<=box.top)throw Error("Selezione fuori dalla foto.");
  return box;
}
function boxArea(b){return (b.right-b.left)*(b.bottom-b.top)}
function insideBox(a,b){return a.left>=b.left&&a.top>=b.top&&a.right<=b.right&&a.bottom<=b.bottom}
function colorDistanceMask(bytes,n,w,h,samples,tolerance,softness){
  if(![3,4].includes(n)||bytes.length!==w*h*n||!samples.length)throw Error("Campione RGB non valido.");
  const mask=new Uint8Array(w*h);
  const limit=Math.max(1,Math.min(100,tolerance))*Math.sqrt(3)*255/100;
  const inner=limit*(1-Math.max(0,Math.min(100,softness))/100);
  for(let i=0;i<mask.length;i++){
    const p=i*n;
    if(n===4&&bytes[p+3]===0)continue;
    let best=Infinity;
    for(const s of samples){
      const dr=bytes[p]-s[0],dg=bytes[p+1]-s[1],db=bytes[p+2]-s[2];
      best=Math.min(best,dr*dr+dg*dg+db*db);
    }
    const distance=Math.sqrt(best);
    mask[i]=distance<=inner?255:distance>=limit?0:Math.round(255*(limit-distance)/Math.max(.001,limit-inner));
    if(n===4)mask[i]=Math.round(mask[i]*bytes[p+3]/255);
  }
  return mask;
}
async function sampleBeautyColor(d,box){
  return modal("Campione Beauty",()=>sampleBeautyColorInModal(d,box));
}
async function sampleBeautyColorInModal(d,box){
  const depth=rgbDepth(d),w=box.right-box.left,h=box.bottom-box.top;
  const scale=Math.min(1,96/w,96/h);
  let p,m;
  try{
    p=await imaging.getPixels({documentID:d.id,sourceBounds:box,colorSpace:"RGB",componentSize:depth,
      targetSize:{width:Math.max(1,Math.round(w*scale)),height:Math.max(1,Math.round(h*scale))}});
    const pw=p.imageData.width,ph=p.imageData.height,n=p.imageData.components;
    m=await imaging.getSelection({documentID:d.id,sourceBounds:box,targetSize:{width:pw,height:ph}});
    const a=sampleBytes(await p.imageData.getData({chunky:true,fullRange:true}),depth);
    const mask=await m.imageData.getData({chunky:true}),sn=m.imageData.components;
    if(![3,4].includes(n)||sn<1)throw Error("Formato campione non supportato.");
    let count=0,r=0,g=0,b=0;
    for(let i=0;i<Math.min(pw*ph,mask.length/sn);i++){
      if(mask[i*sn]<128||(n===4&&a[i*n+3]===0))continue;
      r+=a[i*n];g+=a[i*n+1];b+=a[i*n+2];count++;
    }
    if(!count)throw Error("Campione vuoto.");
    return [r/count,g/count,b/count].map(Math.round);
  }finally{if(p)p.imageData.dispose();if(m)m.imageData.dispose()}
}
function beginBeautyArea(){
  const d=doc();rgbDepth(d);const box=selectionBox(d);
  if(boxArea(box)>4000000)throw Error("Area troppo grande. Seleziona un rettangolo fino a 4 milioni di pixel.");
  beautySession={docId:d.id,box,samples:[],ready:false};
  return "Area memorizzata. Seleziona una piccola zona del colore da includere.";
}
function beautyState(){
  const d=doc();
  if(!beautySession||beautySession.docId!==d.id)throw Error("Memorizza prima l’area sul documento attivo.");
  return beautySession;
}
async function addBeautySample(){
  const d=doc(),s=beautyState(),box=selectionBox(d);
  if(!insideBox(box,s.box))throw Error("Il campione deve essere dentro l’area memorizzata.");
  if(boxArea(box)>262144)throw Error("Seleziona un campione più piccolo, fino a 262144 pixel.");
  if(s.samples.length>=8)throw Error("Sono disponibili fino a 8 campioni.");
  const rgb=await sampleBeautyColor(d,box);
  if(app.activeDocument.id!==d.id)throw Error("Il documento attivo è cambiato.");
  s.samples.push(rgb);s.ready=false;
  return "Campione aggiunto · RGB "+rgb.join(", ");
}
async function buildBeautySelection(tolerance,softness){
  return modal("Selezione Beauty",()=>buildBeautySelectionInModal(tolerance,softness));
}
async function buildBeautySelectionInModal(tolerance,softness){
  const d=doc(),s=beautyState(),depth=rgbDepth(d),box=s.box;
  if(!s.samples.length)throw Error("Aggiungi almeno un campione di colore.");
  s.ready=false;
  const w=box.right-box.left,h=box.bottom-box.top,mask=new Uint8Array(w*h),tile=256;
  let nonzero=0;
  for(let y=0;y<h;y+=tile)for(let x=0;x<w;x+=tile){
    const tw=Math.min(tile,w-x),th=Math.min(tile,h-y);
    const bounds={left:box.left+x,top:box.top+y,right:box.left+x+tw,bottom:box.top+y+th};
    let p;
    try{
      p=await imaging.getPixels({documentID:d.id,sourceBounds:bounds,colorSpace:"RGB",componentSize:depth});
      if(p.imageData.width!==tw||p.imageData.height!==th)throw Error("Area con pixel mancanti. Restringi il rettangolo.");
      const data=sampleBytes(await p.imageData.getData({chunky:true,fullRange:true}),depth);
      const part=colorDistanceMask(data,p.imageData.components,tw,th,s.samples,tolerance,softness);
      for(let row=0;row<th;row++){
        const segment=part.subarray(row*tw,(row+1)*tw);
        mask.set(segment,(y+row)*w+x);
        for(const v of segment)if(v>0)nonzero++;
      }
    }finally{if(p)p.imageData.dispose()}
  }
  if(!nonzero)throw Error("Nessun pixel corrispondente. Aumenta la tolleranza o aggiungi un campione.");
  if(app.activeDocument.id!==d.id)throw Error("Il documento attivo è cambiato.");
  {
    const img=await imaging.createImageDataFromBuffer(mask,{width:w,height:h,components:1,colorSpace:"Grayscale",colorProfile:"Gray Gamma 2.2"});
    try{await imaging.putSelection({documentID:d.id,imageData:img,replace:true,targetBounds:{left:box.left,top:box.top}})}
    finally{img.dispose()}
    s.ready=true;
    return "Selezione creata. Controlla i bordi in Photoshop prima di applicare.";
  }
}
async function applyBeauty(target,settings,opacity){
  const d=doc();await requireSelection(d);
  return modal("Ritocco · "+target,async()=>{
    await adjustment("hueSaturation","PS · Beauty · "+target,hueValues(settings));
    const layer=d.activeLayers[0];
    if(layer)layer.opacity=Math.max(0,Math.min(100,opacity));
    return "Regolazione Beauty creata sulla selezione. Rifinisci la maschera in Photoshop.";
  });
}
async function activateSelectionTool(toolId){
  if(!["marqueeRectTool","lassoTool"].includes(toolId))throw Error("Strumento non valido.");
  doc();
  await modal("Attiva strumento di selezione",()=>play([{_obj:"select",_target:[{_ref:toolId}],_options:{dialogOptions:"silent"}}]));
  return "Strumento attivo. Disegna la selezione sulla foto.";
}
function renderBeautyStudio(v,tool,back){
  beautySession=null;
  v.appendChild(button("← Strumenti",back,"back"));
  section(v,"Beauty Studio","PELLE E BEAUTY");
  const defaultTarget=tool[1]==="Occhi e trucco"?"Iride":beautyLooks[tool[1]]?tool[1]:"Capelli";
  const saved=takePreset("Beauty");
  let target=saved?saved.target:defaultTarget,settings=saved?{...saved}:{...beautyLooks[target]},softness=saved?saved.softness:35;
  const body=el("div");v.appendChild(body);
  function redraw(){
    body.innerHTML="";
    body.appendChild(el("p","intro","Delimita la zona e aggiungi campioni dei colori da ritoccare."));
    const card=el("div","card");body.appendChild(card);
    card.appendChild(el("label","","Area da ritoccare"));
    const select=el("select");
    Object.keys(beautyLooks).forEach(n=>{const o=el("option","",n);o.value=n;select.appendChild(o)});
    select.value=target;select.onchange=()=>{
      target=select.value;settings={...beautyLooks[target]};beautySession=null;redraw();
    };card.appendChild(select);
    const session=beautySession&&app.documents.length&&beautySession.docId===app.activeDocument.id?beautySession:null;
    const steps=el("div","guide");
    steps.appendChild(el("div","eyebrow","SELEZIONE ASSISTITA"));
    function guideStep(ico,title,description,toolId){
      const row=el("div","selection-step");
      row.appendChild(icon(ico));
      const content=el("div","selection-step-content");
      content.appendChild(el("strong","",title));
      content.appendChild(el("p","muted",description));
      if(toolId){
        const label=toolId==="marqueeRectTool"?"Selezione rettangolare":"Lazo";
        const activate=button("",()=>runSafe(()=>activateSelectionTool(toolId)),"quiet selection-tool-button");
        activate.appendChild(icon(ico));activate.appendChild(el("span","","Attiva · "+label));
        content.appendChild(activate);
      }
      row.appendChild(content);steps.appendChild(row);
    }
    guideStep("marquee","1 · Seleziona l’area","Trascina un rettangolo attorno alla zona, poi premi Memorizza area.", "marqueeRectTool");
    guideStep("lasso","2 · Campiona il colore","Usa rettangolo o lazo su una piccola zona del colore. Premi Aggiungi campione e ripeti se serve.", "lassoTool");
    guideStep("mask","3 · Controlla i bordi","Premi Calcola selezione. In Photoshop usa Seleziona e maschera per rifinire i bordi.");
    body.appendChild(steps);
    const actions=el("div","card");body.appendChild(actions);
    const stateLabel=el("p","muted",session?"Area memorizzata · "+session.samples.length+" / 8 campioni"+(session.ready?" · selezione pronta":""):"Area non memorizzata");
    actions.appendChild(stateLabel);
    function invalidate(){
      if(beautySession&&beautySession.ready){
        beautySession.ready=false;
        stateLabel.textContent="Impostazioni cambiate · ricalcola o conferma la selezione.";
      }
    }
    function step(label,fn,cls){actions.appendChild(button(label,()=>runSafe(async()=>{const msg=await fn();redraw();return msg}),cls))}
    step("1 · Memorizza area",beginBeautyArea,"secondary");
    step("2 · Aggiungi campione",addBeautySample,"secondary");
    function range(parent,label,key,min,max,start,change){
      const l=el("label","range-label",label+" · "+start),i=el("input");
      i.type="range";i.min=String(min);i.max=String(max);i.value=String(start);
      i.oninput=()=>{const value=Number(i.value);l.textContent=label+" · "+value;change(value)};
      parent.appendChild(l);parent.appendChild(i);
    }
    range(actions,"Tolleranza colore","tolerance",1,100,settings.tolerance,n=>{settings.tolerance=n;invalidate()});
    range(actions,"Bordo morbido","softness",0,100,softness,n=>{softness=n;invalidate()});
    step("3 · Calcola selezione",()=>buildBeautySelection(settings.tolerance,softness),"primary");
    step("Usa selezione manuale",()=>{const d=doc();selectionBox(d);beautySession={docId:d.id,box:selectionBox(d),samples:[],ready:true};return "Selezione manuale pronta."},"quiet");
    const adjust=el("div","card");body.appendChild(adjust);
    adjust.appendChild(el("h2","","Regolazione"));
    function setting(label,key,min,max){range(adjust,label,key,min,max,settings[key],n=>{settings[key]=n})}
    const label=el("label","","Colore uniforme "),check=el("input");
    check.type="checkbox";check.checked=settings.colorize;check.style.width="auto";
    check.onchange=()=>{
      settings.colorize=check.checked;
      settings.hue=settings.colorize?((settings.hue%360)+360)%360:((settings.hue+180)%360+360)%360-180;
      if(settings.colorize)settings.sat=Math.max(0,settings.sat);
      redraw()
    };label.appendChild(check);adjust.appendChild(label);
    setting("Tonalità","hue",settings.colorize?0:-180,settings.colorize?360:180);
    setting("Saturazione","sat",settings.colorize?0:-100,100);
    setting("Luminosità","light",-100,100);
    range(adjust,"Opacità","opacity",0,100,settings.opacity,n=>{settings.opacity=n});
    adjust.appendChild(button("Applica su selezione",()=>runSafe(()=>{
      if(!beautySession||beautySession.docId!==doc().id||!beautySession.ready)
        throw Error("Calcola o conferma prima la selezione.");
      return applyBeauty(target,settings,settings.opacity);
    }),"primary"));
    adjust.appendChild(el("p","muted","La selezione per colore richiede controllo manuale. Usa Seleziona e maschera per capelli e bordi complessi."));
    presetControls(body,"Beauty",()=>({...settings,target,softness}),data=>reopenPreset("Beauty",data));
  }
  redraw();
}
// Shape operations create a separate document and an editable composite layer.
function shapeBox(bounds,width,height,percent,feather){
  if(!bounds)throw Error("Seleziona prima la zona delle gambe con il lazo.");
  const b={left:Math.max(0,Math.floor(bounds.left)),top:Math.max(0,Math.floor(bounds.top)),
    right:Math.min(width,Math.ceil(bounds.right)),bottom:Math.min(height,Math.ceil(bounds.bottom))};
  const w=b.right-b.left,h=b.bottom-b.top;
  if(w<16||h<32)throw Error("La selezione deve essere più ampia.");
  const amount=Number(percent),soft=Number(feather);
  if(!Number.isFinite(amount)||amount<1||amount>15||!Number.isFinite(soft)||soft<0||soft>100)
    throw Error("Valori di trasformazione non validi.");
  return {bounds:b,scale:100+amount,feather:Math.min(soft,Math.floor(Math.min(w,h)/4))};
}
async function shapeCopy(kind,percent,feather,trace){
  const source=doc();
  if(source.mode!==constants.DocumentMode.RGB)throw Error("Usa un documento RGB.");
  const plan=kind==="Allungamento gambe"?shapeBox(source.selection.bounds,source.width,source.height,percent,feather):null;
  if(!["Allungamento gambe","Alterazione marionetta","Fluidifica"].includes(kind))throw Error("Strumento forma non valido.");
  return modal("Copia forma · "+kind,async()=>{
    let copy;
    try{
      copy=await source.duplicate("PS Forma · "+source.title,false);
      if(!copy||copy.id===source.id||app.activeDocument.id!==copy.id)throw Error("Copia non attiva.");
      if(copy.selection.bounds)await copy.selection.deselect();
      const top=copy.layers[0];
      if(!top)throw Error("Documento senza livelli.");
      await play([{_obj:"select",_target:[{_ref:"layer",_id:top.id}],makeVisible:false}]);
      if(plan){
        await copy.selection.selectRectangle(plan.bounds);
        if(plan.feather)await copy.selection.feather(plan.feather);
        if(!copy.selection.bounds)throw Error("La sfumatura ha annullato la selezione.");
      }else await copy.selection.selectAll();
      const selected=copy.selection.bounds;
      if(trace&&selected)trace.push("Selezione "+JSON.stringify({left:selected.left,top:selected.top,right:selected.right,bottom:selected.bottom}));
      await top.copy(true);
      await copy.selection.deselect();
      await copy.paste();
      const layer=copy.activeLayers[0];
      if(!layer||layer.id===top.id)throw Error("Incolla non riuscito.");
      layer.name="PS · "+kind;
      if(trace){const b=layer.bounds;trace.push("Incolla "+JSON.stringify({left:b.left,top:b.top,right:b.right,bottom:b.bottom}))}
      if(plan){
        const b=layer.bounds;
        const dx=selected.left-b.left,dy=selected.top-b.top;
        if(dx||dy)await layer.translate(dx,dy);
        await layer.scale(100,plan.scale,constants.AnchorPosition.TOPLEFT);
      }else{
        await play([{_obj:"newPlacedLayer"}]);
        if(copy.activeLayers[0])copy.activeLayers[0].name="PS · "+kind;
      }
      return plan?"Copia creata. Controlla bordi, sfondo e proporzioni nel livello trasformato.":"Copia pronta. Usa "+kind+" sul livello avanzato selezionato.";
    }catch(e){
      throw Error(String(e.message||e)+(copy&&copy.id!==source.id?" · La copia parziale resta aperta per il controllo.":""));
    }
  });
}
function renderShapeStudio(v,t,back){
  v.appendChild(button("← Strumenti",back,"back"));
  section(v,t[1],"FORMA E PULIZIA");
  v.appendChild(el("p","intro",t[2]));
  const legs=t[1]==="Allungamento gambe";
  const guide=el("div","guide");
  guide.appendChild(el("div","eyebrow","PASSAGGI"));
  const ol=el("ol");
  (legs?[
    "Con Selezione rettangolare delimita la zona da allungare. Includi margine attorno alle gambe.",
    "Imposta la percentuale e la sfumatura, poi crea la copia.",
    "Controlla bordi e sfondo. Ritocca la trasparenza del livello con una maschera se necessario."
  ]:[
    "Crea una copia di lavoro con il livello composito avanzato.",
    t[1]==="Fluidifica"?"Apri Filtro > Fluidifica sul livello selezionato.":"Apri Modifica > Alterazione marionetta sul livello selezionato.",
    "Applica piccoli interventi e confronta con il livello sottostante."
  ]).forEach(x=>ol.appendChild(el("li","",x)));
  guide.appendChild(ol);v.appendChild(guide);
  const c=el("div","card");v.appendChild(c);
  let percent=5,feather=20;
  if(legs){
    function range(label,min,max,value,change){
      const l=el("label","range-label",label+" · "+value),i=el("input");
      i.type="range";i.min=String(min);i.max=String(max);i.value=String(value);
      i.oninput=()=>{change(Number(i.value));l.textContent=label+" · "+i.value};
      c.appendChild(l);c.appendChild(i);
    }
    range("Allungamento %",1,15,percent,n=>percent=n);
    range("Sfumatura px",0,100,feather,n=>feather=n);
  }
  c.appendChild(el("p","muted","La copia conserva i livelli originali. Il comando usa gli appunti di sistema per il livello composito."));
  c.appendChild(button(legs?"Crea copia e allunga":"Prepara copia avanzata",()=>runSafe(()=>shapeCopy(t[1],percent,feather)),"primary"));
  if(!legs)c.appendChild(el("p","muted",t[4]));
}
async function placeEffect(effect,opacity,blend,scale){
  const d=doc();
  if(!["pioggia","polvere","luce"].includes(effect)||!["Normale","Scolora"].includes(blend))throw Error("Effetto non valido.");
  if(!Number.isFinite(opacity)||opacity<0||opacity>100||!Number.isFinite(scale)||scale<50||scale>150)throw Error("Valori effetto non validi.");
  const entry=await fs.getEntryWithUrl("plugin:/assets/"+effect+".png"),token=fs.createSessionToken(entry);
  return placeEffectEntry(d,entry,token,effect,opacity,blend,scale);
}
async function placeEffectEntry(d,entry,token,effect,opacity,blend,scale){
  return modal("Effetto · "+effect,async()=>{
    await play([{_obj:"placeEvent",null:{_path:token,_kind:"local"},freeTransformCenterState:{_enum:"quadCenterState",_value:"QCSAverage"}}]);
    const layer=d.activeLayers[0];if(!layer)throw Error("Livello effetto non trovato.");
    layer.name="PS · "+effect;layer.opacity=opacity;
    if(blend==="Scolora")layer.blendMode=constants.BlendMode.SCREEN;
    if(scale!==100)await layer.scale(scale,scale,constants.AnchorPosition.MIDDLECENTER);
    return "Effetto inserito su livello separato. Rifinisci con una maschera.";
  });
}
function renderEffectStudio(v,t,back){
  v.appendChild(button("← Strumenti",back,"back"));
  section(v,"Effect Studio","EFFETTI");
  v.appendChild(el("p","intro","Inserisci una texture locale su un livello modificabile."));
  const c=el("div","card");v.appendChild(c);
  function select(label,values){c.appendChild(el("label","",label));const n=el("select");
    values.forEach(x=>{const o=el("option","",x);o.value=x;n.appendChild(o)});n.value=values[0];c.appendChild(n);return n}
  const effect=select("Effetto",["pioggia","polvere","luce"]),blend=select("Fusione",["Scolora","Normale"]);
  effect.value=t[1]==="Luce e flare"?"luce":"pioggia";
  function range(label,min,max,start){const l=el("label","range-label",label+" · "+start),i=el("input");
    i.type="range";i.min=String(min);i.max=String(max);i.value=String(start);
    i.oninput=()=>l.textContent=label+" · "+i.value;c.appendChild(l);c.appendChild(i);return i}
  const opacity=range("Opacità %",0,100,65),scale=range("Scala %",50,150,100);
  v.appendChild(el("div","guide","L’effetto viene centrato sul documento. Sposta il livello o aggiungi una maschera per limitarlo a una zona."));
  v.appendChild(button("Inserisci effetto",()=>runSafe(()=>placeEffect(effect.value,Number(opacity.value),blend.value,Number(scale.value))),"primary"));
}
const adobeTools={
  "Camera Raw":{words:["camera raw","camera raw filter","filtro camera raw"],menu:"Filtro > Filtro Camera Raw",raster:"smart",cloud:false,steps:"Regola esposizione, bilanciamento del bianco e grading. Conferma nel filtro."},
  "Neural Filters":{words:["neural filters","filtri neurali"],menu:"Filtro > Filtri neurali",raster:"pixel",cloud:true,steps:"Scegli il filtro disponibile e controlla l’output su nuovo livello. Alcuni filtri richiedono Internet."},
  "Generative Fill":{words:["generative fill","riempimento generativo"],menu:"Riempimento generativo nella barra contestuale",raster:"selection",cloud:true,steps:"Seleziona l’area, apri Riempimento generativo e verifica prompt e crediti prima di generare."},
  "Harmonize":{words:["harmonize","armonizza","armonizzazione"],menu:"Harmonize / Armonizza, se disponibile",raster:"layer",cloud:true,steps:"Seleziona il livello da integrare sopra lo sfondo. Verifica disponibilità e crediti."},
  "Upscale":{words:["generative upscale","upscale generativo","ridimensionamento generativo"],menu:"Generative Upscale, se disponibile nella versione",raster:"layer",cloud:true,steps:"Scegli il fattore di ingrandimento e controlla crediti e dettagli della nuova immagine."}
};
let adobePrepared=null,adobeCommands={};
function matchesAdobeTitle(kind,title){
  const cfg=adobeTools[kind];if(!cfg||typeof title!=="string")return false;
  const normalized=title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/&/g,"").replace(/[.…]+$/g,"").trim();
  return cfg.words.includes(normalized);
}
function commandNumber(value){
  const n=Number(value);if(!Number.isSafeInteger(n)||n<=0)throw Error("Inserisci un ID comando positivo.");return n;
}
async function inspectAdobeCommand(kind,value){
  const id=commandNumber(value),title=await core.getMenuCommandTitle({commandID:id});
  if(!matchesAdobeTitle(kind,title))throw Error("Il titolo del comando non corrisponde a "+kind+" · "+String(title||"sconosciuto"));
  const available=await core.getMenuCommandState({commandID:id});
  return {id,title,available:!!available};
}
async function prepareAdobeCopy(kind){
  const cfg=adobeTools[kind];if(!cfg)throw Error("Strumento Adobe non valido.");
  const source=doc(),selection=source.selection.bounds;
  if(cfg.raster==="selection"&&!selection)throw Error("Seleziona prima l’area da generare.");
  return modal("Prepara "+kind,async()=>{
    let copy,mask;
    try{
      if(cfg.raster==="selection"){
        const b=selection;
        mask=await imaging.getSelection({documentID:source.id,sourceBounds:{left:Math.floor(b.left),top:Math.floor(b.top),right:Math.ceil(b.right),bottom:Math.ceil(b.bottom)}});
      }
      copy=await source.duplicate("PS Adobe · "+kind+" · "+source.title,false);
      if(!copy||copy.id===source.id||app.activeDocument.id!==copy.id)throw Error("Copia non attiva.");
      if(cfg.raster==="smart"||cfg.raster==="pixel"){
        if(copy.selection.bounds)await copy.selection.deselect();
        const top=copy.layers[0];if(!top)throw Error("Documento senza livelli.");
        await play([{_obj:"select",_target:[{_ref:"layer",_id:top.id}],makeVisible:false}]);
        await top.copy(true);
        await copy.paste();
        const layer=copy.activeLayers[0];if(!layer||layer.id===top.id)throw Error("Livello composito non creato.");
        layer.name="PS · "+kind;
        if(cfg.raster==="smart")await play([{_obj:"newPlacedLayer"}]);
      }else if(mask){
        await imaging.putSelection({documentID:copy.id,imageData:mask.imageData,replace:true,
          targetBounds:{left:mask.sourceBounds.left,top:mask.sourceBounds.top}});
      }
      adobePrepared={kind,docId:copy.id};
      return "Copia preparata per "+kind+". Segui il comando indicato in Photoshop.";
    }finally{if(mask)mask.imageData.dispose()}
  });
}
async function invokeAdobe(kind,id){
  if(!adobePrepared||adobePrepared.kind!==kind||doc().id!==adobePrepared.docId)
    throw Error("Prepara prima la copia e mantienila attiva.");
  const result=await inspectAdobeCommand(kind,id);
  if(!result.available)throw Error("Comando non disponibile nel contesto attuale.");
  const invoked=await core.executeAsModal(async()=>core.performMenuCommand({commandID:result.id}),{commandName:"Apri "+result.title,interactive:true});
  if(!invoked)throw Error("Photoshop non ha eseguito il comando. Usa il menu indicato.");
  return "Comando richiamato · "+result.title;
}
function renderAdobeStudio(v,kind,back){
  const cfg=adobeTools[kind];
  v.appendChild(button("← Strumenti",back,"back"));section(v,kind,"ADOBE");
  const guide=el("div","guide");guide.appendChild(el("div","eyebrow","PASSAGGI"));
  const list=el("ol");
  ["Prepara una copia del documento.", "In Photoshop usa "+cfg.menu+".",cfg.steps].forEach(t=>list.appendChild(el("li","",t)));
  guide.appendChild(list);v.appendChild(guide);
  if(cfg.cloud)v.appendChild(el("p","muted","Alcune funzioni possono usare il cloud, richiedere accesso o consumare crediti. Controlla le opzioni Adobe prima di applicare."));
  v.appendChild(button("Prepara copia",()=>runSafe(()=>prepareAdobeCopy(kind)),"primary"));
  const card=el("div","card");v.appendChild(card);
  card.appendChild(el("h2","","Comando di menu facoltativo"));
  card.appendChild(el("p","muted","Per richiamare un comando registrato nella tua versione, inserisci l’ID ottenuto da Plugin > Sviluppo > Registra notifiche azione. Verifica il titolo prima dell’apertura."));
  const input=el("input");input.type="number";input.placeholder="ID comando";input.value=adobeCommands[kind]||"";card.appendChild(input);
  const label=el("p","muted","Comando non verificato.");card.appendChild(label);
  card.appendChild(button("Verifica ID",()=>runSafe(async()=>{
    const r=await inspectAdobeCommand(kind,input.value);adobeCommands[kind]=r.id;
    label.textContent=r.title+(r.available?" · disponibile":" · non disponibile ora");return "Titolo verificato.";
  }),"secondary"));
  card.appendChild(button(cfg.cloud?"Apri comando Adobe · possibile cloud":"Apri comando Photoshop",()=>runSafe(()=>{
    if(Number(input.value)!==adobeCommands[kind])throw Error("Verifica prima l’ID.");
    return invokeAdobe(kind,input.value);
  }),"secondary"));
}
async function detailCopy(options){
  const d=doc(),amount=Number(options.amount),radius=Number(options.radius),threshold=Number(options.threshold),median=Number(options.median);
  if(d.mode!==constants.DocumentMode.RGB||![constants.BitsPerChannelType.EIGHT,constants.BitsPerChannelType.SIXTEEN].includes(d.bitsPerChannel))
    throw Error("Usa un documento RGB a 8 o 16 bit.");
  if(!Number.isInteger(amount)||amount<1||amount>200||!Number.isFinite(radius)||radius<0.1||radius>10||
    !Number.isInteger(threshold)||threshold<0||threshold>50||!Number.isInteger(median)||median<0||median>3)
    throw Error("Valori dettaglio non validi.");
  return modal("Dettaglio su copia",async()=>{
    const copy=await d.duplicate("PS Dettaglio · "+d.title,true);
    if(!copy||copy.id===d.id)throw Error("Copia non valida.");
    const base=copy.layers[0],layer=await base.duplicate();
    layer.name="PS · Dettaglio";
    if(median)await layer.applyMedianNoise(median);
    await layer.applyUnSharpMask(amount,radius,threshold);
    return "Dettaglio applicato su una copia. Controlla al 100% e regola l’opacità del livello.";
  });
}
function renderDetailStudio(v,t,back){
  v.appendChild(button("← Strumenti",back,"back"));section(v,"Detail Studio","DETTAGLIO");
  v.appendChild(el("p","intro","Prepara una copia composita e applica nitidezza su un livello separato."));
  v.appendChild(el("div","guide","Valuta la foto al 100%. La nitidezza può migliorare il contrasto dei bordi. Un fuori fuoco forte può essere irrecuperabile."));
  const c=el("div","card");v.appendChild(c);
  const options={amount:80,radius:1,threshold:3,median:0};
  function range(label,key,min,max,step){
    const l=el("label","range-label",label+" · "+options[key]),i=el("input");i.type="range";
    i.min=String(min);i.max=String(max);i.step=String(step);i.value=String(options[key]);
    i.oninput=()=>{options[key]=Number(i.value);l.textContent=label+" · "+i.value};c.appendChild(l);c.appendChild(i);
  }
  range("Fattore %","amount",1,200,1);range("Raggio px","radius",0.1,10,0.1);
  range("Soglia","threshold",0,50,1);range("Filtro mediana px","median",0,3,1);
  c.appendChild(el("p","muted","Mediana 0 disattiva il filtro. Valori maggiori possono ridurre il dettaglio fine."));
  v.appendChild(button("Crea copia e applica",()=>runSafe(()=>detailCopy(options)),"primary"));
  v.appendChild(el("p","muted","Per la riduzione rumore avanzata usa Filtro > Disturbo > Riduzione disturbo su un livello avanzato."));
}
function renderTool(v,t){
  if(adobeTools[t[1]]&&(t[0]==="Adobe"||t[1]==="Camera Raw")){
    renderAdobeStudio(v,t[1],()=>{chosen=null;render()});return
  }
  if(t[0]==="Dettaglio"){renderDetailStudio(v,t,()=>{chosen=null;render()});return}
  if(t[3]==="effect"){renderEffectStudio(v,t,()=>{chosen=null;render()});return}
  if(t[3]==="shape"){renderShapeStudio(v,t,()=>{chosen=null;render()});return}
  if(["beauty","masked","teeth"].includes(t[3])){
    renderBeautyStudio(v,t,()=>{chosen=null;render()});return
  }
  if(t[3]==="curves"){renderColorStudio(v,()=>{chosen=null;render()});return}
  if(t[3]==="analysis"){renderSkinStudio(v,()=>{chosen=null;render()});return}
  v.appendChild(button("← Tutti gli strumenti",()=>{chosen=null;render()},"back"));
  v.appendChild(el("div","eyebrow",t[0].toUpperCase()));
  v.appendChild(el("h1","",t[1]));
  v.appendChild(el("p","intro",t[2]));
  const g=el("div","guide");
  g.appendChild(el("div","eyebrow",guided.includes(t[3])?"ISTRUZIONI":"PREPARAZIONE"));
  g.appendChild(el("p","muted",t[4]));
  const steps=el("ol");steps.style.display="none";
  ["Apri una foto e verifica il livello attivo.","Controlla il risultato e usa la cronologia per annullare se necessario."].forEach(s=>steps.appendChild(el("li","",s)));
  g.appendChild(button("Dettagli",()=>{steps.style.display=steps.style.display==="none"?"block":"none"},"quiet"));
  g.appendChild(steps);v.appendChild(g);
  if(guided.includes(t[3])){v.appendChild(el("p","muted","Segui i passaggi nel menu di Photoshop. Questo strumento non viene eseguito dal pannello."));return}
  const settings={};
  if(["brightness","curves","hue","masked","teeth"].includes(t[3])){
    const c=el("div","card");c.appendChild(el("h2","","Regolazioni"));
    function slider(label,min,max,start,key){
      const l=el("label","",label+" · "+start);c.appendChild(l);
      const input=el("input");input.type="range";input.min=String(min);input.max=String(max);input.value=String(start);
      settings[key]=start;input.oninput=()=>{settings[key]=Number(input.value);l.textContent=label+" · "+input.value};c.appendChild(input);
    }
    if(t[3]==="brightness"){slider("Luminosità",-100,100,0,"brightness");slider("Contrasto",-100,100,0,"contrast")}
    else if(t[3]==="curves"){
      const sel=el("select");["Neutro","Caldo","Freddo","Editoriale"].forEach(x=>sel.appendChild(el("option","",x)));
      sel.onchange=()=>settings.grade=sel.value;settings.grade="Neutro";c.appendChild(sel);
      slider("Luminosità mezzitoni",-35,35,0,"mid");
    }else{
      if(t[3]==="masked"){
        const label=el("label","","Colorizza la selezione ");
        const check=el("input");check.type="checkbox";check.checked=false;check.style.width="auto";
        check.onchange=()=>{settings.colorize=check.checked};label.appendChild(check);c.appendChild(label);
      }
      slider("Tonalità",-180,180,0,"hue");
      slider("Saturazione",-100,100,t[3]==="teeth"?-20:0,"sat");
      slider("Luminosità",-100,100,0,"light");
    }
    v.appendChild(c);
  }
  if(t[3]==="frequency"||t[3]==="shadow"){
    const c=el("div","card");const label=el("label","",t[3]==="frequency"?"Raggio sfocatura · 8 px":"Sfocatura ombra · 20 px");
    const slider=el("input");slider.type="range";slider.min="1";slider.max=t[3]==="frequency"?"50":"150";
    slider.value=t[3]==="frequency"?"8":"20";settings.radius=Number(slider.value);
    slider.oninput=()=>{settings.radius=Number(slider.value);label.textContent="Sfocatura · "+slider.value+" px"};
    c.appendChild(label);c.appendChild(slider);v.appendChild(c);
  }
  if(t[3]==="effect"){
    const c=el("div","card");c.appendChild(el("label","","Risorsa locale"));
    const select=el("select");
    (t[1]==="Luce e flare"?["luce"]:["pioggia","polvere"]).forEach(x=>select.appendChild(el("option","",x)));
    settings.effect=select.value|| (t[1]==="Luce e flare"?"luce":"pioggia");
    select.onchange=()=>settings.effect=select.value;c.appendChild(select);v.appendChild(c);
  }
  const run=button("Esegui",()=>runSafe(()=>perform(t,settings)),"primary");v.appendChild(run);
  if(t[3]==="subject"){
    const product=el("div","card");product.appendChild(el("h2","","Catalogo su copia"));
    product.appendChild(el("p","muted","Crea un nuovo documento con soggetto mascherato e fondale. Verifica sempre i bordi."));
    const bg=el("select");["Bianco","Grigio chiaro","Grigio neutro"].forEach(x=>bg.appendChild(el("option","",x)));
    product.appendChild(bg);
    product.appendChild(button("Crea copia catalogo",()=>runSafe(()=>productCopy(bg.value)),"primary"));v.appendChild(product);
  }
  if(t[3]==="subject")v.appendChild(button("Crea maschera dalla selezione",()=>runSafe(()=>modal("Maschera soggetto",async()=>{
    doc();await play([{_obj:"make",new:{_class:"channel"},at:{_ref:"channel",_enum:"channel",_value:"mask"},using:{_enum:"userMaskEnabled",_value:"revealSelection"}}]);
  }))));
}
async function prepareFlow(name){
  const d=doc();
  return modal("Prepara "+name,async()=>{
    const layers=[];
    for(const item of flows[name].filter(x=>x!=="Export")){
      layers.push(await d.createPixelLayer({name:"PS · "+item}));
    }
    await d.createLayerGroup({name:"PS · "+name,fromLayers:layers});
    return "Gruppo di lavoro preparato. Apri gli strumenti per applicare le regolazioni.";
  });
}
async function frequencyCopy(source,radius){
  if(source.selection.bounds)throw Error("Deseleziona tutto prima di separare le frequenze.");
  if(source.mode!==constants.DocumentMode.RGB)throw Error("Usa un documento RGB.");
  const depth=source.bitsPerChannel===constants.BitsPerChannelType.EIGHT?8:
    source.bitsPerChannel===constants.BitsPerChannelType.SIXTEEN?16:0;
  if(!depth)throw Error("Sono supportati documenti RGB a 8 o 16 bit.");
  return modal("Separazione frequenze su copia",async()=>{
    let copy;
    try{
      copy=await source.duplicate("PS frequenze · "+source.title,true);
      const base=copy.layers[0];
      const low=await base.duplicate();low.name="PS · Tono";await low.applyGaussianBlur(Math.min(50,Math.max(1,radius)));
      const high=await base.duplicate();high.name="PS · Texture";
      high.move(low,constants.ElementPlacement.PLACEBEFORE);
      const max=depth===8?255:65535,mid=depth===8?128:32768;
      const w=Math.round(copy.width),h=Math.round(copy.height),tile=512;
      for(let y=0;y<h;y+=tile)for(let x=0;x<w;x+=tile){
        const bounds={left:x,top:y,right:Math.min(w,x+tile),bottom:Math.min(h,y+tile)};
        let a,b,out;
        try{
          a=await imaging.getPixels({documentID:copy.id,layerID:base.id,sourceBounds:bounds,colorSpace:"RGB",componentSize:depth});
          b=await imaging.getPixels({documentID:copy.id,layerID:low.id,sourceBounds:bounds,colorSpace:"RGB",componentSize:depth});
          const aw=bounds.right-x,ah=bounds.bottom-y;
          if(a.imageData.width!==aw||a.imageData.height!==ah||b.imageData.width!==aw||b.imageData.height!==ah)
            throw Error("La copia deve avere pixel su tutta l’area.");
          const av=await a.imageData.getData({chunky:true,fullRange:true});
          const bv=await b.imageData.getData({chunky:true,fullRange:true});
          const n=a.imageData.components,m=b.imageData.components;
          if(![3,4].includes(n)||![3,4].includes(m)||av.length!==aw*ah*n||bv.length!==aw*ah*m)
            throw Error("Formato pixel non compatibile.");
          const data=depth===8?new Uint8Array(av.length):new Uint16Array(av.length);
          for(let pixel=0;pixel<aw*ah;pixel++){
            if(n===4&&av[pixel*n+3]!==max)throw Error("La copia deve essere opaca.");
            for(let c=0;c<3;c++)data[pixel*n+c]=Math.max(0,Math.min(max,Math.round(mid+(av[pixel*n+c]-bv[pixel*m+c])/2)));
            if(n===4)data[pixel*n+3]=max;
          }
          out=await imaging.createImageDataFromBuffer(data,{width:aw,height:ah,components:n,colorSpace:"RGB",colorProfile:a.imageData.colorProfile,fullRange:true});
          await imaging.putPixels({documentID:copy.id,layerID:high.id,imageData:out,replace:false,targetBounds:{left:x,top:y}});
        }finally{if(a)a.imageData.dispose();if(b)b.imageData.dispose();if(out)out.dispose()}
      }
      high.blendMode=constants.BlendMode.LINEARLIGHT;
      base.visible=false;
      return "Copia frequenze creata. Verifica la ricostruzione prima di ritoccare tono e texture.";
    }catch(e){if(copy)await copy.closeWithoutSaving();throw e}
  });
}
async function contactShadow(d,radius){
  await requireSelection(d);
  const b=d.selection.bounds;
  const box={left:Math.max(0,b.left),top:Math.max(0,b.top),right:Math.min(d.width,b.right),bottom:Math.min(d.height,b.bottom)};
  if(box.right<=box.left||box.bottom<=box.top)throw Error("Selezione fuori dal documento.");
  const [r]=await modal("Leggi livello prodotto",()=>action.batchPlay([{_obj:"get",_target:[{_ref:"layer",_enum:"ordinal",_value:"targetEnum"}],_options:{dialogOptions:"silent"}}],{}));
  const id=r.layerID;
  function find(layers){for(const l of layers){if(l.id===id)return l;if(l.layers){const found=find(l.layers);if(found)return found}}}
  const subject=find(d.layers);if(!subject)throw Error("Seleziona il livello del prodotto.");
  if(subject.isBackgroundLayer)throw Error("Lo Sfondo bloccato non può avere un’ombra sotto. Separa il prodotto su un livello e seleziona quel livello.");
  return modal("Ombra di contatto",async()=>{
    let shadow;
    try{
      shadow=await d.createPixelLayer({name:"PS · Ombra contatto"});
      await d.selection.selectEllipse(box);
      await play([{_obj:"fill",using:{_enum:"fillContents",_value:"black"},opacity:{_unit:"percentUnit",_value:100},mode:{_enum:"blendMode",_value:"normal"}}]);
      await d.selection.deselect();
      await shadow.applyGaussianBlur(Math.max(1,Math.min(150,radius)));
      shadow.opacity=35;
      shadow.move(subject,constants.ElementPlacement.PLACEAFTER);
      return "Ombra creata sotto il livello selezionato. Regola opacità e posizione.";
    }catch(e){if(shadow)shadow.delete();throw e}
  });
}
async function applyFlowBase(name){
  const d=doc();
  if(d.selection.bounds)throw Error("Deseleziona prima l’area in Photoshop per applicare la base a tutta la foto.");
  const presets={
    "Ritratto naturale":{grade:"Neutro",mid:2,dodge:true},
    "Beauty / moda":{grade:"Editoriale",mid:0,dodge:true},
    "Glamour / nude art":{grade:"Caldo",mid:0,dodge:true},
    "Wedding / eventi":{grade:"Caldo",mid:3},
    "Food / still life":{grade:"Caldo",mid:1},
    "Fashion editoriale":{grade:"Editoriale",mid:0}
  };
  const p=presets[name];if(!p)throw Error("Flusso non disponibile.");
  await perform(["Colore","Color grading","", "curves"],p);
  if(p.dodge)await perform(["Pelle","Dodge & Burn","", "dodge"]);
  return "Base applicata su livelli modificabili. Verifica il colore e dipingi sulle maschere Dodge & Burn se presenti.";
}
async function productCopy(background){
  const source=doc();
  const level=({"Bianco":255,"Grigio chiaro":235,"Grigio neutro":180})[background]||255;
  return modal("Crea copia catalogo",async()=>{
    let copy;
    try{
      copy=await source.duplicate("PS catalogo · "+source.title,true);
      const base=copy.layers[0];
      const cutout=await base.duplicate();
      cutout.name="PS · Soggetto";
      base.visible=false;
      await play([{_obj:"autoCutout",sampleAllLayers:false}]);
      if(!copy.selection.bounds)throw Error("Soggetto non rilevato. Usa una selezione manuale.");
      await play([{_obj:"make",new:{_class:"channel"},at:{_ref:"channel",_enum:"channel",_value:"mask"},using:{_enum:"userMaskEnabled",_value:"revealSelection"}}]);
      if(copy.selection.bounds)await copy.selection.deselect();
      await play([{_obj:"make",_target:[{_ref:"contentLayer"}],using:{_obj:"contentLayer",name:"PS · Fondale",type:{_obj:"solidColorLayer",color:{_obj:"RGBColor",red:level,green:level,blue:level}}}}]);
      const fill=copy.layers[0];
      fill.move(cutout,constants.ElementPlacement.PLACEAFTER);
      return "Copia catalogo creata. Controlla la maschera e salva il nuovo documento.";
    }catch(e){
      if(copy)await copy.closeWithoutSaving();
      throw e;
    }
  });
}
async function runSafe(fn){
  if(busy){status("Operazione in corso. Puoi cambiare sezione mentre Photoshop termina.");return}
  busy=true;status("Elaborazione…");
  const reminder=setTimeout(()=>{if(busy)status("Photoshop sta ancora elaborando. Controlla eventuali finestre di dialogo aperte.")},20000);
  try{const msg=await fn();status(msg||"Operazione completata. Verifica il risultato in Photoshop.");}
  catch(e){status(String(e.message||e),true)}
  finally{clearTimeout(reminder);busy=false;refresh()}
}
async function adjustment(type,name,values){
  await play([{_obj:"make",_target:[{_ref:"adjustmentLayer"}],using:{_obj:"adjustmentLayer",name,type:{_obj:type,...values}}}]);
}
const curve=(mid)=>({adjustment:[{_obj:"curvesAdjustment",channel:{_ref:"channel",_enum:"channel",_value:"composite"},curve:[{_obj:"paint",horizontal:0,vertical:0},{_obj:"paint",horizontal:128,vertical:mid},{_obj:"paint",horizontal:255,vertical:255}]}]});
async function hideMask(){
  // Adjustment layers may already have a white mask.
  try{
    await play([{_obj:"select",_target:[{_ref:"channel",_enum:"channel",_value:"mask"}],makeVisible:false}]);
  }catch(e){
    await play([{_obj:"make",new:{_class:"channel"},at:{_ref:"channel",_enum:"channel",_value:"mask"},using:{_enum:"userMaskEnabled",_value:"hideAll"}}]);
    return;
  }
  await play([
    {_obj:"set",_target:[{_ref:"channel",_property:"selection"}],to:{_enum:"ordinal",_value:"none"}},
    {_obj:"fill",using:{_enum:"fillContents",_value:"black"},opacity:{_unit:"percentUnit",_value:100},mode:{_enum:"blendMode",_value:"normal"}}
  ]);
}
function hueValues(s){
  return {colorize:!!s.colorize,adjustment:[{_obj:"hueSatAdjustmentV2",hue:s.hue||0,saturation:s.sat||0,lightness:s.light||0}]};
}
async function perform(t,settings={}){
  const d=doc(), kind=t[3];
  if(kind==="analysis")return analyze(d);
  if(kind==="frequency")return frequencyCopy(d,settings.radius||8);
  if(kind==="shadow")return contactShadow(d,settings.radius||20);
  return modal(t[1],async()=>{
    switch(kind){
      case "group": await d.createLayerGroup({name:"Photo Studio · Ritocco"});break;
      case "layer": await d.createPixelLayer({name:"PS · "+t[1]});break;
      case "brightness": await adjustment("brightnessEvent","PS · Luminosità e contrasto",{brightness:settings.brightness||0,contrast:settings.contrast||0});break;
      case "curves": {
        const mid=128+(settings.mid||0);
        const shifts=({Neutro:[0,0,0],Caldo:[9,2,-8],Freddo:[-7,1,9],Editoriale:[5,-3,5]})[settings.grade]||[0,0,0];
        const channels=["red","green","blue"].map((ch,i)=>({_obj:"curvesAdjustment",channel:{_ref:"channel",_enum:"channel",_value:ch},curve:[{_obj:"paint",horizontal:0,vertical:0},{_obj:"paint",horizontal:128,vertical:Math.max(1,Math.min(254,mid+shifts[i]))},{_obj:"paint",horizontal:255,vertical:255}]}));
        await adjustment("curves","PS · Color grading",{adjustment:channels});break;
      }
      case "hue": await adjustment("hueSaturation","PS · Tonalità e saturazione",hueValues(settings));break;
      case "masked":
        await requireSelection(d);
        await adjustment("hueSaturation","PS · "+t[1],hueValues(settings));break;
      case "teeth":
        await requireSelection(d);
        await adjustment("hueSaturation","PS · Denti",hueValues(settings));break;
      case "vignette": await adjustment("curves","PS · Vignettatura",curve(102));await hideMask();break;
      case "dodge":
        await adjustment("curves","PS · Dodge",curve(155));await hideMask();
        await adjustment("curves","PS · Burn",curve(100));await hideMask();break;
      case "effect": {
        const effect=settings.effect;
        if(!["pioggia","polvere","luce"].includes(effect))throw Error("Risorsa non valida.");
        const entry=await fs.getEntryWithUrl("plugin:/assets/"+effect+".png");
        const token=fs.createSessionToken(entry);
        await play([{_obj:"placeEvent",null:{_path:token,_kind:"local"},freeTransformCenterState:{_enum:"quadCenterState",_value:"QCSAverage"}}]);
        break;
      }
      case "subject":
        await play([{_obj:"autoCutout",sampleAllLayers:true}]);break;
      default: throw Error("Funzione non disponibile.");
    }
  });
}
async function requireSelection(d){
  if(!d.selection.bounds)throw Error("Seleziona prima l’area in Photoshop con il lazo o Seleziona e maschera.");
}
function rgbDepth(d){
  if(d.mode!==constants.DocumentMode.RGB)throw Error("Usa un documento RGB per l’analisi.");
  if(d.bitsPerChannel===constants.BitsPerChannelType.EIGHT)return 8;
  if(d.bitsPerChannel===constants.BitsPerChannelType.SIXTEEN)return 16;
  throw Error("L’analisi supporta documenti RGB a 8 o 16 bit.");
}
function sampleBytes(data,depth){
  if(depth===8)return data;
  if(depth!==16)throw Error("Profondità pixel non supportata.");
  return Uint8Array.from(data,x=>Math.max(0,Math.min(255,Math.round(x/257))));
}
function skinMetrics(a,mask,n,sn,width,height){
  if(![3,4].includes(n)||sn<1||a.length<width*height*n||mask.length<width*height*sn)
    throw Error("Formato del campione non supportato.");
  const hist=Array(16).fill(0),levels=Array(256).fill(0);
  let count=0,r=0,g=0,b=0,clipped=0,contrast=0,pairs=0,previous=0,previousValid=false;
  for(let i=0;i<width*height;i++){
    const valid=mask[i*sn]>=128;
    if(valid){
      const red=a[i*n],green=a[i*n+1],blue=a[i*n+2];
      const y=Math.max(0,Math.min(255,Math.round(.2126*red+.7152*green+.0722*blue)));
      count++;r+=red;g+=green;b+=blue;levels[y]++;hist[Math.min(15,Math.floor(y/16))]++;
      if(Math.max(red,green,blue)>=250||Math.min(red,green,blue)<=5)clipped++;
      if(i%width&&previousValid){contrast+=Math.abs(y-previous);pairs++}
      previous=y;
    }
    previousValid=valid;
  }
  if(!count)throw Error("Nessun pixel utile nella selezione.");
  function percentile(p){
    let total=0;for(let i=0;i<256;i++){total+=levels[i];if(total>=Math.ceil(count*p))return i}
    return 255;
  }
  return {count,hist,rgb:[r/count,g/count,b/count],percentiles:[.1,.5,.9].map(percentile),
    clipped:100*clipped/count,localContrast:pairs?contrast/pairs:0};
}
async function analyze(d){
  return modal("Analisi pelle",()=>analyzeInModal(d));
}
async function analyzeInModal(d){
  await requireSelection(d);
  const bounds=d.selection.bounds;
  const region={left:Math.max(0,Math.floor(bounds.left)),top:Math.max(0,Math.floor(bounds.top)),
    right:Math.min(d.width,Math.ceil(bounds.right)),bottom:Math.min(d.height,Math.ceil(bounds.bottom))};
  const w=region.right-region.left,h=region.bottom-region.top;
  if(w<1||h<1)throw Error("Selezione fuori dall’immagine.");
  const scale=Math.min(1,256/w,256/h);
  const size={width:Math.max(1,Math.round(w*scale)),height:Math.max(1,Math.round(h*scale))};
  const depth=rgbDepth(d);
  let pix,sel;
  try{
    pix=await imaging.getPixels({documentID:d.id,sourceBounds:region,targetSize:size,colorSpace:"RGB",componentSize:depth});
    const width=pix.imageData.width,height=pix.imageData.height;
    sel=await imaging.getSelection({documentID:d.id,sourceBounds:region,targetSize:{width,height}});
    const raw=await pix.imageData.getData({chunky:true,fullRange:true});
    const a=sampleBytes(raw,depth),m=await sel.imageData.getData({chunky:true});
    const metrics=skinMetrics(a,m,pix.imageData.components,sel.imageData.components,width,height);
    skinLast={docId:d.id,metrics};
    const target=$("skinResults");if(target)drawSkinResult(target,metrics);
    return "Analisi completata sul campione selezionato. Verifica istogramma e misure.";
  }finally{if(pix)pix.imageData.dispose();if(sel)sel.imageData.dispose()}
}
// Batch plans are built before any output files are created.
const socialExports=[
  {label:"Social 1080",size:1080,suffix:"_social"},
  {label:"Social 2048",size:2048,suffix:"_social2048"}
];
function exportSettings(data){
  const format=data.format,profile=data.profile,size=Number(data.size||0),quality=Number(data.quality);
  if(!["JPEG","PNG","TIFF"].includes(format)||!["Mantieni originale","sRGB IEC61966-2.1","Adobe RGB (1998)"].includes(profile))
    throw Error("Formato o profilo non valido.");
  if(!Number.isInteger(size)||size<0||size>30000||!Number.isInteger(quality)||quality<0||quality>12)throw Error("Dimensione o qualità non valida.");
  const suffix=String(data.suffix||"");
  if(/[\\/:*?"<>|\x00-\x1f]/.test(suffix)||suffix.length>80)throw Error("Suffisso non valido.");
  return {format,profile,size,quality,suffix};
}
function outputName(title,settings,used){
  const base=(String(title).replace(/\.[^.]+$/,"").replace(/[\\/:*?"<>|\x00-\x1f]/g,"_")||"foto")+settings.suffix;
  const ext={JPEG:"jpg",PNG:"png",TIFF:"tif"}[settings.format];
  let name=base+"."+ext,n=2;
  while(used.has(name.toLowerCase()))name=base+"_"+n+++"."+ext;
  used.add(name.toLowerCase());return name;
}
async function exportOne(source,settings,folder,name){
  let copy;
  await modal("Esporta "+source.title,async()=>{
    copy=await source.duplicate("PS export · "+source.title,true);
    if(!copy||copy.id===source.id)throw Error("Copia non valida.");
    try{
      if(settings.size){
        const f=settings.size/Math.max(copy.width,copy.height);
        await copy.resizeImage(Math.max(1,Math.round(copy.width*f)),Math.max(1,Math.round(copy.height*f)));
      }
      if(settings.profile!=="Mantieni originale")
        await copy.convertProfile(settings.profile,constants.Intent.RELATIVECOLORIMETRIC,true,true);
      const file=await folder.createFile(name,{overwrite:false});
      if(settings.format==="JPEG")await copy.saveAs.jpg(file,{quality:settings.quality,embedColorProfile:true},true);
      else if(settings.format==="PNG")await copy.saveAs.png(file,{},true);
      else{
        const token=fs.createSessionToken(file);
        await play([{_obj:"save",_options:{dialogOptions:"silent"},as:{_obj:"TIFF",byteOrder:{_enum:"platform",_value:"IBMPC"},LZWCompression:true,layerCompression:{_enum:"encoding",_value:"zip"},layers:false,embedColorProfile:true},in:{_path:token,_kind:"local"},copy:true,lowerCase:true}]);
      }
    }finally{if(copy)await copy.closeWithoutSaving()}
  });
}
async function executeBatch(jobs,execute,control,notify=()=>{}){
  const results=[];
  for(let i=0;i<jobs.length;i++){
    if(control.cancel)break;
    const job=jobs[i];
    notify({phase:"start",index:i,total:jobs.length,job});
    let result;
    try{await execute(job);result={job,status:"ok"}}
    catch(e){result={job,status:"error",message:String(e.message||e)}}
    results.push(result);
    notify({phase:"done",index:i+1,total:jobs.length,job,result});
  }
  return {results,remaining:jobs.slice(results.length)};
}
let batchState=null,lastBatchReport=[],batchRecovery={failedJobs:[],folder:null};
function renderExport(v){
  section(v,"Batch Export","OUTPUT");
  v.appendChild(el("p","muted","Esporta copie dei documenti aperti in una o più varianti."));
  const c=el("div","card");v.appendChild(c);
  function select(label,values){c.appendChild(el("label","",label));const s=el("select");
    values.forEach(x=>{const o=el("option","",x);o.value=x;s.appendChild(o)});s.value=values[0];c.appendChild(s);return s}
  function input(label,value,type){c.appendChild(el("label","",label));const i=el("input");i.type=type||"text";i.value=value;c.appendChild(i);return i}
  const format=select("Formato principale",["JPEG","PNG","TIFF"]);
  const profile=select("Profilo",["Mantieni originale","sRGB IEC61966-2.1","Adobe RGB (1998)"]);
  const size=input("Lato lungo px · 0 = originale","0","number");
  const suffix=input("Suffisso","_export"),quality=input("Qualità JPEG · 0–12","10","number");
  const read=()=>({format:format.value,profile:profile.value,size:size.value,quality:quality.value,suffix:suffix.value});
  presetControls(v,"Export",read,data=>{format.value=data.format;profile.value=data.profile;size.value=String(data.size);quality.value=String(data.quality);suffix.value=data.suffix});
  const variants=el("div","card");v.appendChild(variants);variants.appendChild(el("h2","","Varianti social"));
  function check(parent,label,checked){const l=el("label","",label+" "),i=el("input");i.type="checkbox";i.checked=checked;i.style.width="auto";l.appendChild(i);parent.appendChild(l);return i}
  const extra=socialExports.map(x=>check(variants,x.label+" · JPEG sRGB",false));
  variants.appendChild(el("p","muted","Le varianti mantengono le proporzioni. Nessun ritaglio automatico."));
  const docsCard=el("div","card");v.appendChild(docsCard);docsCard.appendChild(el("h2","","Documenti aperti"));
  const docs=Array.from(app.documents),chosenDocs=docs.map(d=>check(docsCard,d.title,true));
  if(!docs.length)docsCard.appendChild(el("p","muted","Apri documenti e aggiorna il pannello."));
  const report=el("div","card");
  const progress=el("div","batch-progress"),bar=el("div","batch-progress-bar");
  progress.setAttribute("role","progressbar");progress.setAttribute("aria-label","Avanzamento esportazione");
  progress.appendChild(bar);
  const progressLabel=el("p","muted","Nessuna esportazione in corso.");
  function updateProgress(done,total){
    bar.style.width=(total?100*done/total:0)+"%";
    progress.setAttribute("aria-valuenow",String(done));
    progress.setAttribute("aria-valuemax",String(total));
    progressLabel.textContent=done+" / "+total+" file elaborati";
  }
  function showReport(){report.innerHTML="";report.appendChild(el("h2","","Esito batch"));
    lastBatchReport.forEach(x=>report.appendChild(el("p","metric-line",x)));
    retry.disabled=!batchRecovery.failedJobs.length||!!batchState;
  }
  const stop=button("Interrompi dopo il file corrente",()=>{if(batchState){batchState.cancel=true;status("Interruzione richiesta.")}},"secondary");
  const retry=button("Riprova solo i file falliti",()=>runSafe(async()=>{
    if(!batchRecovery.failedJobs.length||!batchRecovery.folder)throw Error("Nessun file da riprovare.");
    const used=new Set((await batchRecovery.folder.getEntries()).map(e=>e.name.toLowerCase()));
    const jobs=batchRecovery.failedJobs.map(j=>({...j,name:outputName(j.source.title,j.settings,used)}));
    return runJobs(jobs,batchRecovery.folder);
  }),"secondary");
  retry.disabled=true;
  async function runJobs(jobs,folder){
    if(batchState)throw Error("Un’esportazione è già in corso.");
    batchRecovery.folder=folder;batchState={cancel:false};batchRecovery.failedJobs=[];lastBatchReport=[];showReport();
    updateProgress(0,jobs.length);
    try{
      const outcome=await executeBatch(jobs,j=>exportOne(j.source,j.settings,folder,j.name),batchState,event=>{
        if(event.phase==="start"){
          status("Esportazione "+(event.index+1)+" / "+event.total+" · "+event.job.name);
          progressLabel.textContent="In corso · "+event.job.name;
        }else{
          updateProgress(event.index,event.total);
          const r=event.result;
          if(r.status==="ok")lastBatchReport.push("OK · "+r.job.name);
          else{batchRecovery.failedJobs.push(r.job);lastBatchReport.push("Errore · "+r.job.name+" · "+r.message)}
          showReport();
        }
      });
      const ok=outcome.results.filter(r=>r.status==="ok").length;
      if(outcome.remaining.length)lastBatchReport.push("Interrotti · "+outcome.remaining.length);
      return "Esportati "+ok+" / "+jobs.length+(outcome.remaining.length?" · interrotti "+outcome.remaining.length:"")+" · consulta Esito batch.";
    }finally{batchState=null;showReport()}
  }
  v.appendChild(el("div","guide","Scegli documenti e varianti, poi seleziona la cartella di destinazione. I file esistenti vengono conservati."));
  v.appendChild(button("Scegli cartella ed esporta",()=>runSafe(async()=>{
    const sources=docs.filter((d,i)=>chosenDocs[i].checked);
    if(!sources.length)throw Error("Seleziona almeno un documento.");
    const configs=[exportSettings(read()),...socialExports.filter((x,i)=>extra[i].checked).map(x=>exportSettings({format:"JPEG",profile:"sRGB IEC61966-2.1",size:x.size,suffix:x.suffix,quality:10}))];
    const folder=await fs.getFolder();if(!folder)return "Esportazione annullata.";
    const used=new Set((await folder.getEntries()).map(e=>e.name.toLowerCase()));
    const jobs=[];for(const source of sources)for(const settings of configs)
      jobs.push({source,settings,name:outputName(source.title,settings,used)});
    return runJobs(jobs,folder);
  }),"primary"));
  v.appendChild(progress);v.appendChild(progressLabel);v.appendChild(stop);v.appendChild(retry);v.appendChild(report);showReport();
}
$("scrollTop").onclick=()=>{$("panelScroll").scrollTop=0};
$("refresh").onclick=()=>{if(page==="Export"&&!busy)render();else refresh();status("Documento aggiornato.")};
render();

loadPresets().then(()=>{if(!busy)render()});
require("uxp").entrypoints.setup({panels:{photoStudio:{show(){refresh()}}}});
