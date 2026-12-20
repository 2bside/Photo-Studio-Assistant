const {app, core, action, constants, imaging} = require("photoshop");
const uxp = require("uxp");
const fs = uxp.storage.localFileSystem;
const $ = id => document.getElementById(id);
// Guide language and Photoshop command language are independent.
const guideLanguages=["it","en","fr","de","es","pt"];
const guideLanguageNames=["Italiano","English","Français","Deutsch","Español","Português"];
function guideLanguage(locale){
  const code=String(locale||"").toLowerCase().split(/[-_]/)[0];
  return {index:guideLanguages.includes(code)?guideLanguages.indexOf(code):1,
    supported:guideLanguages.includes(code),locale:String(locale||"—")};
}
function systemGuideLocale(){
  try{return Intl.DateTimeFormat().resolvedOptions().locale||"it"}catch(e){return "it"}
}
const menuLocale=guideLanguage(uxp.host&&uxp.host.uiLocale);
let guidePreference="auto";
let guideLocale=guideLanguage(systemGuideLocale());
if(!guideLocale.supported)guideLocale=guideLanguage("it");
function setGuideLanguage(value){
  guidePreference=guideLanguages.includes(value)?value:"auto";
  const locale=guideLanguage(guidePreference==="auto"?systemGuideLocale():guidePreference);
  guideLocale=locale.supported?locale:guideLanguage("it");
}
async function loadGuideLanguage(){
  try{
    const folder=await fs.getDataFolder(),files=await folder.getEntries(),file=files.find(f=>f.name==="guide-language.json");
    if(file)setGuideLanguage(JSON.parse(await file.read()).language);
  }catch(e){}
}
async function saveGuideLanguage(value){
  setGuideLanguage(value);
  try{
    const folder=await fs.getDataFolder(),file=await folder.createFile("guide-language.json",{overwrite:true});
    await file.write(JSON.stringify({language:guidePreference}));
  }catch(e){status("Lingua aggiornata per questa sessione. Preferenza non salvata.",true)}
}
const menuWords={
  window:["Finestra","Window","Fenêtre","Fenster","Ventana","Janela"],
  layers:["Livelli","Layers","Calques","Ebenen","Capas","Camadas"],
  properties:["Proprietà","Properties","Propriétés","Eigenschaften","Propiedades","Propriedades"],
  edit:["Modifica","Edit","Édition","Bearbeiten","Edición","Editar"],
  filter:["Filtro","Filter","Filtre","Filter","Filtro","Filtro"],
  select:["Selezione","Select","Sélection","Auswahl","Selección","Selecionar"],
  image:["Immagine","Image","Image","Bild","Imagen","Imagem"],
  workspace:["Area di lavoro","Workspace","Espace de travail","Arbeitsbereich","Espacio de trabajo","Espaço de trabalho"],
  newWorkspace:["Nuova area di lavoro","New Workspace","Nouvel espace de travail","Neuer Arbeitsbereich","Nuevo espacio de trabajo","Novo espaço de trabalho"],
  smart:["Converti in oggetto avanzato","Convert to Smart Object","Convertir en objet dynamique","In Smartobjekt konvertieren","Convertir en objeto inteligente","Converter em Objeto Inteligente"],
  raw:["Filtro Camera Raw","Camera Raw Filter","Filtre Camera Raw","Camera Raw-Filter","Filtro de Camera Raw","Filtro do Camera Raw"],
  neural:["Filtri neurali","Neural Filters","Filtres neuronaux","Neural Filters","Filtros neuronales","Filtros neurais"],
  puppet:["Alterazione marionetta","Puppet Warp","Déformation de la marionnette","Marionetten-Verformung","Deformación de posición libre","Deformação de marionete"],
  liquify:["Fluidifica","Liquify","Fluidité","Verflüssigen","Licuar","Dissolver"],
  perspective:["Alterazione prospettica","Perspective Warp","Déformation de perspective","Perspektivische Verformung","Deformación de perspectiva","Deformação de perspectiva"],
  vanishing:["Fuoco prospettico","Vanishing Point","Point de fuite","Fluchtpunkt","Punto de fuga","Ponto de fuga"],
  refine:["Seleziona e maschera","Select and Mask","Sélectionner et masquer","Auswählen und maskieren","Seleccionar y aplicar máscara","Selecionar e mascarar"],
  subject:["Soggetto","Subject","Sujet","Motiv","Sujeto","Assunto"],
  deselect:["Deseleziona","Deselect","Désélectionner","Auswahl aufheben","Deseleccionar","Desmarcar"],
  all:["Tutto","All","Tout sélectionner","Alles auswählen","Todo","Tudo"],
  levels:["Nuovo livello di regolazione","New Adjustment Layer","Nouveau calque de réglage","Neue Einstellungsebene","Nueva capa de ajuste","Nova camada de ajuste"],
  curves:["Curve","Curves","Courbes","Gradationskurven","Curvas","Curvas"],
  hue:["Tonalità/saturazione","Hue/Saturation","Teinte/Saturation","Farbton/Sättigung","Tono/saturación","Matiz/Saturação"],
  brightness:["Luminosità/contrasto","Brightness/Contrast","Luminosité/Contraste","Helligkeit/Kontrast","Brillo/contraste","Brilho/Contraste"],
  mask:["Maschera di livello","Layer Mask","Masque de fusion","Ebenenmaske","Máscara de capa","Máscara de camada"],
  reveal:["Mostra selezione","Reveal Selection","Faire apparaître la sélection","Auswahl einblenden","Descubrir selección","Revelar seleção"],
  brush:["Pennello","Brush","Pinceau","Pinsel","Pincel","Pincel"],
  lasso:["Lazo","Lasso","Lasso","Lasso","Lazo","Laço"],
  marquee:["Selezione rettangolare","Rectangular Marquee","Rectangle de sélection","Auswahlrechteck","Marco rectangular","Letreiro retangular"],
  remove:["Rimuovi","Remove Tool","Outil Supprimer","Entfernen-Werkzeug","Herramienta Quitar","Ferramenta Remover"],
  healing:["Pennello correttivo","Healing Brush","Correcteur","Reparatur-Pinsel","Pincel corrector","Pincel de recuperação"],
  clone:["Timbro clone","Clone Stamp","Tampon de duplication","Kopierstempel","Tampón de clonar","Carimbo"],
  sharpen:["Nitidezza avanzata","Smart Sharpen","Netteté optimisée","Selektiver Scharfzeichner","Enfoque suavizado","Nitidez inteligente"],
  sharpenGroup:["Nitidezza","Sharpen","Netteté","Scharfzeichnungsfilter","Enfocar","Nitidez"],
  noise:["Disturbo","Noise","Bruit","Rauschfilter","Ruido","Ruído"],
  reduce:["Riduzione disturbo","Reduce Noise","Réduction du bruit","Rauschen reduzieren","Reducir ruido","Reduzir ruído"],
  transform:["Trasformazione libera","Free Transform","Transformation manuelle","Frei transformieren","Transformación libre","Transformação livre"],
  file:["File","File","Fichier","Datei","Archivo","Arquivo"],
  export:["Esporta","Export","Exportation","Exportieren","Exportar","Exportar"],
  saveWeb:["Esporta come","Export As","Exporter sous","Exportieren als","Exportar como","Exportar como"],
  options:["Barra delle opzioni","Options bar","Barre d’options","Optionsleiste","Barra de opciones","Barra de opções"],
  toolbar:["Barra degli strumenti","Toolbar","Barre d’outils","Werkzeugleiste","Barra de herramientas","Barra de ferramentas"],
  contextual:["Barra delle attività contestuali","Contextual Task Bar","Barre des tâches contextuelle","Kontextbezogene Taskleiste","Barra de tareas contextual","Barra de tarefas contextual"],
  show:["Mostra","Show","Afficher","Einblenden","Mostrar","Mostrar"]
};
const guidePhrases={
  source:["Apri la foto e seleziona il livello da usare.","Open the photo and select the layer to use.","Ouvrez la photo et sélectionnez le calque.","Öffnen Sie das Foto und wählen Sie die Ebene.","Abre la foto y selecciona la capa.","Abra a foto e selecione a camada."],
  area:["Delimita la zona sulla foto, lasciando un piccolo margine.","Outline the area in the photo, leaving a small margin.","Délimitez la zone avec une petite marge.","Markieren Sie den Bereich mit etwas Rand.","Delimita la zona dejando un pequeño margen.","Delimite a área deixando uma pequena margem."],
  sample:["Attiva il lazo. Sulla foto disegna una piccola selezione del colore da ritoccare, dentro la zona salvata. Premi Preleva colore. Ripeti per altre tonalità.","Activate the lasso. Draw a small selection of the color inside the saved area. Press Preleva colore. Repeat for other tones.","Activez le lasso. Tracez une petite sélection de couleur dans la zone enregistrée. Appuyez sur Preleva colore. Répétez pour les autres tons.","Aktivieren Sie das Lasso. Markieren Sie im gespeicherten Bereich eine kleine Farbfläche. Drücken Sie Preleva colore. Wiederholen Sie dies für weitere Töne.","Activa el lazo. Dibuja una selección pequeña del color dentro de la zona guardada. Pulsa Preleva colore. Repite para otros tonos.","Ative o laço. Desenhe uma pequena seleção da cor dentro da área salva. Pressione Preleva colore. Repita para outros tons."],
  beauty:["Dopo i campioni premi Conferma selezione. Controlla i bordi prima di applicare.","After sampling, press Conferma selezione. Check edges before applying.","Après les échantillons, appuyez sur Conferma selezione. Vérifiez les bords.","Drücken Sie nach den Farbproben Conferma selezione. Prüfen Sie die Ränder.","Tras muestrear, pulsa Conferma selezione. Revisa los bordes.","Após as amostras, pressione Conferma selezione. Verifique as bordas."],
  adjust:["Regola i valori nel pannello e premi il pulsante di applicazione.","Adjust the panel values and press its apply button.","Réglez les valeurs du panneau puis lancez l’application.","Passen Sie die Werte an und starten Sie die Anwendung.","Ajusta los valores del panel y pulsa aplicar.","Ajuste os valores do painel e pressione aplicar."],
  check:["Controlla il risultato al 100% e regola l’opacità del livello se necessario.","Inspect at 100% and adjust layer opacity if needed.","Vérifiez à 100 % et ajustez l’opacité du calque si nécessaire.","Prüfen Sie bei 100 % und ändern Sie bei Bedarf die Ebenendeckkraft.","Revisa al 100 % y ajusta la opacidad de la capa si hace falta.","Confira a 100% e ajuste a opacidade da camada se necessário."],
  neutral:["Nello sviluppo Camera Raw usa il contagocce su un riferimento neutro, poi regola esposizione e temperatura.","In Camera Raw, use the white balance eyedropper on a neutral reference, then adjust exposure and temperature.","Dans Camera Raw, utilisez la pipette sur une référence neutre, puis réglez exposition et température.","Nutzen Sie in Camera Raw die Pipette auf einem neutralen Punkt und passen Sie Belichtung und Temperatur an.","En Camera Raw usa el cuentagotas en una referencia neutra y ajusta exposición y temperatura.","No Camera Raw use o conta-gotas em uma referência neutra e ajuste exposição e temperatura."],
  copy:["Premi Prepara copia o crea la copia proposta dal pannello. Lavora sulla copia.","Prepare the copy using the panel. Work on that copy.","Préparez la copie depuis le panneau et travaillez dessus.","Erstellen Sie die Kopie im Panel und bearbeiten Sie diese.","Prepara la copia desde el panel y trabaja sobre ella.","Prepare a cópia pelo painel e trabalhe nela."],
  menu:["Apri il comando indicato nel menu di Photoshop.","Open the indicated Photoshop command.","Ouvrez la commande indiquée dans Photoshop.","Öffnen Sie den angegebenen Photoshop-Befehl.","Abre el comando indicado en Photoshop.","Abra o comando indicado no Photoshop."],
  confirm:["Controlla l’anteprima e conferma nella finestra di Photoshop.","Check the preview and confirm in the Photoshop dialog.","Vérifiez l’aperçu et validez dans Photoshop.","Prüfen Sie die Vorschau und bestätigen Sie in Photoshop.","Revisa la vista previa y confirma en Photoshop.","Confira a prévia e confirme no Photoshop."],
  layer:["Apri Livelli e seleziona il livello da modificare.","Open Layers and select the layer to edit.","Ouvrez Calques et sélectionnez le calque à modifier.","Öffnen Sie Ebenen und wählen Sie die zu bearbeitende Ebene.","Abre Capas y selecciona la capa que vas a editar.","Abra Camadas e selecione a camada a editar."],
  paint:["Seleziona la maschera e dipingi in bianco a basso flusso sulle zone interessate.","Select the mask and paint white at low flow on the areas to adjust.","Sélectionnez le masque et peignez en blanc à faible flux sur les zones voulues.","Wählen Sie die Maske und malen Sie mit Weiß bei geringem Fluss.","Selecciona la máscara y pinta en blanco con flujo bajo.","Selecione a máscara e pinte de branco com fluxo baixo."],
  skin:["Seleziona con il lazo una zona di pelle uniforme, evitando occhi, capelli e labbra.","Lasso a representative skin area, avoiding eyes, hair and lips.","Sélectionnez une zone de peau au lasso, sans yeux, cheveux ni lèvres.","Markieren Sie Haut mit dem Lasso und meiden Sie Augen, Haare und Lippen.","Selecciona piel con el lazo evitando ojos, pelo y labios.","Selecione pele com o laço evitando olhos, cabelo e lábios."],
  analyze:["Premi Analizza selezione e leggi le misure indicative. Ripeti su altre zone.","Press Analizza selezione and review the indicative measurements. Repeat on other areas.","Appuyez sur Analizza selezione et consultez les mesures indicatives. Répétez ailleurs.","Drücken Sie Analizza selezione und prüfen Sie die Richtwerte. Wiederholen Sie es an anderen Stellen.","Pulsa Analizza selezione y revisa las medidas orientativas. Repite en otras zonas.","Pressione Analizza selezione e confira as medidas indicativas. Repita em outras áreas."],
  deselect:["Deseleziona tutto per lavorare sull’intera foto.","Deselect to work on the entire photo.","Désélectionnez pour travailler sur toute la photo.","Heben Sie die Auswahl für das gesamte Foto auf.","Deselecciona para trabajar sobre toda la foto.","Desmarque para trabalhar na foto inteira."],
  selectSubject:["Seleziona il soggetto e controlla i bordi. Crea la maschera dal pannello.","Select the subject and check edges. Create the mask from the panel.","Sélectionnez le sujet et vérifiez les bords. Créez le masque depuis le panneau.","Wählen Sie das Motiv und prüfen Sie die Ränder. Erstellen Sie die Maske im Panel.","Selecciona el sujeto y revisa los bordes. Crea la máscara desde el panel.","Selecione o assunto e confira as bordas. Crie a máscara no painel."],
  shadow:["Seleziona la zona di contatto sotto il prodotto e il suo livello separato. Crea l’ombra.","Select the contact area under the product and its separate layer. Create the shadow.","Sélectionnez la zone de contact et le calque du produit. Créez l’ombre.","Markieren Sie den Kontaktbereich und wählen Sie die Motivebene. Erstellen Sie den Schatten.","Selecciona el área de contacto y la capa del producto. Crea la sombra.","Selecione a área de contato e a camada do produto. Crie a sombra."],
  effect:["Scegli la risorsa, imposta scala e opacità, poi inseriscila su un livello separato.","Choose the resource, set scale and opacity, then place it on a separate layer.","Choisissez la ressource, réglez l’échelle et l’opacité, puis placez-la sur un calque.","Wählen Sie die Ressource, stellen Sie Skalierung und Deckkraft ein und platzieren Sie sie auf einer Ebene.","Elige el recurso, ajusta escala y opacidad e insértalo en una capa separada.","Escolha o recurso, ajuste escala e opacidade e insira em uma camada separada."],
  export:["Seleziona documenti, formato, profilo e dimensioni. Scegli la cartella di destinazione.","Choose documents, format, profile and dimensions. Select the destination folder.","Choisissez documents, format, profil et dimensions. Sélectionnez le dossier de destination.","Wählen Sie Dokumente, Format, Profil und Größe. Wählen Sie den Zielordner.","Elige documentos, formato, perfil y tamaño. Selecciona la carpeta de destino.","Escolha documentos, formato, perfil e tamanho. Selecione a pasta de destino."],
  report:["Controlla l’esito per file. Riprova solo quelli falliti se necessario.","Review each file’s result. Retry failed files if needed.","Vérifiez le résultat de chaque fichier. Relancez les échecs si nécessaire.","Prüfen Sie das Ergebnis je Datei. Wiederholen Sie bei Bedarf fehlgeschlagene Dateien.","Revisa el resultado de cada archivo. Reintenta los fallidos si hace falta.","Confira o resultado de cada arquivo. Repita os que falharam se necessário."],
  frequency:["Scegli il raggio e crea la copia frequenze. Verifica tono e texture sui due livelli.","Choose a radius and create the frequency copy. Check tone and texture on the two layers.","Choisissez le rayon et créez la copie de fréquences. Vérifiez ton et texture sur les deux calques.","Wählen Sie den Radius und erstellen Sie die Frequenzkopie. Prüfen Sie Ton und Textur auf beiden Ebenen.","Elige el radio y crea la copia de frecuencias. Revisa tono y textura en las dos capas.","Escolha o raio e crie a cópia de frequências. Confira tom e textura nas duas camadas."],
  shape:["Prepara la copia avanzata. Apri il comando indicato e applica piccoli interventi.","Prepare the smart copy. Open the indicated command and make small adjustments.","Préparez la copie dynamique. Ouvrez la commande indiquée et faites de petites corrections.","Erstellen Sie die Smartobjekt-Kopie. Öffnen Sie den Befehl und nehmen Sie kleine Änderungen vor.","Prepara la copia inteligente. Abre el comando indicado y aplica ajustes pequeños.","Prepare a cópia inteligente. Abra o comando indicado e faça pequenos ajustes."],
  legs:["Delimita le gambe con un margine. Imposta percentuale e sfumatura, poi crea la copia.","Outline the legs with a margin. Set percentage and feathering, then create the copy.","Délimitez les jambes avec une marge. Réglez le pourcentage et le contour progressif, puis créez la copie.","Markieren Sie die Beine mit Rand. Stellen Sie Prozent und weiche Kante ein und erstellen Sie die Kopie.","Delimita las piernas con margen. Ajusta porcentaje y desvanecimiento y crea la copia.","Delimite as pernas com margem. Ajuste a porcentagem e a difusão e crie a cópia."],
  detail:["Valuta al 100%. Prova nitidezza o riduzione disturbo su una copia e confronta i bordi.","Inspect at 100%. Try sharpening or noise reduction on a copy and compare edges.","Vérifiez à 100 %. Essayez la netteté ou la réduction du bruit sur une copie et comparez les bords.","Prüfen Sie bei 100 %. Testen Sie Schärfung oder Rauschreduzierung auf einer Kopie und vergleichen Sie Ränder.","Revisa al 100%. Prueba enfoque o reducción de ruido en una copia y compara bordes.","Confira a 100%. Teste nitidez ou redução de ruído em uma cópia e compare as bordas."],
  cloud:["Verifica disponibilità, connessione e crediti prima di avviare funzioni generative.","Check availability, connection and credits before running generative features.","Vérifiez disponibilité, connexion et crédits avant les fonctions génératives.","Prüfen Sie Verfügbarkeit, Verbindung und Guthaben vor generativen Funktionen.","Comprueba disponibilidad, conexión y créditos antes de usar funciones generativas.","Confira disponibilidade, conexão e créditos antes de usar funções generativas."],
  workspace:["Disponi i pannelli desiderati, poi salva l’area di lavoro con un nome.","Arrange the panels, then save the workspace with a name.","Disposez les panneaux puis enregistrez l’espace de travail sous un nom.","Ordnen Sie die Panels an und speichern Sie den Arbeitsbereich unter einem Namen.","Organiza los paneles y guarda el espacio de trabajo con un nombre.","Organize os painéis e salve o espaço de trabalho com um nome."]
};
guidePhrases.toleranceHelp=[
  "Aumenta la tolleranza per includere più tonalità. Il bordo morbido sfuma la selezione.",
  "Increase tolerance to include more tones. Softness feathers the selection.",
  "Augmentez la tolérance pour inclure plus de tons. Le contour progressif adoucit la sélection.",
  "Erhöhen Sie die Toleranz für mehr Farbtöne. Weiche Kanten federn die Auswahl ab.",
  "Aumenta la tolerancia para incluir más tonos. El borde suave difumina la selección.",
  "Aumente a tolerância para incluir mais tons. A borda suave suaviza a seleção."
];
function guideText(key){return (guidePhrases[key]||[])[guideLocale.index]||key}
function guidePath(keys){return keys.map(k=>(menuWords[k]||[])[menuLocale.index]||k).join(" › ")}

Object.assign(menuWords,{
  layerMenu:["Livello","Layer","Calque","Ebene","Capa","Camada"],
  smartGroup:["Oggetti avanzati","Smart Objects","Objets dynamiques","Smartobjekte","Objetos inteligentes","Objetos inteligentes"],
  selectSubject:["Seleziona soggetto","Subject","Sujet","Motiv","Sujeto","Assunto"],
  smartObjectGroup:["Oggetti avanzati","Smart Objects","Objets dynamiques","Smartobjekte","Objetos inteligentes","Objetos inteligentes"],
  newMenu:["Nuovo","New","Nouveau","Neu","Nueva","Nova"],
  duplicate:["Duplica livello","Duplicate Layer","Dupliquer le calque","Ebene duplizieren","Duplicar capa","Duplicar camada"],
  plugins:["Plugin","Plugins","Modules externes","Plugins","Plugins","Plugins"],
  development:["Sviluppo","Development","Développement","Entwicklung","Desarrollo","Desenvolvimento"],
  recordNotifications:["Registra notifiche azione","Record Action Notifications","Enregistrer les notifications d’action","Aktionsbenachrichtigungen aufzeichnen","Registrar notificaciones de acción","Registrar notificações de ação"],
  newLayer:["Livello","Layer","Calque","Ebene","Capa","Camada"],
  newGroup:["Nuovo gruppo","New Group","Nouveau groupe","Neue Gruppe","Nuevo grupo","Novo grupo"],
  group:["Gruppo da livelli","Group from Layers","Groupe d’après les calques","Gruppe aus Ebenen","Grupo a partir de capas","Grupo de camadas"],
  fill:["Livello di riempimento","Fill Layer","Calque de remplissage","Füllebene","Capa de relleno","Camada de preenchimento"],
  fx:["Stile di livello","Layer Style","Style de calque","Ebenenstil","Estilo de capa","Estilo de camada"],
  patch:["Toppa","Patch Tool","Outil Pièce","Ausbessern-Werkzeug","Parche","Ferramenta Correção"],
  removeTool:["Rimuovi","Remove Tool","Outil Supprimer","Entfernen-Werkzeug","Herramienta Quitar","Ferramenta Remover"],
  contextualFill:["Riempimento generativo","Generative Fill","Remplissage génératif","Generatives Füllen","Relleno generativo","Preenchimento generativo"],
  preferences:["Preferenze","Preferences","Préférences","Voreinstellungen","Preferencias","Preferências"]
});
Object.assign(guidePhrases,{
  groupWork:["Crea un gruppo e trascina al suo interno i livelli da organizzare.","Create a group and drag related layers into it.","Créez un groupe et glissez-y les calques concernés.","Erstellen Sie eine Gruppe und ziehen Sie die Ebenen hinein.","Crea un grupo y arrastra las capas dentro.","Crie um grupo e arraste as camadas para dentro."],
  retouch:["Crea un livello vuoto. Con il correttivo o il clone campiona i livelli sottostanti.","Create an empty layer. Sample underlying layers with the healing or clone tool.","Créez un calque vide. Échantillonnez les calques inférieurs avec le correcteur ou tampon.","Erstellen Sie eine leere Ebene. Nehmen Sie mit Reparatur oder Stempel Proben aller Ebenen.","Crea una capa vacía. Con el corrector o clonar muestrea las capas inferiores.","Crie uma camada vazia. Com correção ou carimbo, amostre as camadas inferiores."],
  fusion:["Seleziona il livello. In Livelli regola fusione e opacità; usa fx per gli stili.","Select a layer. In Layers adjust blending and opacity; use fx for styles.","Sélectionnez un calque. Réglez fusion et opacité dans Calques, puis utilisez fx.","Wählen Sie eine Ebene. Stellen Sie Modus und Deckkraft ein; nutzen Sie fx für Stile.","Selecciona una capa. Ajusta fusión y opacidad en Capas y usa fx para estilos.","Selecione a camada. Ajuste mesclagem e opacidade em Camadas e use fx para estilos."],
  color:["Deseleziona per il grading globale. Scegli un look e regola intensità, ombre, mezzitoni e luci.","Deselect for global grading. Choose a look and adjust strength, shadows, midtones and highlights.","Désélectionnez pour le réglage global. Choisissez un look et réglez intensité, ombres, tons moyens et hautes lumières.","Heben Sie die Auswahl auf. Wählen Sie einen Look und stellen Sie Stärke, Tiefen, Mitteltöne und Lichter ein.","Deselecciona para el ajuste global. Elige un estilo y ajusta intensidad, sombras, tonos medios y luces.","Desmarque para o ajuste global. Escolha um estilo e ajuste intensidade, sombras, tons médios e realces."],
  dodge:["Crea le curve Dodge e Burn. Dipingi sulle maschere nere con bianco a basso flusso.","Create Dodge and Burn curves. Paint white at low flow on the black masks.","Créez les courbes Dodge et Burn. Peignez en blanc à faible flux sur les masques noirs.","Erstellen Sie Dodge- und Burn-Kurven. Malen Sie mit wenig Weiß auf die schwarzen Masken.","Crea curvas Dodge y Burn. Pinta en blanco con flujo bajo sobre las máscaras negras.","Crie curvas Dodge e Burn. Pinte de branco com fluxo baixo nas máscaras pretas."],
  product:["Crea una copia catalogo con il fondale scelto. Controlla la maschera del soggetto.","Create a catalog copy with the chosen background. Inspect the subject mask.","Créez une copie catalogue avec le fond choisi. Vérifiez le masque du sujet.","Erstellen Sie eine Katalogkopie mit dem gewählten Hintergrund. Prüfen Sie die Motivmaske.","Crea una copia de catálogo con el fondo elegido. Revisa la máscara del sujeto.","Crie uma cópia de catálogo com o fundo escolhido. Confira a máscara do assunto."],
  maskCheck:["Seleziona solo la zona da ritoccare. Applica la regolazione e controlla la maschera.","Select only the area to retouch. Apply the adjustment and inspect the mask.","Sélectionnez uniquement la zone à retoucher. Appliquez le réglage et vérifiez le masque.","Wählen Sie nur den Retuschebereich. Wenden Sie die Korrektur an und prüfen Sie die Maske.","Selecciona solo la zona a retocar. Aplica el ajuste y revisa la máscara.","Selecione apenas a área a retocar. Aplique o ajuste e confira a máscara."],
  pins:["Posiziona i perni sulle zone da ancorare e sposta quelli da modificare. Conferma dopo il controllo.","Place pins on areas to anchor and move the others. Confirm after checking.","Placez des points fixes et déplacez les autres. Vérifiez puis validez.","Setzen Sie Fixierpunkte und verschieben Sie die anderen. Prüfen und bestätigen Sie.","Coloca puntos fijos y mueve los demás. Revisa y confirma.","Coloque pontos fixos e mova os demais. Confira e confirme."],
  liquify:["Usa una pressione bassa sul pennello. Controlla lo sfondo e conferma quando sei soddisfatto.","Use low brush pressure. Check the background and confirm when satisfied.","Utilisez une faible pression. Vérifiez le fond avant de valider.","Nutzen Sie geringen Pinseldruck. Prüfen Sie den Hintergrund vor der Bestätigung.","Usa presión baja. Revisa el fondo antes de confirmar.","Use pressão baixa. Confira o fundo antes de confirmar."],
  perspective:["Disegna i piani sulle linee della foto. Regola gli angoli e conferma.","Draw planes along the photo’s lines. Adjust corners and confirm.","Tracez les plans sur les lignes de la photo. Réglez les angles et validez.","Zeichnen Sie Ebenen entlang der Fotolinien. Passen Sie Ecken an und bestätigen Sie.","Dibuja planos sobre las líneas de la foto. Ajusta las esquinas y confirma.","Desenhe planos nas linhas da foto. Ajuste os cantos e confirme."],
  cleanup:["Lavora su un livello vuoto. Attiva il campionamento dei livelli sottostanti se disponibile.","Work on an empty layer. Enable sampling of underlying layers if available.","Travaillez sur un calque vide. Activez l’échantillonnage des calques inférieurs si disponible.","Arbeiten Sie auf einer leeren Ebene. Aktivieren Sie bei Bedarf die Aufnahme darunterliegender Ebenen.","Trabaja en una capa vacía. Activa el muestreo de capas inferiores si está disponible.","Trabalhe em uma camada vazia. Ative a amostragem das camadas inferiores se disponível."],
  raw:["Regola esposizione, bilanciamento e colore in Camera Raw. Conferma dopo aver controllato l’anteprima.","Adjust exposure, white balance and color in Camera Raw. Check the preview and confirm.","Réglez exposition, balance et couleur dans Camera Raw. Vérifiez puis validez.","Passen Sie Belichtung, Weißabgleich und Farbe in Camera Raw an. Prüfen und bestätigen Sie.","Ajusta exposición, balance y color en Camera Raw. Revisa y confirma.","Ajuste exposição, balanço e cor no Camera Raw. Confira e confirme."],
  generative:["Seleziona l’area sulla copia. Apri la barra contestuale, controlla il prompt e scegli Genera.","Select the area on the copy. Open the contextual bar, check the prompt and choose Generate.","Sélectionnez la zone sur la copie. Ouvrez la barre contextuelle, vérifiez le texte et lancez la génération.","Wählen Sie den Bereich der Kopie. Öffnen Sie die Kontextleiste, prüfen Sie den Prompt und generieren Sie.","Selecciona la zona en la copia. Abre la barra contextual, revisa el texto y pulsa Generar.","Selecione a área na cópia. Abra a barra contextual, confira o texto e gere."],
  adobeFeature:["Sulla copia cerca la funzione nella ricerca di Photoshop. Controlla disponibilità e opzioni prima di confermare.","On the copy, search for the feature in Photoshop. Check availability and options before confirming.","Sur la copie, recherchez la fonction dans Photoshop. Vérifiez sa disponibilité avant de valider.","Suchen Sie die Funktion in Photoshop auf der Kopie. Prüfen Sie Verfügbarkeit und Optionen.","En la copia busca la función en Photoshop. Comprueba disponibilidad y opciones.","Na cópia procure a função no Photoshop. Confira disponibilidade e opções."]
});
const guideSpecs={
  "Gruppo di lavoro":[["source"],["groupWork",["layerMenu","newMenu","newGroup"]],["check"]],
  "Livelli di ritocco":[["source"],["retouch",["layerMenu","newMenu","newLayer"]],["check"]],
  "Fusione e stili FX":[["layer",["window","layers"]],["fusion",["layerMenu","fx"]],["check"]],
  "Area di lavoro":[["workspace",["window","workspace","newWorkspace"]]],
  "Esposizione e contrasto":[["source"],["adjust",["layerMenu","levels","brightness"]],["check"]],
  "Bilanciamento bianco":[["source"],["neutral",["filter","raw"]],["check"]],
  "Color grading":[["deselect",["select","deselect"]],["color",["layerMenu","levels","curves"]],["check"]],
  "Variazione colore":[["source"],["adjust",["layerMenu","levels","hue"]],["check"]],
  "Vignettatura":[["source"],["adjust",["layerMenu","levels","curves"]],["paint",["toolbar","brush"]]],
  "Beauty Studio":[["area",["toolbar","marquee"]],["sample",["toolbar","lasso"]],["beauty",["refine"]],["check"]],
  "Analisi pelle":[["skin",["toolbar","lasso"]],["analyze"],["check"]],
  "Dodge & Burn":[["source"],["dodge",["layerMenu","levels","curves"]],["check"]],
  "Separazione frequenze":[["deselect",["select","deselect"]],["frequency"],["check"]],
  "Capelli":[["area",["refine"]],["maskCheck"],["check"]],
  "Rossetto":[["area",["toolbar","lasso"]],["maskCheck"],["check"]],
  "Smalto":[["area",["toolbar","lasso"]],["maskCheck"],["check"]],
  "Occhi e trucco":[["area",["toolbar","lasso"]],["maskCheck"],["check"]],
  "Denti":[["area",["toolbar","lasso"]],["maskCheck"],["check"]],
  "Alterazione marionetta":[["copy",["layerMenu","duplicate"]],["pins",["edit","puppet"]],["check"]],
  "Allungamento gambe":[["legs",["toolbar","marquee"]],["check"]],
  "Fluidifica":[["copy",["layerMenu","smartObjectGroup","smart"]],["liquify",["filter","liquify"]],["check"]],
  "Rimuovi":[["retouch",["layerMenu","newMenu","newLayer"]],["cleanup",["toolbar","removeTool"]],["check"]],
  "Correttivo e clone":[["retouch",["layerMenu","newMenu","newLayer"]],["cleanup",["toolbar","healing"]],["check"]],
  "Prospettiva":[["copy"],["perspective",["edit","perspective"]],["menu",["filter","vanishing"]],["check"]],
  "Soggetto e sfondo":[["selectSubject",["options","selectSubject"]],["product",["refine"]],["check"]],
  "Ombra prodotto":[["shadow",["window","layers"]],["check"]],
  "Pioggia e polvere":[["effect"],["check"]],
  "Luce e flare":[["effect"],["check"]],
  "Fumo e bokeh":[["retouch",["layerMenu","newMenu","newLayer"]],["effect"],["fusion",["window","layers"]]],
  "Foto sfocate":[["copy"],["detail",["filter","sharpenGroup","sharpen"]],["check"]],
  "Nitidezza e rumore":[["copy"],["detail",["filter","noise","reduce"]],["menu",["filter","sharpenGroup","sharpen"]],["check"]],
  "Camera Raw":[["copy"],["raw",["filter","raw"]],["check"]],
  "Neural Filters":[["copy"],["cloud"],["menu",["filter","neural"]],["confirm"]],
  "Generative Fill":[["copy"],["cloud"],["generative",["contextual","contextualFill"]],["check"]],
  "Harmonize":[["copy"],["cloud"],["adobeFeature"],["check"]],
  "Upscale":[["copy"],["cloud"],["adobeFeature"],["check"]],
  "Batch Export":[["export"],["report"]]
};
Object.assign(guidePhrases,{
  memorize:["Attiva la selezione rettangolare. Trascina un rettangolo attorno alla zona sulla foto, poi premi Salva zona. Il rettangolo limita la ricerca del colore.","Activate rectangular selection. Drag a rectangle around the area, then press Salva zona. It limits the color search.","Activez la sélection rectangulaire. Tracez un rectangle autour de la zone puis appuyez sur Salva zona.","Aktivieren Sie die rechteckige Auswahl. Ziehen Sie ein Rechteck um den Bereich und drücken Sie Salva zona.","Activa la selección rectangular. Arrastra un rectángulo alrededor de la zona y pulsa Salva zona.","Ative a seleção retangular. Arraste um retângulo ao redor da área e pressione Salva zona."],
  manualCopy:["Duplica il livello su cui lavorare e seleziona la copia.","Duplicate the layer and select the copy.","Dupliquez le calque et sélectionnez la copie.","Duplizieren Sie die Ebene und wählen Sie die Kopie.","Duplica la capa y selecciona la copia.","Duplique a camada e selecione a cópia."],
  searchFeature:["Cerca la funzione nella ricerca di Photoshop. Verifica che sia disponibile nella tua versione.","Search for the feature in Photoshop. Check availability in your version.","Recherchez la fonction dans Photoshop. Vérifiez sa disponibilité dans votre version.","Suchen Sie die Funktion in Photoshop und prüfen Sie die Verfügbarkeit.","Busca la función en Photoshop y comprueba su disponibilidad.","Procure a função no Photoshop e confira a disponibilidade."]
});
guideSpecs["Beauty Studio"]=[["area",["toolbar","marquee"]],["memorize"],["sample",["toolbar","lasso"]],["beauty",["refine"]],["check"]];
guideSpecs["Prospettiva"]=[["manualCopy",["layerMenu","duplicate"]],["perspective",["edit","perspective"]],["menu",["filter","vanishing"]],["check"]];
guideSpecs["Harmonize"]=[["copy"],["cloud"],["searchFeature"],["check"]];
guideSpecs["Upscale"]=[["copy"],["cloud"],["searchFeature"],["check"]];

Object.assign(menuWords,{
  transformGroup:["Trasforma","Transform","Transformation","Transformieren","Transformar","Transformar"],
  warp:["Altera","Warp","Déformation","Verformen","Deformar","Deformar"],
  polygonLasso:["Lazo poligonale","Polygonal Lasso Tool","Lasso polygonal","Polygon-Lasso","Lazo poligonal","Laço poligonal"]
});
Object.assign(guidePhrases,{
  videoSelect:["Attiva il lazo e contorna solo la zona da correggere. Regola il bordo morbido prima di creare il livello.","Activate the lasso and outline only the area to edit. Adjust edge softness before creating the layer.","Activez le lasso et délimitez la zone à corriger. Réglez le contour avant de créer le calque.","Aktivieren Sie das Lasso und markieren Sie den Bereich. Stellen Sie die weiche Kante ein.","Activa el lazo y rodea solo la zona a corregir. Ajusta el borde suave.","Ative o laço e contorne apenas a área a corrigir. Ajuste a borda suave."],
  videoWarp:["Crea il livello avanzato. Apri il comando indicato, sposta poco i punti e conferma in Photoshop. Controlla lo sfondo ai bordi.","Create the smart layer. Open the indicated command, move points slightly and confirm in Photoshop. Check the background edges.","Créez le calque dynamique. Ouvrez la commande indiquée, déplacez légèrement les points et validez. Vérifiez le fond.","Erstellen Sie die Smartobjekt-Ebene. Öffnen Sie den Befehl, bewegen Sie Punkte leicht und bestätigen Sie. Prüfen Sie den Hintergrund.","Crea la capa inteligente. Abre el comando, mueve ligeramente los puntos y confirma en Photoshop. Revisa el fondo.","Crie a camada inteligente. Abra o comando, mova levemente os pontos e confirme no Photoshop. Confira o fundo."],
  videoLight:["Scegli una piccola intensità. Controlla l’anteprima e conferma per creare una curva con maschera modificabile.","Choose a low strength. Check the preview and confirm to create an editable masked curve.","Choisissez une faible intensité. Vérifiez l’aperçu puis créez une courbe masquée modifiable.","Wählen Sie eine geringe Stärke. Prüfen Sie die Vorschau und bestätigen Sie die bearbeitbare Kurve.","Elige intensidad baja. Revisa la vista previa y confirma para crear una curva con máscara.","Escolha baixa intensidade. Confira a prévia e confirme para criar uma curva com máscara."],
  videoHair:["Scegli un raggio piccolo per attenuare i peli fini. Controlla la texture al 100%. Per peli isolati usa il correttivo su un livello vuoto.","Choose a small radius to reduce fine hairs. Check texture at 100%. For isolated hairs use the healing brush on an empty layer.","Choisissez un petit rayon pour atténuer les poils fins. Vérifiez la texture à 100 %. Pour les poils isolés, utilisez le correcteur.","Wählen Sie einen kleinen Radius für feine Haare. Prüfen Sie die Textur bei 100 %. Einzelne Haare mit dem Reparaturpinsel entfernen.","Elige un radio pequeño para atenuar el vello fino. Revisa la textura al 100 %. Para pelos aislados usa el corrector.","Escolha um raio pequeno para suavizar pelos finos. Confira a textura a 100%. Para pelos isolados use o corretivo."]
});
Object.assign(guidePhrases,{
  postureSelect:["Con il lazo contorna la parte della figura da riposizionare, includendo un margine di sfondo. Prepara il livello avanzato.","Lasso the part of the figure to reposition, including some background. Prepare the smart layer.","Délimitez la partie à déplacer avec un peu de fond. Préparez le calque dynamique.","Markieren Sie den zu bewegenden Körperbereich mit etwas Hintergrund. Erstellen Sie die Smartobjekt-Ebene.","Rodea la parte a mover incluyendo algo de fondo. Prepara la capa inteligente.","Contorne a parte a mover incluindo um pouco do fundo. Prepare a camada inteligente."],
  jawSelect:["Con il lazo contorna mandibola e zona sotto il mento, lasciando margine. Prepara il livello avanzato.","Lasso the jaw and area under the chin, leaving a margin. Prepare the smart layer.","Délimitez la mâchoire et le dessous du menton avec une marge. Préparez le calque dynamique.","Markieren Sie Kiefer und Bereich unter dem Kinn mit Rand. Erstellen Sie die Smartobjekt-Ebene.","Rodea mandíbula y zona bajo el mentón dejando margen. Prepara la capa inteligente.","Contorne a mandíbula e a área sob o queixo com margem. Prepare a camada inteligente."],
  eyeSelect:["Con il lazo contorna l’ombra sotto un occhio, evitando ciglia e bordo della palpebra. Ripeti sull’altro occhio.","Lasso the shadow below one eye, avoiding lashes and eyelid edges. Repeat for the other eye.","Délimitez l’ombre sous un œil en évitant les cils et le bord de la paupière. Répétez pour l’autre œil.","Markieren Sie den Schatten unter einem Auge ohne Wimpern und Lidrand. Wiederholen Sie es am anderen Auge.","Rodea la sombra bajo un ojo evitando pestañas y borde del párpado. Repite en el otro ojo.","Contorne a sombra sob um olho evitando cílios e borda da pálpebra. Repita no outro olho."],
  lightSelect:["Attiva il lazo poligonale. Fai clic lungo il bordo della zona da illuminare o scurire e chiudi il contorno sul primo punto.","Activate the polygonal lasso. Click along the area to lighten or darken and close the outline at the first point.","Activez le lasso polygonal. Cliquez autour de la zone à éclaircir ou assombrir et fermez au premier point.","Aktivieren Sie das Polygon-Lasso. Klicken Sie entlang des Bereichs und schließen Sie am ersten Punkt.","Activa el lazo poligonal. Haz clic alrededor de la zona y cierra en el primer punto.","Ative o laço poligonal. Clique ao redor da área e feche no primeiro ponto."],
  hairSelect:["Con il lazo seleziona una piccola zona di pelle con peli fini. Evita gioielli e bordi. Controlla la texture dopo il ritocco.","Lasso a small area of skin with fine hairs. Avoid jewelry and edges. Check texture after retouching.","Sélectionnez une petite zone de peau avec des poils fins. Évitez bijoux et bords. Vérifiez la texture.","Markieren Sie eine kleine Hautfläche mit feinen Haaren. Meiden Sie Schmuck und Kanten. Prüfen Sie die Textur.","Selecciona una pequeña zona de piel con vello fino. Evita joyas y bordes. Revisa la textura.","Selecione uma pequena área de pele com pelos finos. Evite joias e bordas. Confira a textura."]
});
guideSpecs["Postura · Marionetta"]=[["postureSelect",["toolbar","lasso"]],["videoWarp",["edit","puppet"]],["check"]];
guideSpecs["Mandibola · Altera"]=[["jawSelect",["toolbar","lasso"]],["videoWarp",["edit","transformGroup","warp"]],["check"]];
guideSpecs["Occhiaie · Luce locale"]=[["eyeSelect",["toolbar","lasso"]],["videoLight",["layerMenu","levels","curves"]],["check"]];
guideSpecs["Luce drammatica"]=[["lightSelect",["toolbar","polygonLasso"]],["videoLight",["layerMenu","levels","curves"]],["check"]];
guideSpecs["Peli fini · Pelle"]=[["hairSelect",["toolbar","lasso"]],["videoHair"],["check"]];
function appendActionGuide(parent,name){
  const spec=guideSpecs[name];if(!spec)return;
  const card=el("div","action-guide");
  const lang=guideLocale.supported?guideLanguageNames[guideLocale.index]:"English · "+guideLocale.locale;
  card.appendChild(el("div","eyebrow","GUIDA · "+lang));
  card.appendChild(el("p","muted","Comandi Photoshop · "+(menuLocale.supported?guideLanguageNames[menuLocale.index]:"inglese di riserva")));
  spec.forEach(([phrase,path],i)=>{
    const row=el("div","action-guide-step");
    row.appendChild(el("strong","",String(i+1)+". "+guideText(phrase)));
    if(path)row.appendChild(el("div","menu-path",guidePath(path)));
    card.appendChild(row);
  });
  const fold=accordion(parent,"Guida passo passo",false,"guide-fold");
  fold.body.appendChild(card);
}

Object.assign(menuWords,{
  blurGroup:["Sfocatura","Blur","Flou","Weichzeichnungsfilter","Desenfocar","Desfoque"],
  blurGallery:["Galleria sfocatura","Blur Gallery","Galerie d’effets de flou","Weichzeichnungsgalerie","Galería de efectos de desenfoque","Galeria de desfoque"],
  tiltShift:["Scostamento inclinazione","Tilt-Shift","Bascule-Décentrement","Tilt-Shift","Cambio de inclinación","Inclinação e deslocamento"],
  dissolve:["Dissolvi","Dissolve","Dissolution","Sprenkeln","Disolver","Dissolver"],
  motionBlur:["Controllo movimento","Motion Blur","Flou directionnel","Bewegungsunschärfe","Desenfoque de movimiento","Desfoque de movimento"],
  moveLabel:["Sposta","Move Tool","Outil Déplacement","Verschieben-Werkzeug","Mover","Mover"],
  zoomLabel:["Zoom","Zoom Tool","Outil Zoom","Zoom-Werkzeug","Zoom","Zoom"],
  handLabel:["Mano","Hand Tool","Outil Main","Hand-Werkzeug","Mano","Mão"],
  eyedropLabel:["Contagocce","Eyedropper Tool","Outil Pipette","Pipette-Werkzeug","Cuentagotas","Conta-gotas"],
  cloneLabel:["Timbro clone","Clone Stamp Tool","Outil Tampon de duplication","Kopierstempel-Werkzeug","Tampón de clonar","Carimbo"],
  brushLabel:["Pennello","Brush Tool","Outil Pinceau","Pinsel-Werkzeug","Pincel","Pincel"],
  exposure:["Esposizione","Exposure","Exposition","Belichtung","Exposición","Exposição"],
  featherLabel:["Sfumatura","Feather","Contour progressif","Weiche Kante","Desvanecer","Difusão"]
});
Object.assign(guidePhrases,{
  reelDissolve:["Seleziona il soggetto. Prepara la copia con fusione Dissolvi e fondo nero, poi applica Scostamento inclinazione sulla copia avanzata. Controlla il filtro avanzato.","Select the subject. Prepare the Dissolve copy on black, then apply Tilt-Shift to the smart layer. Check the smart filter.","Sélectionnez le sujet. Préparez la copie en Dissolution sur fond noir puis appliquez le filtre indiqué.","Wählen Sie das Motiv. Erstellen Sie die Kopie auf Schwarz und wenden Sie den Filter an.","Selecciona el sujeto. Prepara la copia en Disolver sobre negro y aplica el filtro indicado.","Selecione o assunto. Prepare a cópia com fundo preto e aplique o filtro indicado."],
  reelCut:["Crea una copia con maschera del soggetto. Controlla capelli e bordi in Seleziona e maschera.","Create a copy with a subject mask. Check hair and edges in Select and Mask.","Créez une copie avec masque. Vérifiez cheveux et contours.","Erstellen Sie eine Kopie mit Maske. Prüfen Sie Haare und Kanten.","Crea una copia con máscara. Revisa cabello y bordes.","Crie uma cópia com máscara. Confira cabelo e bordas."],
  reelSmoke:["Inserisci la texture di fumo su un livello separato. Spostala sul punto desiderato e usa una maschera per nascondere le parti in eccesso.","Place the smoke texture on a separate layer. Move it into position and mask excess areas.","Placez la fumée sur un calque séparé. Déplacez-la et masquez les parties inutiles.","Platzieren Sie den Rauch auf einer eigenen Ebene. Verschieben und maskieren Sie ihn.","Inserta el humo en una capa separada. Muévelo y oculta el exceso con una máscara.","Insira a fumaça em uma camada separada. Mova e oculte o excesso com máscara."],
  reelRemove:["Prepara un livello vuoto. Nelle opzioni di Rimuovi attiva Campiona tutti i livelli se disponibile. Passa il pennello sulla spallina a piccoli tratti, evitando pelle e bordi del tessuto.","Prepare an empty layer. Enable Sample All Layers in Remove options if available. Paint over the strap in short strokes, avoiding skin and fabric edges.","Préparez un calque vide. Activez l’échantillonnage de tous les calques si disponible. Peignez la bretelle par petits traits.","Erstellen Sie eine leere Ebene. Aktivieren Sie bei Bedarf Alle Ebenen aufnehmen. Übermalen Sie den Träger in kurzen Strichen.","Prepara una capa vacía. Activa Muestrear todas las capas si está disponible. Pinta el tirante en trazos cortos.","Prepare uma camada vazia. Ative Amostrar todas as camadas se disponível. Pinte a alça em pequenos traços."],
  reelLight:["Prepara una curva scura con maschera bianca. Seleziona la maschera, premi D e dipingi in nero dove vuoi ripristinare la luce. In Proprietà aumenta Sfumatura per ammorbidire il bordo.","Prepare a darkening curve with a white mask. Select the mask, press D and paint black to restore light. Increase Feather in Properties to soften the edge.","Préparez une courbe sombre avec masque blanc. Peignez en noir pour restaurer la lumière. Augmentez le contour progressif dans les propriétés.","Erstellen Sie eine dunkle Kurve mit weißer Maske. Malen Sie schwarz für mehr Licht. Erhöhen Sie die weiche Kante in Eigenschaften.","Prepara una curva oscura con máscara blanca. Pinta en negro para recuperar luz. Aumenta Desvanecer en Propiedades.","Prepare uma curva escura com máscara branca. Pinte de preto para recuperar luz. Aumente Difusão nas Propriedades."],
  reelBlur:["Contorna la zona con il lazo. Regola angolo e distanza della sfocatura di movimento, controlla l’anteprima e conferma.","Outline the area with the lasso. Adjust motion blur angle and distance, preview and confirm.","Délimitez la zone au lasso. Réglez angle et distance, vérifiez l’aperçu puis validez.","Markieren Sie den Bereich mit dem Lasso. Stellen Sie Winkel und Abstand ein und prüfen Sie die Vorschau.","Delimita la zona con el lazo. Ajusta ángulo y distancia, revisa y confirma.","Contorne a área com o laço. Ajuste ângulo e distância, confira e confirme."],
  reelTools:["Cerca uno strumento e premi il suo pulsante per attivarlo in Photoshop. Le voci seguono la lingua del menu di Photoshop.","Search for a tool and press its button to activate it in Photoshop. Labels follow the Photoshop menu language.","Recherchez un outil et activez-le avec son bouton. Les noms suivent la langue de Photoshop.","Suchen Sie ein Werkzeug und aktivieren Sie es per Schaltfläche. Die Namen folgen der Photoshop-Sprache.","Busca una herramienta y pulsa su botón para activarla. Los nombres siguen el idioma de Photoshop.","Procure uma ferramenta e pressione seu botão. Os nomes seguem o idioma do Photoshop."]
});
Object.assign(guideSpecs,{
  "Dissolvi · Particelle":[["reelDissolve",["select","subject"]],["menu",["filter","blurGallery","tiltShift"]],["check"]],
  "Sfocatura · Movimento":[["reelBlur",["toolbar","lasso"]],["menu",["filter","blurGroup","motionBlur"]],["check"]],
  "Figura · Altera":[["videoSelect",["toolbar","lasso"]],["videoWarp",["edit","transformGroup","warp"]],["check"]],
  "Ritaglio · Sfondo":[["reelCut",["select","subject"]],["maskCheck",["refine"]],["check"]],
  "Fumo · Compositing":[["reelSmoke",["toolbar","moveLabel"]],["check"]],
  "Spalline · Rimozione":[["reelRemove",["toolbar","removeTool"]],["check"]],
  "Luce · Pennello e maschera":[["reelLight",["toolbar","brushLabel"]],["menu",["window","properties","featherLabel"]],["check"]],
  "Tavolozza strumenti":[["reelTools",["toolbar"]]]
});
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
  ["Adobe","Upscale","Valuta l’ingrandimento della foto.","guide","Verifica se Generative Upscale è disponibile nella tua versione. Controlla crediti e dettagli della copia generata."],
  ["Reel studio","Dissolvi · Particelle","Prepara una silhouette con fusione Dissolvi e fondo nero.","reel",""],
  ["Reel studio","Sfocatura · Movimento","Applica una scia direzionale alla zona scelta.","reel",""],
  ["Reel studio","Figura · Altera","Prepara una copia locale per deformare la figura.","reel",""],
  ["Reel studio","Ritaglio · Sfondo","Crea una copia con maschera del soggetto.","reel",""],
  ["Reel studio","Fumo · Compositing","Inserisce una texture di fumo su un livello separato.","reel",""],
  ["Reel studio","Spalline · Rimozione","Prepara la rimozione manuale su un livello vuoto.","reel",""],
  ["Reel studio","Luce · Pennello e maschera","Prepara una curva scura per recuperare luce dipingendo sulla maschera.","reel",""],
  ["Reel studio","Tavolozza strumenti","Attiva rapidamente gli strumenti di Photoshop.","reel",""],
  ["Tecniche video","Postura · Marionetta","Prepara una copia locale per correggere la postura con Marionetta.","videoWarp",""],
  ["Tecniche video","Mandibola · Altera","Prepara una copia locale per rifinire la linea mandibolare con Altera.","videoWarp",""],
  ["Tecniche video","Occhiaie · Luce locale","Schiarisci delicatamente le ombre sotto gli occhi con una curva mascherata.","videoLight",""],
  ["Tecniche video","Luce drammatica","Modella luci e ombre in una selezione poligonale.","videoLight",""],
  ["Tecniche video","Peli fini · Pelle","Attenua i peli fini in una zona selezionata e controlla la texture.","videoHair",""]
];
let page="Flussi", chosen=null, busy=false, activeGuideTool=null;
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
let activeFlowGroup=null;
function walkLayers(layers,visit){
  for(const layer of Array.from(layers||[])){
    visit(layer);
    if(layer.layers)walkLayers(layer.layers,visit);
  }
}
function layerIds(d){
  const ids=new Set();walkLayers(d.layers,l=>ids.add(l.id));return ids;
}
function layerById(d,id){
  let found=null;walkLayers(d.layers,l=>{if(l.id===id)found=l});return found;
}
function currentFlowGroup(d){
  if(!activeFlowGroup||activeFlowGroup.docId!==d.id)return null;
  return layerById(d,activeFlowGroup.groupId);
}
async function ensureFlowGroup(name){
  if(!Object.prototype.hasOwnProperty.call(flows,name))throw Error("Flusso non disponibile.");
  const d=doc();
  if(activeFlowGroup&&activeFlowGroup.name===name&&currentFlowGroup(d))return currentFlowGroup(d);
  const group=await modal("Gruppo · "+name,async()=>{
    const created=await d.createLayerGroup({name:"PS · "+name});
    const top=Array.from(d.layers||[])[0];
    if(created&&top&&top.id!==created.id)await created.move(top,constants.ElementPlacement.PLACEBEFORE);
    return created;
  });
  if(!group||group.id==null)throw Error("Photoshop non ha creato il gruppo.");
  activeFlowGroup={docId:d.id,groupId:group.id,name};
  return group;
}
async function collectFlowLayers(d,group,previous){
  if(!group||!app.documents.length||app.activeDocument.id!==d.id)return;
  const roots=[];
  function collect(layers){
    for(const l of Array.from(layers||[])){
      if(l.id===group.id)continue;
      if(!previous.has(l.id)){roots.push(l);continue}
      if(l.layers)collect(l.layers);
    }
  }
  collect(d.layers);
  if(!roots.length)return;
  await modal("Raggruppa livelli del flusso",async()=>{
    for(const layer of roots)await layer.move(group,constants.ElementPlacement.PLACEINSIDE);
  });
}
async function withFlowGroup(name,fn){
  const d=doc(),group=await ensureFlowGroup(name),previous=layerIds(d);
  try{return await fn()}finally{await collectFlowLayers(d,group,previous)}
}
function refresh(){
  const name=$("doc"),meta=$("docMeta");
  const indicator=document.getElementById("flowIndicator");
  if(indicator){
    const show=app.documents.length&&currentFlowGroup(app.activeDocument);
    indicator.style.display=show?"block":"none";
    const label=document.getElementById("flowIndicatorName");
    if(label)label.textContent=show?"Gruppo attivo · "+activeFlowGroup.name:"";
  }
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
// Preview documents are disposable. The source is touched only on confirmation.
let previewSession=null,previewCleanup=Promise.resolve();
async function selectPreviewDocument(id){
  if(!Array.from(app.documents).some(d=>d.id===id))throw Error("Il documento originale non è più aperto.");
  if(app.activeDocument.id!==id)await modal("Seleziona documento",()=>play([{_obj:"select",_target:[{_ref:"document",_id:id}]}]));
}
async function closePreviewCopy(session){
  if(session.previewId==null)return;
  const copy=Array.from(app.documents).find(d=>d.id===session.previewId);
  if(copy&&copy.id!==session.sourceId)await modal("Chiudi anteprima",()=>copy.closeWithoutSaving());
  session.previewId=null;
}
function discardPreview(){
  const session=previewSession;
  if(!session)return previewCleanup;
  previewSession=null;session.closed=true;clearTimeout(session.timer);
  previewCleanup=previewCleanup.catch(()=>{}).then(async()=>{
    await session.queue.catch(()=>{});
    const active=app.documents.length?app.activeDocument.id:null;
    const restore=active===session.previewId||active===session.sourceId;
    await closePreviewCopy(session);
    if(restore&&Array.from(app.documents).some(d=>d.id===session.sourceId))await selectPreviewDocument(session.sourceId);
    if(session.message)session.message.textContent="Anteprima chiusa. Nessuna modifica all’originale.";
  });
  return previewCleanup;
}
function attachPreview(parent,read,build,merged=false){
  const owner={},card=el("div","preview-card"),message=el("p","muted","Sposta un cursore. Il risultato appare nella scheda temporanea PS Anteprima. Conferma per applicare, oppure annulla.");
  card.appendChild(el("strong","","Anteprima"));
  card.appendChild(message);
  card.appendChild(button("Mostra anteprima",()=>requestPreview(),"secondary"));
  card.appendChild(button("Annulla anteprima",()=>discardPreview().catch(e=>status(String(e.message||e),true)),"quiet"));
  parent.appendChild(card);
  function requestPreview(){
    if(busy){message.textContent="Attendi il completamento dell’operazione.";return}
    try{
      if(previewSession&&previewSession.owner!==owner){message.textContent="Annulla l’altra anteprima o conferma la selezione prima di continuare.";return}
      if(!previewSession){
        const source=doc();
        previewSession={owner,sourceId:source.id,previewId:null,queue:Promise.resolve(),ready:previewCleanup,closed:false,message,revision:0};
      }
      const session=previewSession;
      clearTimeout(session.timer);
      const revision=++session.revision;
      message.textContent="Preparazione anteprima…";
      session.timer=setTimeout(()=>{
        session.queue=session.queue.catch(()=>{}).then(async()=>{
          await session.ready.catch(()=>{});
          if(session.closed||revision!==session.revision)return;
          const source=Array.from(app.documents).find(d=>d.id===session.sourceId);
          if(!source)throw Error("Riapri la foto originale.");
          const active=app.activeDocument.id;
          if(active!==session.sourceId&&active!==session.previewId)throw Error("È attivo un altro documento. Annulla l’anteprima e riprova.");
          const values=read();
          await closePreviewCopy(session);
          if(session.closed)return;
          await selectPreviewDocument(source.id);
          const copy=await modal("Crea anteprima",()=>source.duplicate("PS Anteprima · "+source.title,merged));
          if(!copy||copy.id===source.id)throw Error("Impossibile creare la copia di anteprima.");
          session.previewId=copy.id;
          if(session.closed)return;
          if(app.activeDocument.id!==copy.id)await selectPreviewDocument(copy.id);
          if(values.requireSelection){
            const a=source.selection.bounds,b=copy.selection.bounds;
            if(!a||!b||["left","top","right","bottom"].some(k=>a[k]!==b[k]))
              throw Error("La copia non conserva la selezione. Conferma direttamente sulla foto originale.");
          }
          await build(values,copy);
          if(!session.closed)message.textContent="Anteprima visibile nella scheda PS Anteprima. Conferma dal pannello per applicare.";
        }).catch(async e=>{
          if(session.closed)return;
          try{
            const active=app.documents.length?app.activeDocument.id:null;
            const restore=active===session.previewId||active===session.sourceId;
            await closePreviewCopy(session);
            if(restore)await selectPreviewDocument(session.sourceId);
          }catch(cleanupError){status("Controlla le schede di anteprima · "+String(cleanupError.message||cleanupError),true)}
          message.textContent="Anteprima non disponibile · "+String(e.message||e);
        });
      },650);
    }catch(e){message.textContent=String(e.message||e)}
  }
  return requestPreview;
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
function accordion(parent,title,initial=false,cls=""){
  const wrap=el("div","accordion "+cls),body=el("div","accordion-body");
  let open=initial;
  const toggle=button("",()=>setOpen(!open),"accordion-toggle");
  const marker=el("span","accordion-marker"),label=el("span","",title);
  toggle.appendChild(marker);toggle.appendChild(label);
  function setOpen(value){
    open=value;body.style.display=open?"block":"none";
    marker.textContent=open?"−":"+";toggle.setAttribute("aria-expanded",String(open));
  }
  setOpen(initial);wrap.appendChild(toggle);wrap.appendChild(body);parent.appendChild(wrap);
  return {body,setOpen,toggle};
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
  if(activeGuideTool)appendActionGuide(v,activeGuideTool[1]);
  else if(title==="Color Studio")appendActionGuide(v,"Color grading");
  else if(title==="Batch Export")appendActionGuide(v,"Batch Export");
}
function render(){
  if(previewSession)discardPreview().catch(e=>status(String(e.message||e),true));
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
      const fold=accordion(grid,name+" · "+flows[name].length+" passaggi",false,"flow-fold");
      fold.body.appendChild(el("p","muted",flows[name].join(" · ")));
      fold.body.appendChild(button("Apri flusso",()=>{selectedFlow=name;render()},"secondary"));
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
      const fold=accordion(list,group+" · "+items.length,!!q,"tool-fold");
      items.forEach(t=>fold.body.appendChild(rowTool(t)));
    });
    if(!list.children.length)list.appendChild(el("p","muted","Nessun risultato."));
  }
  search.oninput=fill;fill();
}
function renderFlow(v,name){
  v.appendChild(button("← Tutti i flussi",()=>{selectedFlow=null;render()},"back"));
  v.appendChild(icon(flowIcons[name],"tile-icon"));
  section(v,name,"FLUSSO");
  const actions=accordion(v,"Prepara il lavoro",true,"settings-fold").body;
  if(name!=="Prodotto / e-commerce"){
    actions.appendChild(el("p","muted","Crea regolazioni colore modificabili e, dove previsto, maschere Dodge & Burn."));
    actions.appendChild(button("Applica base automatica",()=>runSafe(()=>applyFlowBase(name)),"primary"));
  }else{
    actions.appendChild(button("Crea copia catalogo bianca",()=>runSafe(()=>productCopy("Bianco",name)),"primary"));
  }
  actions.appendChild(button("Prepara gruppo e livelli vuoti",()=>runSafe(()=>prepareFlow(name)),"secondary"));
  v.appendChild(el("div","group-head","Passaggi del flusso"));
  flows[name].forEach(t=>{
    const item=catalog.find(x=>x[1]===t);
    if(item){
      v.appendChild(rowTool(item));
      const first=guideSpecs[t]&&guideSpecs[t][0];
      if(first)v.appendChild(el("p","flow-hint",guideText(first[0])+(first[1]?" · "+guidePath(first[1]):"")));
    }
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
function findLayer(d,id){return layerById(d,id)}
function trackedLayer(record){
  if(!record||!app.documents.length||app.activeDocument.id!==record.docId)return null;
  try{return findLayer(app.activeDocument,record.layerId)}catch(e){return null}
}
function recordLayer(d){
  const layer=d.activeLayers[0];
  if(!layer)throw Error("Photoshop non ha selezionato il livello creato.");
  return {docId:d.id,layerId:layer.id};
}
async function applyGrade(settings,track=true){
  const d=doc();
  if(d.selection.bounds)throw Error("Deseleziona l’area per applicare il grading a tutta la foto.");
  if(d.mode!==constants.DocumentMode.RGB)throw Error("Il grading richiede un documento RGB.");
  return modal("Color Studio",async()=>{
    await adjustment("curves","PS · Grading · "+settings.look,{
      adjustment:gradeCurveData(settings.look,settings.strength,settings)
    });
    if(track)lastGrade=recordLayer(d);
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
  const card=accordion(parent,"Preset personali",false,"settings-fold").body;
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
  const card=accordion(v,"Look e regolazioni",true,"settings-fold").body;
  const look=el("select");Object.keys(gradeLooks).forEach(n=>{
    const o=el("option","",n);o.value=n;look.appendChild(o);
  });look.value=settings.look;look.onchange=()=>{settings.look=look.value;preview()};card.appendChild(look);
  let preview=()=>{};
  function range(parent,label,key,min,max,start){
    const l=el("label","range-label",label+" · "+start);
    const input=el("input");input.type="range";input.min=String(min);input.max=String(max);input.value=String(start);
    input.oninput=()=>{settings[key]=Number(input.value);l.textContent=label+" · "+input.value;preview()};
    parent.appendChild(l);parent.appendChild(input);
  }
  range(card,"Intensità","strength",0,100,settings.strength);
  card.appendChild(el("p","muted","Bilanciamento da freddo (−) a caldo (+)."));
  range(card,"Ombre","shadows",-15,15,settings.shadows);
  range(card,"Mezzitoni","mids",-15,15,settings.mids);
  range(card,"Luci","highlights",-15,15,settings.highlights);
  v.appendChild(el("div","guide","Deseleziona tutto per il grading globale. Il livello Curve resta modificabile in Photoshop."));
  preview=attachPreview(v,()=>({...settings}),async values=>{
    await applyGrade(values,false);
  });
  v.appendChild(button("Conferma grading",()=>runSafe(()=>applyGrade(settings)),"primary"));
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
async function buildBeautySelectionInModal(tolerance,softness,state){
  const d=doc(),s=state||beautyState(),depth=rgbDepth(d),box=s.box;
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
  if(!["marqueeRectTool","lassoTool","polygonalLassoTool"].includes(toolId))throw Error("Strumento non valido.");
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
      discardPreview().catch(e=>status(String(e.message||e),true));target=select.value;settings={...beautyLooks[target]};beautySession=null;redraw();
    };card.appendChild(select);
    const session=beautySession&&app.documents.length&&beautySession.docId===app.activeDocument.id?beautySession:null;
    body.appendChild(el("div","eyebrow","SELEZIONE ASSISTITA"));
    const area=accordion(body,"1 · Delimita la zona",!session,"beauty-fold");
    const samples=accordion(body,"2 · Preleva i colori",!!session&&!session.samples.length,"beauty-fold");
    const result=accordion(body,"3 · Controlla la selezione",!!session&&!!session.samples.length,"beauty-fold");
    function selectionTool(parent,ico,label,id,key){
      parent.appendChild(el("p","muted",guidePath(["toolbar",key])));
      const activate=button("",()=>runSafe(()=>activateSelectionTool(id)),"quiet selection-tool-button");
      activate.appendChild(icon(ico));activate.appendChild(el("span","","Attiva · "+label));parent.appendChild(activate);
    }
    function step(parent,label,fn,cls){
      parent.appendChild(button(label,()=>runSafe(async()=>{const msg=await fn();redraw();return msg}),cls));
    }
    area.body.appendChild(el("p","muted",guideText("memorize")));
    selectionTool(area.body,"marquee","Selezione rettangolare","marqueeRectTool","marquee");
    step(area.body,"Salva zona",beginBeautyArea,"secondary");
    samples.body.appendChild(el("p","muted",guideText("sample")));
    selectionTool(samples.body,"lasso","Lazo","lassoTool","lasso");
    step(samples.body,"Preleva colore",addBeautySample,"secondary");
    samples.body.appendChild(el("p","muted",session?session.samples.length+" / 8 colori prelevati":"Prima salva la zona nel passaggio 1."));
    const actions=result.body;
    actions.appendChild(el("p","muted",guideText("toleranceHelp")));
    function invalidate(){
      if(beautySession&&beautySession.ready)beautySession.ready=false;
    }
    let preview=()=>{},selectionPreview=()=>{};
    function range(parent,label,key,min,max,start,change){
      const l=el("label","range-label",label+" · "+start),i=el("input");
      i.type="range";i.min=String(min);i.max=String(max);i.value=String(start);
      i.oninput=()=>{const value=Number(i.value);l.textContent=label+" · "+value;change(value);if(key==="tolerance"||key==="softness")selectionPreview();else preview()};
      parent.appendChild(l);parent.appendChild(i);
    }
    range(actions,"Tolleranza colore","tolerance",1,100,settings.tolerance,n=>{settings.tolerance=n;invalidate()});
    range(actions,"Bordo morbido","softness",0,100,softness,n=>{softness=n;invalidate()});
    selectionPreview=attachPreview(actions,()=>{
      if(!beautySession||!beautySession.samples.length)throw Error("Salva la zona e preleva almeno un colore.");
      return {state:{box:{...beautySession.box},samples:beautySession.samples.map(x=>[...x]),ready:false},
        tolerance:settings.tolerance,softness};
    },(values,copy)=>modal("Anteprima selezione Beauty",()=>buildBeautySelectionInModal(values.tolerance,values.softness,{...values.state,docId:copy.id})));
    step(actions,"Conferma selezione",()=>buildBeautySelection(settings.tolerance,softness),"primary");
    step(actions,"Usa selezione manuale",()=>{const d=doc();selectionBox(d);beautySession={docId:d.id,box:selectionBox(d),samples:[],ready:true};return "Selezione manuale pronta."},"quiet");
    const adjust=accordion(body,"Regolazione colore",true,"settings-fold").body;
    function setting(label,key,min,max){range(adjust,label,key,min,max,settings[key],n=>{settings[key]=n})}
    const label=el("label","","Colore uniforme "),check=el("input");
    check.type="checkbox";check.checked=settings.colorize;check.style.width="auto";
    check.onchange=()=>{
      discardPreview().catch(e=>status(String(e.message||e),true));
      settings.colorize=check.checked;
      settings.hue=settings.colorize?((settings.hue%360)+360)%360:((settings.hue+180)%360+360)%360-180;
      if(settings.colorize)settings.sat=Math.max(0,settings.sat);
      redraw()
    };label.appendChild(check);adjust.appendChild(label);
    setting("Tonalità","hue",settings.colorize?0:-180,settings.colorize?360:180);
    setting("Saturazione","sat",settings.colorize?0:-100,100);
    setting("Luminosità","light",-100,100);
    range(adjust,"Opacità","opacity",0,100,settings.opacity,n=>{settings.opacity=n});
    preview=attachPreview(adjust,()=>{
      if(!beautySession||beautySession.docId!==(previewSession?previewSession.sourceId:doc().id)||!beautySession.ready)throw Error("Calcola o conferma prima la selezione.");
      return {settings:{...settings},target,requireSelection:true};
    },values=>applyBeauty(values.target,values.settings,values.settings.opacity));
    adjust.appendChild(button("Conferma su selezione",()=>runSafe(()=>{
      if(!beautySession||beautySession.docId!==doc().id||!beautySession.ready)
        throw Error("Calcola o conferma prima la selezione.");
      return applyBeauty(target,settings,settings.opacity);
    }),"primary"));
    adjust.appendChild(el("p","muted","La selezione per colore richiede controllo manuale. Per bordi complessi usa "+guidePath(["refine"])+ "."));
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
async function shapeCopy(kind,percent,feather,trace,existing=false){
  const source=doc();
  if(source.mode!==constants.DocumentMode.RGB)throw Error("Usa un documento RGB.");
  const plan=kind==="Allungamento gambe"?shapeBox(source.selection.bounds,source.width,source.height,percent,feather):null;
  if(!["Allungamento gambe","Alterazione marionetta","Fluidifica"].includes(kind))throw Error("Strumento forma non valido.");
  return modal("Copia forma · "+kind,async()=>{
    let copy;
    try{
      copy=existing?source:await source.duplicate("PS Forma · "+source.title,false);
      if(!copy||(!existing&&copy.id===source.id)||app.activeDocument.id!==copy.id)throw Error("Copia non attiva.");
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
  const c=accordion(v,"Impostazioni forma",true,"settings-fold").body;
  let percent=5,feather=20,preview=()=>{};
  if(legs){
    function range(label,min,max,value,change){
      const l=el("label","range-label",label+" · "+value),i=el("input");
      i.type="range";i.min=String(min);i.max=String(max);i.value=String(value);
      i.oninput=()=>{change(Number(i.value));l.textContent=label+" · "+i.value;preview()};
      c.appendChild(l);c.appendChild(i);
    }
    range("Allungamento %",1,15,percent,n=>percent=n);
    range("Sfumatura px",0,100,feather,n=>feather=n);
  }
  c.appendChild(el("p","muted","La copia conserva i livelli originali. Il comando usa gli appunti di sistema per il livello composito."));
  if(legs)preview=attachPreview(v,()=>({percent,feather,requireSelection:true}),values=>
    shapeCopy("Allungamento gambe",values.percent,values.feather,null,true));
  c.appendChild(button(legs?"Conferma allungamento":"Prepara copia avanzata",()=>runSafe(()=>shapeCopy(t[1],percent,feather)),"primary"));
}
async function placeEffect(effect,opacity,blend,scale){
  const d=doc();
  if(!["pioggia","polvere","luce","fumo"].includes(effect)||!["Normale","Scolora"].includes(blend))throw Error("Effetto non valido.");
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
  let preview=()=>{};
  function select(label,values){c.appendChild(el("label","",label));const n=el("select");
    values.forEach(x=>{const o=el("option","",x);o.value=x;n.appendChild(o)});n.value=values[0];n.onchange=()=>preview();c.appendChild(n);return n}
  const effect=select("Effetto",["pioggia","polvere","luce"]),blend=select("Fusione",["Scolora","Normale"]);
  effect.value=t[1]==="Luce e flare"?"luce":"pioggia";
  function range(label,min,max,start){const l=el("label","range-label",label+" · "+start),i=el("input");
    i.type="range";i.min=String(min);i.max=String(max);i.value=String(start);
    i.oninput=()=>{l.textContent=label+" · "+i.value;preview()};c.appendChild(l);c.appendChild(i);return i}
  const opacity=range("Opacità %",0,100,65),scale=range("Scala %",50,150,100);
  v.appendChild(el("div","guide","L’effetto viene centrato sul documento. Sposta il livello o aggiungi una maschera per limitarlo a una zona."));
  preview=attachPreview(v,()=>({effect:effect.value,opacity:Number(opacity.value),blend:blend.value,scale:Number(scale.value)}),
    values=>placeEffect(values.effect,values.opacity,values.blend,values.scale));
  v.appendChild(button("Conferma effetto",()=>runSafe(()=>placeEffect(effect.value,Number(opacity.value),blend.value,Number(scale.value))),"primary"));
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
  const normalizeTitle=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/&/g,"").replace(/[.…]+$/g,"").trim();
  const localized=typeof menuWords==="undefined"?[]:({
    "Camera Raw":menuWords.raw,"Neural Filters":menuWords.neural,
    "Generative Fill":menuWords.contextualFill
  }[kind]||[]);
  return [...cfg.words,...localized].some(word=>normalizeTitle(word)===normalized);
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
  if(cfg.cloud)v.appendChild(el("p","muted","Alcune funzioni possono usare il cloud, richiedere accesso o consumare crediti. Controlla le opzioni Adobe prima di applicare."));
  v.appendChild(button("Prepara copia",()=>runSafe(()=>prepareAdobeCopy(kind)),"primary"));
  const card=el("div","card");v.appendChild(card);
  card.appendChild(el("h2","","Comando di menu facoltativo"));
  card.appendChild(el("p","muted","Per richiamare un comando registrato nella tua versione, inserisci l’ID ottenuto da "+guidePath(["plugins","development","recordNotifications"])+". Verifica il titolo prima dell’apertura."));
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
async function detailCopy(options,existing=false){
  const d=doc(),amount=Number(options.amount),radius=Number(options.radius),threshold=Number(options.threshold),median=Number(options.median);
  if(d.mode!==constants.DocumentMode.RGB||![constants.BitsPerChannelType.EIGHT,constants.BitsPerChannelType.SIXTEEN].includes(d.bitsPerChannel))
    throw Error("Usa un documento RGB a 8 o 16 bit.");
  if(!Number.isInteger(amount)||amount<1||amount>200||!Number.isFinite(radius)||radius<0.1||radius>10||
    !Number.isInteger(threshold)||threshold<0||threshold>50||!Number.isInteger(median)||median<0||median>3)
    throw Error("Valori dettaglio non validi.");
  return modal("Dettaglio su copia",async()=>{
    const copy=existing?d:await d.duplicate("PS Dettaglio · "+d.title,true);
    if(!copy||(!existing&&copy.id===d.id))throw Error("Copia non valida.");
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
  const c=accordion(v,"Regolazioni dettaglio",true,"settings-fold").body;
  const options={amount:80,radius:1,threshold:3,median:0};
  let preview=()=>{};
  function range(label,key,min,max,step){
    const l=el("label","range-label",label+" · "+options[key]),i=el("input");i.type="range";
    i.min=String(min);i.max=String(max);i.step=String(step);i.value=String(options[key]);
    i.oninput=()=>{options[key]=Number(i.value);l.textContent=label+" · "+i.value;preview()};c.appendChild(l);c.appendChild(i);
  }
  range("Fattore %","amount",1,200,1);range("Raggio px","radius",0.1,10,0.1);
  range("Soglia","threshold",0,50,1);range("Filtro mediana px","median",0,3,1);
  c.appendChild(el("p","muted","Mediana 0 disattiva il filtro. Valori maggiori possono ridurre il dettaglio fine."));
  preview=attachPreview(v,()=>({...options}),values=>detailCopy(values,true),true);
  v.appendChild(button("Conferma dettaglio su copia",()=>runSafe(()=>detailCopy(options)),"primary"));
  v.appendChild(el("p","muted",guidePath(["filter","noise","reduce"])));
}
function selectionRGBA(pixels,components,mask,maskComponents,depth){
  const max=depth===16?65535:255;
  if(![8,16].includes(depth)||![3,4].includes(components)||maskComponents<1||
    pixels.length%components||mask.length/maskComponents!==pixels.length/components)
    throw Error("Formato pixel o selezione non supportato.");
  const n=pixels.length/components,out=depth===16?new Uint16Array(n*4):new Uint8Array(n*4);
  const maskMax=mask instanceof Uint16Array?65535:255;
  for(let i=0;i<n;i++){
    for(let c=0;c<3;c++)out[i*4+c]=pixels[i*components+c];
    out[i*4+3]=Math.round((components===4?pixels[i*4+3]:max)*mask[i*maskComponents]/maskMax);
  }
  return out;
}
async function selectedCompositeLayer(d,name){
  const depth=rgbDepth(d),b=d.selection.bounds;
  if(!b)throw Error("Seleziona prima la zona.");
  const box={left:Math.max(0,Math.floor(b.left)),top:Math.max(0,Math.floor(b.top)),
    right:Math.min(Math.round(d.width),Math.ceil(b.right)),bottom:Math.min(Math.round(d.height),Math.ceil(b.bottom))};
  if(box.right<=box.left||box.bottom<=box.top)throw Error("Selezione fuori dal documento.");
  const layer=await d.createPixelLayer({name});
  try{
    for(let y=box.top;y<box.bottom;y+=512)for(let x=box.left;x<box.right;x+=512){
      const bounds={left:x,top:y,right:Math.min(x+512,box.right),bottom:Math.min(y+512,box.bottom)};
      const w=bounds.right-x,h=bounds.bottom-y;
      let p,m,out;
      try{
        p=await imaging.getPixels({documentID:d.id,sourceBounds:bounds,colorSpace:"RGB",componentSize:depth});
        m=await imaging.getSelection({documentID:d.id,sourceBounds:bounds});
        if(p.imageData.width!==w||p.imageData.height!==h||m.imageData.width!==w||m.imageData.height!==h)
          throw Error("Pixel mancanti nella zona. Riduci la selezione a una parte opaca.");
        const pixels=await p.imageData.getData({chunky:true,fullRange:true});
        const mask=await m.imageData.getData({chunky:true,fullRange:true});
        const data=selectionRGBA(pixels,p.imageData.components,mask,m.imageData.components,depth);
        out=await imaging.createImageDataFromBuffer(data,{width:w,height:h,components:4,colorSpace:"RGB",
          colorProfile:p.imageData.colorProfile,fullRange:true});
        await imaging.putPixels({documentID:d.id,layerID:layer.id,imageData:out,replace:false,targetBounds:{left:x,top:y}});
      }finally{if(p)p.imageData.dispose();if(m)m.imageData.dispose();if(out)out.dispose()}
    }
    return layer;
  }catch(e){try{await layer.delete()}catch(cleanupError){}throw e}
}
// Local retouching uses the user's selection and editable layers.
async function videoRetouch(kind,options){
  const d=doc(),feather=Number(options.feather),strength=Number(options.strength);
  if(!["posture","jaw","figure","eyes","light","hair"].includes(kind)||!Number.isFinite(feather)||feather<0||feather>100||
    !Number.isFinite(strength)||strength<0||strength>100)throw Error("Impostazioni non valide.");
  if(d.mode!==constants.DocumentMode.RGB)throw Error("Usa un documento RGB.");
  await requireSelection(d);
  const previous=layerIds(d);
  return modal("Tecnica locale",async()=>{
    let created=null;
    try{
      if(feather)await d.selection.feather(feather);
      const bounds=d.selection.bounds;
      if(!bounds)throw Error("La selezione è troppo piccola per la sfumatura.");
      if(kind==="eyes"||kind==="light"){
        const delta=24*(kind==="light"&&options.dark?-1:1);
        await adjustment("curves",kind==="eyes"?"PS · Luce sotto occhi":"PS · Luce locale",curve(128+delta));
        created=d.activeLayers[0];
        if(!created||previous.has(created.id))throw Error("Curva non creata.");
      }else{
        created=await selectedCompositeLayer(d,"PS · "+({posture:"Postura",jaw:"Mandibola",figure:"Figura",hair:"Peli fini"}[kind]));
        if(!created||previous.has(created.id))throw Error("Copia locale non riuscita.");
        if(d.selection.bounds)await d.selection.deselect();
        if(kind==="hair"){
          const radius=Math.max(1,Math.min(5,Math.round(Number(options.radius)||1)));
          await created.applyMedianNoise(radius);
        }else{
          await play([{_obj:"newPlacedLayer"}]);
          created=d.activeLayers[0];
        }
      }
      if(created&&!["posture","jaw","figure"].includes(kind))created.opacity=strength;
      if(d.selection.bounds)await d.selection.deselect();
      return ["posture","jaw","figure"].includes(kind)?"Livello avanzato pronto. Apri il comando indicato e conferma la trasformazione in Photoshop.":"Livello creato. Controlla bordi e texture e regola l’opacità.";
    }catch(e){
      if(created&&!previous.has(created.id))try{await created.delete()}catch(cleanupError){}
      throw e;
    }
  });
}
function renderVideoTechnique(v,t,back){
  v.appendChild(button("← Strumenti",back,"back"));
  section(v,t[1],"TECNICHE VIDEO");
  const kind=({"Postura · Marionetta":"posture","Mandibola · Altera":"jaw","Occhiaie · Luce locale":"eyes",
    "Luce drammatica":"light","Peli fini · Pelle":"hair"})[t[1]];
  const warp=kind==="posture"||kind==="jaw",polygon=kind==="light";
  const card=accordion(v,"1 · Seleziona la zona",true,"settings-fold").body;
  const tool=polygon?"polygonalLassoTool":"lassoTool";
  const help={posture:"postureSelect",jaw:"jawSelect",eyes:"eyeSelect",light:"lightSelect",hair:"hairSelect"}[kind];
  card.appendChild(el("p","muted",guideText(help)));
  card.appendChild(el("p","menu-path",guidePath(["toolbar",polygon?"polygonLasso":"lasso"])));
  card.appendChild(button(polygon?"Attiva lazo poligonale":"Attiva lazo",()=>runSafe(()=>activateSelectionTool(tool)),"secondary"));
  const settings={feather:12,strength:50,radius:1,dark:false};
  const controls=accordion(v,"2 · Regola e conferma",true,"settings-fold").body;
  let preview=()=>{};
  function range(label,key,min,max){
    const l=el("label","range-label",label+" · "+settings[key]),i=el("input");
    i.type="range";i.min=String(min);i.max=String(max);i.value=String(settings[key]);
    i.oninput=()=>{settings[key]=Number(i.value);l.textContent=label+" · "+i.value;if(!warp)preview()};
    controls.appendChild(l);controls.appendChild(i);
  }
  range("Bordo morbido px","feather",0,100);
  if(!warp)range("Opacità %","strength",0,100);
  if(kind==="hair")range("Raggio mediana px","radius",1,5);
  if(kind==="light"){
    const label=el("label","","Scurisci la zona "),c=el("input");c.type="checkbox";
    c.onchange=()=>{settings.dark=c.checked;preview()};label.appendChild(c);controls.appendChild(label);
  }
  if(warp)controls.appendChild(el("p","menu-path",guidePath(kind==="posture"?["edit","puppet"]:["edit","transformGroup","warp"])));
  if(!warp)preview=attachPreview(controls,()=>({...settings,requireSelection:true}),values=>videoRetouch(kind,values));
  controls.appendChild(button(warp?"Prepara livello avanzato":"Conferma ritocco",()=>runSafe(()=>videoRetouch(kind,{...settings})),"primary"));
  if(warp)controls.appendChild(el("p","muted",guideText("videoWarp")));
}
async function activateReelTool(id){
  const allowed=["moveTool","marqueeRectTool","lassoTool","polygonalLassoTool","paintbrushTool","spotHealingBrushTool","cloneStampTool","removeTool","eyedropperTool","zoomTool","handTool"];
  if(!allowed.includes(id))throw Error("Strumento non valido.");
  doc();
  await modal("Attiva strumento",()=>play([{_obj:"select",_target:[{_ref:id}],_options:{dialogOptions:"silent"}}]));
  return "Strumento attivato in Photoshop.";
}
async function reelDissolve(options){
  const d=doc(),opacity=Number(options.opacity);
  if(!Number.isFinite(opacity)||opacity<0||opacity>100)throw Error("Opacità non valida.");
  rgbDepth(d);await requireSelection(d);
  return modal("Prepara particelle",async()=>{
    let subject,background;
    try{
      subject=await selectedCompositeLayer(d,"PS · Particelle");
      if(d.selection.bounds)await d.selection.deselect();
      await play([{_obj:"newPlacedLayer"}]);subject=d.activeLayers[0];
      subject.blendMode=constants.BlendMode.DISSOLVE;subject.opacity=opacity;
      await play([{_obj:"make",_target:[{_ref:"contentLayer"}],using:{_obj:"contentLayer",name:"PS · Fondo nero",type:{_obj:"solidColorLayer",color:{_obj:"RGBColor",red:0,green:0,blue:0}}}}]);
      background=d.activeLayers[0];background.move(subject,constants.ElementPlacement.PLACEAFTER);
      return "Seleziona PS · Particelle e applica Scostamento inclinazione dalla Galleria sfocatura.";
    }catch(e){if(background)try{await background.delete()}catch(_){} if(subject)try{await subject.delete()}catch(_){} throw e}
  });
}
async function reelMotion(options){
  const d=doc(),angle=Number(options.angle),distance=Number(options.distance);
  if(!Number.isFinite(angle)||angle< -360||angle>360||!Number.isInteger(distance)||distance<1||distance>200)
    throw Error("Angolo o distanza non validi.");
  rgbDepth(d);await requireSelection(d);
  return modal("Sfocatura movimento",async()=>{
    let layer;
    try{
      layer=await selectedCompositeLayer(d,"PS · Movimento");
      if(d.selection.bounds)await d.selection.deselect();
      await layer.applyMotionBlur(angle,distance);
      return "Sfocatura applicata su livello separato. Controlla i bordi.";
    }catch(e){if(layer)try{await layer.delete()}catch(_){} throw e}
  });
}
async function reelCutout(){
  const source=doc();rgbDepth(source);
  return modal("Ritaglio soggetto",async()=>{
    let copy;
    try{
      copy=await source.duplicate("PS · Ritaglio · "+source.title,true);
      const base=copy.layers[0],subject=await base.duplicate();
      subject.name="PS · Soggetto";base.visible=false;
      await play([{_obj:"autoCutout",sampleAllLayers:false}]);
      if(!copy.selection.bounds)throw Error("Soggetto non rilevato.");
      await play([{_obj:"make",new:{_class:"channel"},at:{_ref:"channel",_enum:"channel",_value:"mask"},using:{_enum:"userMaskEnabled",_value:"revealSelection"}}]);
      if(copy.selection.bounds)await copy.selection.deselect();
      return "Copia con maschera pronta. Controlla i bordi in Seleziona e maschera.";
    }catch(e){if(copy)try{await copy.closeWithoutSaving()}catch(_){} throw e}
  });
}
async function reelRemove(){
  const d=doc();
  return modal("Prepara rimozione",async()=>{
    const layer=await d.createPixelLayer({name:"PS · Rimozione spalline"});
    try{await play([{_obj:"select",_target:[{_ref:"removeTool"}],_options:{dialogOptions:"silent"}}])}
    catch(e){try{await layer.delete()}catch(_){} throw e}
    return "Attiva Campiona tutti i livelli nelle opzioni di Rimuovi e dipingi a piccoli tratti.";
  });
}
async function reelLight(strength){
  const d=doc();strength=Number(strength);
  if(!Number.isFinite(strength)||strength<0||strength>100)throw Error("Intensità non valida.");
  if(d.selection.bounds)throw Error("Deseleziona prima di creare la maschera bianca.");
  return modal("Luce con maschera",async()=>{
    await adjustment("curves","PS · Luce a pennello",curve(Math.round(128-strength*.65)));
    await play([{_obj:"select",_target:[{_ref:"channel",_enum:"channel",_value:"mask"}],makeVisible:false},
      {_obj:"select",_target:[{_ref:"paintbrushTool"}],_options:{dialogOptions:"silent"}}]);
    return "Maschera selezionata. Premi D e dipingi in nero per ripristinare la luce.";
  });
}
const reelTools=[
  ["Sposta","moveTool","moveLabel"],["Selezione rettangolare","marqueeRectTool","marquee"],
  ["Lazo","lassoTool","lasso"],["Lazo poligonale","polygonalLassoTool","polygonLasso"],
  ["Pennello","paintbrushTool","brushLabel"],["Correttivo","spotHealingBrushTool","healing"],
  ["Timbro clone","cloneStampTool","cloneLabel"],["Rimuovi","removeTool","removeTool"],
  ["Contagocce","eyedropperTool","eyedropLabel"],["Zoom","zoomTool","zoomLabel"],["Mano","handTool","handLabel"]
];
function renderReelStudio(v,t,back){
  v.appendChild(button("← Strumenti",back,"back"));
  section(v,t[1],"REEL STUDIO");
  const name=t[1];
  const controls=accordion(v,"Comandi",true,"settings-fold").body;
  const activate=id=>runSafe(()=>activateReelTool(id));
  function range(label,settings,key,min,max,update=()=>{}){
    const l=el("label","range-label",label+" · "+settings[key]),i=el("input");
    i.type="range";i.min=String(min);i.max=String(max);i.value=String(settings[key]);
    i.oninput=()=>{settings[key]=Number(i.value);l.textContent=label+" · "+i.value;update()};
    controls.appendChild(l);controls.appendChild(i);
  }
  if(name==="Tavolozza strumenti"){
    const input=el("input");input.type="search";input.placeholder="Cerca uno strumento";controls.appendChild(input);
    const list=el("div");controls.appendChild(list);
    function draw(){list.innerHTML="";const q=String(input.value||"").toLowerCase();
      reelTools.filter(([label,,key])=>(label+" "+guidePath([key])).toLowerCase().includes(q)).forEach(([label,id,key])=>{
        const ico=({moveTool:"tools",marqueeRectTool:"marquee",lassoTool:"lasso",polygonalLassoTool:"lasso",
          paintbrushTool:"beauty",spotHealingBrushTool:"beauty",cloneStampTool:"layers",removeTool:"tools",
          eyedropperTool:"color",zoomTool:"search",handTool:"tools"})[id];
        list.appendChild(iconButton(guidePath([key]),ico,()=>activate(id),"secondary"));
      });
    }input.oninput=draw;draw();return;
  }
  if(name==="Ritaglio · Sfondo"){
    controls.appendChild(button("Crea copia con maschera",()=>runSafe(reelCutout),"primary"));return;
  }
  if(name==="Spalline · Rimozione"){
    controls.appendChild(button("Prepara livello e attiva Rimuovi",()=>runSafe(reelRemove),"primary"));return;
  }
  if(name==="Luce · Pennello e maschera"){
    const settings={strength:35};range("Intensità %",settings,"strength",0,100);
    controls.appendChild(button("Crea curva e attiva pennello",()=>runSafe(()=>reelLight(settings.strength)),"primary"));return;
  }
  if(name==="Fumo · Compositing"){
    const settings={opacity:65,scale:100};let preview=()=>{};
    range("Opacità %",settings,"opacity",0,100,()=>preview());
    range("Scala %",settings,"scale",50,150,()=>preview());
    const build=s=>placeEffect("fumo",s.opacity,"Scolora",s.scale);
    preview=attachPreview(controls,()=>({...settings}),build,true);
    controls.appendChild(button("Inserisci fumo",()=>runSafe(()=>build(settings)),"primary"));return;
  }
  controls.appendChild(button(guidePath(["toolbar","lasso"]),()=>activate("lassoTool"),"secondary"));
  if(name==="Figura · Altera"){
    controls.appendChild(button("Prepara livello avanzato",()=>runSafe(()=>videoRetouch("figure",{feather:8,strength:100})),"primary"));
    controls.appendChild(el("p","menu-path",guidePath(["edit","transformGroup","warp"])));return;
  }
  if(name==="Dissolvi · Particelle"){
    const settings={opacity:100};let preview=()=>{};
    controls.appendChild(button(guidePath(["select","subject"]),()=>runSafe(async()=>{
      doc();await modal("Seleziona soggetto",()=>play([{_obj:"autoCutout",sampleAllLayers:true}]));return "Controlla la selezione del soggetto.";
    }),"secondary"));
    range("Opacità %",settings,"opacity",0,100,()=>preview());
    const build=s=>reelDissolve(s);
    preview=attachPreview(controls,()=>({...settings,requireSelection:true}),build,true);
    controls.appendChild(button("Prepara particelle",()=>runSafe(()=>build(settings)),"primary"));
    controls.appendChild(el("p","menu-path",guidePath(["filter","blurGallery","tiltShift"])));return;
  }
  if(name==="Sfocatura · Movimento"){
    const settings={angle:90,distance:45};let preview=()=>{};
    range("Angolo °",settings,"angle",-180,180,()=>preview());
    range("Distanza px",settings,"distance",1,200,()=>preview());
    preview=attachPreview(controls,()=>({...settings,requireSelection:true}),reelMotion,true);
    controls.appendChild(button("Conferma sfocatura",()=>runSafe(()=>reelMotion(settings)),"primary"));
  }
}

function renderTool(v,t){
  const previous=activeGuideTool;activeGuideTool=t;
  try{return renderToolContent(v,t)}finally{activeGuideTool=previous}
}
function renderToolContent(v,t){
  if(t[0]==="Reel studio"){renderReelStudio(v,t,()=>{chosen=null;render()});return}
  if(t[0]==="Tecniche video"){renderVideoTechnique(v,t,()=>{chosen=null;render()});return}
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
  appendActionGuide(v,t[1]);
  if(guided.includes(t[3]))return;
  const settings={};let preview=()=>{};
  if(["brightness","curves","hue","masked","teeth"].includes(t[3])){
    const c=el("div","card");c.appendChild(el("h2","","Regolazioni"));
    function slider(label,min,max,start,key){
      const l=el("label","",label+" · "+start);c.appendChild(l);
      const input=el("input");input.type="range";input.min=String(min);input.max=String(max);input.value=String(start);
      settings[key]=start;input.oninput=()=>{settings[key]=Number(input.value);l.textContent=label+" · "+input.value;preview()};c.appendChild(input);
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
    slider.oninput=()=>{settings.radius=Number(slider.value);label.textContent="Sfocatura · "+slider.value+" px";preview()};
    c.appendChild(label);c.appendChild(slider);v.appendChild(c);
  }
  if(t[3]==="effect"){
    const c=el("div","card");c.appendChild(el("label","","Risorsa locale"));
    const select=el("select");
    (t[1]==="Luce e flare"?["luce"]:["pioggia","polvere"]).forEach(x=>select.appendChild(el("option","",x)));
    settings.effect=select.value|| (t[1]==="Luce e flare"?"luce":"pioggia");
    select.onchange=()=>settings.effect=select.value;c.appendChild(select);v.appendChild(c);
  }
  if(["brightness","hue","frequency","shadow"].includes(t[3])){
    preview=attachPreview(v,()=>({...settings,requireSelection:t[3]==="shadow"}),values=>{
      if(t[3]==="frequency")return frequencyCopy(doc(),values.radius||8,true);
      return perform(t,values);
    },t[3]==="frequency");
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
  return withFlowGroup(name,async()=>{
    const d=doc();
    await modal("Prepara "+name,async()=>{
      for(const item of flows[name].filter(x=>x!=="Export"))
        await d.createPixelLayer({name:"PS · "+item});
    });
    return "Livelli vuoti inseriti nel gruppo "+name+".";
  });
}
async function frequencyCopy(source,radius,existing=false){
  if(source.selection.bounds)throw Error("Deseleziona tutto prima di separare le frequenze.");
  if(source.mode!==constants.DocumentMode.RGB)throw Error("Usa un documento RGB.");
  const depth=source.bitsPerChannel===constants.BitsPerChannelType.EIGHT?8:
    source.bitsPerChannel===constants.BitsPerChannelType.SIXTEEN?16:0;
  if(!depth)throw Error("Sono supportati documenti RGB a 8 o 16 bit.");
  return modal("Separazione frequenze su copia",async()=>{
    let copy;
    try{
      copy=existing?source:await source.duplicate("PS frequenze · "+source.title,true);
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
  return withFlowGroup(name,async()=>{
    await perform(["Colore","Color grading","", "curves"],p);
    if(p.dodge)await perform(["Pelle","Dodge & Burn","", "dodge"]);
    return "Base applicata nel gruppo "+name+". Verifica colore e maschere.";
  });
}
async function productCopy(background,flowName=null){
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
      if(flowName){
        if(!Object.prototype.hasOwnProperty.call(flows,flowName))throw Error("Flusso non valido.");
        const group=await copy.createLayerGroup({name:"PS · "+flowName,fromLayers:[cutout,fill]});
        if(!group||group.id==null)throw Error("Gruppo catalogo non creato.");
        activeFlowGroup={docId:copy.id,groupId:group.id,name:flowName};
      }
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
  try{
    if(previewSession&&app.documents.length&&![previewSession.sourceId,previewSession.previewId].includes(app.activeDocument.id))
      throw Error("È attivo un altro documento. Annulla l’anteprima e seleziona la foto da modificare.");
    const sourceId=previewSession&&previewSession.sourceId;
    if(sourceId&&!Array.from(app.documents).some(d=>d.id===sourceId))
      throw Error("Il documento originale non è più aperto. Annulla l’anteprima.");
    await discardPreview();
    if(sourceId&&(!app.documents.length||app.activeDocument.id!==sourceId))
      throw Error("Seleziona il documento originale prima di confermare.");
    const d=app.documents.length?app.activeDocument:null,group=d?currentFlowGroup(d):null;
    const previous=group?layerIds(d):null;
    let msg;
    try{msg=await fn()}finally{
      if(group&&currentFlowGroup(d)?.id===group.id)await collectFlowLayers(d,group,previous);
    }
    status(msg||"Operazione completata. Verifica il risultato in Photoshop.");}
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
        if(!["pioggia","polvere","luce","fumo"].includes(effect))throw Error("Risorsa non valida.");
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
  if(!d.selection.bounds)throw Error("Seleziona prima l’area in Photoshop con il lazo o "+guidePath(["refine"])+ ".");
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
  const c=accordion(v,"Risorsa e regolazioni",true,"settings-fold").body;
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
const languageToggle=document.getElementById("languageToggle"),languageSettings=document.getElementById("languageSettings");
if(languageToggle&&languageSettings)languageToggle.onclick=()=>{
  const open=languageToggle.getAttribute("aria-expanded")!=="true";
  languageToggle.setAttribute("aria-expanded",String(open));languageSettings.style.display=open?"block":"none";
};
const guideSelect=document.getElementById("guideLanguage");
if(guideSelect){
  guideSelect.value=guidePreference;
  guideSelect.onchange=async()=>{await saveGuideLanguage(guideSelect.value);render()};
}
const endFlow=document.getElementById("endFlow");
if(endFlow)endFlow.onclick=()=>{activeFlowGroup=null;refresh();status("Gruppo terminato. I livelli restano in Photoshop.")};
$("scrollTop").onclick=()=>{$("panelScroll").scrollTop=0};
$("refresh").onclick=()=>{if(page==="Export"&&!busy)render();else refresh();status("Documento aggiornato.")};
render();

Promise.all([loadPresets(),loadGuideLanguage()]).then(()=>{
  if(guideSelect)guideSelect.value=guidePreference;
  if(!busy)render();
});
require("uxp").entrypoints.setup({panels:{photoStudio:{show(){refresh()}}}});
