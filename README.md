# Photo Studio Assistant · 0.13.0

Prima implementazione UXP per Photoshop desktop, in italiano. Il pannello è in `uxp/`. Il file `mockup.html` resta una simulazione indipendente del progetto grafico.

## Installazione sperimentale

Il file `releases/PhotoStudioAssistant-0.13.0.ccx` contiene il plugin per installazione locale. Aprilo con Creative Cloud Desktop e verifica che compaia nel menu Plugin di Photoshop. Prova prima su una copia di una foto.

Il CCX è stato confezionato localmente come archivio con manifest alla radice. La struttura ZIP è stata verificata, l’installazione tramite Creative Cloud non è stata collaudata. Adobe raccomanda UXP Developer Tool per il confezionamento ufficiale. Il comando è **Package** dal menu del plugin.

## Caricamento di sviluppo

1. Installa e apri Adobe UXP Developer Tool tramite Creative Cloud, se non è già presente.
2. In Photoshop abilita le opzioni per sviluppatori richieste dal tool. Apri una copia di una foto RGB di prova.
3. In UXP Developer Tool scegli **Add Plugin** e seleziona `uxp/manifest.json`.
4. Dal menu del plugin scegli **Load**. Apri Photo Studio Assistant dal menu Plugin di Photoshop.

Versione minima dichiarata Photoshop 25.0, per l’accesso ai limiti della selezione. Il caricamento effettivo va verificato nell’applicazione. Per un nuovo confezionamento tramite Adobe usa la funzione Package di UXP Developer Tool dopo i test.

## Cosa contiene

- Flussi con preparazione di gruppi e livelli, basi colore automatiche e copia catalogo con fondale bianco o grigio.
- Creazione di livelli e gruppi, regolazioni di luminosità, curve RGB e tonalità.
- Dodge & Burn con curve e maschere, vignetta su maschera.
- Separazione frequenze su copia RGB a 8 o 16 bit, con raggio regolabile e livelli tono e texture. Richiede un documento opaco e nessuna selezione attiva.
- Ombra di contatto su una selezione nella zona di appoggio, su livello separato con sfocatura regolabile.
- Selezione soggetto e creazione maschera, da verificare sui livelli compatibili.
- Beauty Studio con selezione manuale o assistita da campioni di colore per capelli, labbra, unghie, occhi e denti.
- Analisi indicativa di luminosità, estremi RGB e colore medio di una selezione di pelle. Non identifica automaticamente la pelle e non fornisce valutazioni cliniche.
- Overlay originali locali di pioggia, polvere e luce.
- Export delle copie dei documenti aperti in JPEG, PNG e TIFF, con lato lungo, profilo, suffisso e gestione collisioni. TIFF usa un descrittore Action Manager sperimentale.
- Guide per Camera Raw, Fluidifica, Marionetta, gambe, prospettiva, filtri neurali e strumenti generativi.

## Limiti attuali

Le operazioni UXP sono implementate a livello di codice e richiedono test dentro Photoshop. Le guide richiedono intervento manuale dove manca un’automazione verificata. I flussi preparano livelli vuoti, poi si applicano le singole regolazioni. Il riconoscimento automatico di capelli, labbra e unghie, l’allungamento automatico e l’analisi avanzata della texture restano da sviluppare. I pennelli ABR non sono inclusi. Nessun servizio cloud è integrato.

Usare copie di prova, soprattutto per maschere, descrittori e salvataggi TIFF. In caso di errore controllare la cronologia e il pannello Livelli. La preparazione di più livelli può lasciare risultati parziali se un comando fallisce. In export un file incompleto può restare nella cartella dopo un errore di salvataggio.

## Risorse e riferimenti

- [Esempi ufficiali Adobe UXP, licenza MIT](https://github.com/AdobeDocs/uxp-photoshop-plugin-samples)
- [Esempio Adobe per filtri neurali](https://github.com/AdobeDocs/uxp-photoshop-plugin-samples/tree/main/neural-filter-sample)
- [API Photoshop](https://developer.adobe.com/photoshop/uxp/ps_reference/)
- [Imaging API](https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/imaging)
- [BatchPlay](https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/batchplay)
- [Manifest v5](https://developer.adobe.com/photoshop/uxp/2022/guides/uxp-guide/uxp-misc/manifest-v5/)
- [Primo plugin e caricamento](https://developer.adobe.com/photoshop/uxp/2022/guides/getting-started/creating-your-first-plugin/)

Gli overlay in `uxp/assets/` sono generati localmente dal codice originale in `tools/generate-effects.swift`. Nessuna fotografia o risorsa commerciale di terzi è inclusa. Per rigenerarli su macOS eseguire `swift tools/generate-effects.swift` dalla cartella del progetto.

## Verifiche

`node --check uxp/index.js` controlla la sintassi JavaScript. I test statici non sostituiscono il collaudo UXP. Verificare su fotografie di prova selezioni, maschere, tonalità, undo, profili incorporati, dimensioni e collisioni dei nomi.

## Collaudo eseguito

In Photoshop 2027 sono stati eseguiti script UXP sui soli documenti sintetici creati per il test. Le chiamate per livelli, gruppi, curve, tonalità, vignettatura, Dodge & Burn e regolazioni su selezione hanno restituito esito positivo. Il flusso catalogo è stato verificato con una selezione rettangolare di prova al posto del riconoscimento automatico del soggetto. Il campionamento RGB della selezione ha restituito i valori attesi su una superficie bianca.

JPEG, PNG e TIFF sono stati salvati su copie temporanee, con ridimensionamento e conversione sRGB. Il TIFF è stato verificato senza finestra di opzioni dopo la correzione del descrittore.

Restano da verificare il caricamento del pannello UXP, l’installazione del CCX e il riconoscimento del soggetto su fotografie reali. I test su script non verificano il rendering dell’interfaccia del pannello. Sono rimasti aperti documenti sintetici di diagnostica in Photoshop.

Gli script riproducibili sono in `diagnostics/`. Si possono eseguire da File > Script > Sfoglia. Creano documenti nuovi e li lasciano aperti. Il test export scrive file nella cartella temporanea UXP.

### Verifica frequenze e ombra

In Photoshop 2027, su gradienti sintetici RGB a 8 e 16 bit, la ricostruzione ha mostrato un errore medio rispettivamente di 0,02 e 0,05 unità sui valori interi restituiti dall’API, con massimi 1 e 2. La creazione dell’ombra è riuscita in entrambi i test. Questi risultati non misurano la qualità su fotografie reali. Lo script è in `diagnostics/Verifica-Frequenze.psjs`.

### Layout 0.4.0

Il contenuto è racchiuso in un’area scorrevole che segue le dimensioni del pannello. Per ingrandire il pannello flottante trascina il bordo o l’angolo inferiore destro in Photoshop. Le dimensioni iniziali sono suggerite nel manifest e dipendono dall’applicazione. Adobe UXP non permette al plugin di ridimensionare direttamente la finestra. Il pulsante Torna in alto è disponibile in fondo al pannello. Lo scorrimento va ancora verificato nel pannello UXP dentro Photoshop.

[Riferimento Adobe sul ridimensionamento UXP](https://developer.adobe.com/uxp/migration-center/uxp-for-cep-devs/technical-migration-guide/)

## Interfaccia 0.4.0

Nuova navigazione a quattro sezioni, griglia dei flussi, libreria compatta con ricerca e sezione Colore. Lo scorrimento resta attivo. Consulta `GUI-SCOUTING.md` per i riferimenti di mercato e `preview/PhotoStudio-anteprima.html` per l’anteprima interattiva senza Photoshop. I test statici passano. Il layout aggiornato richiede ancora verifica nel runtime UXP di Photoshop.

## Layout 0.4.1

Icone da 14–16 px e flussi in elenco verticale con nomi completi. Il manifest richiede una finestra flottante di 320 × 1000 px e lascia libero il ridimensionamento. Photoshop può ignorare la dimensione preferita o ripristinare quella salvata nell’area di lavoro. Trascina i bordi per allargare o stringere il pannello. Il contenuto segue la larghezza e scorre verticalmente. La resa UXP va verificata in Photoshop.

## Ridimensionamento 0.4.2

Il manifest dichiara un intervallo preferito da 180 × 120 a 2400 × 2400 px. La dimensione iniziale suggerita è 320 × 900 px. Photoshop può conservare la disposizione dell’area di lavoro. UXP non dispone di un comando per massimizzare la finestra o adattarla automaticamente allo schermo.

Per occupare l’altezza disponibile, trascina la scheda Photo Studio Assistant verso il bordo destro di Photoshop. Rilascia quando compare la linea blu verticale lungo il bordo, creando una colonna agganciata. Trascina il separatore della colonna per regolarne la larghezza. Puoi salvare l’area di lavoro dal menu Finestra > Area di lavoro. Se il pannello resta flottante, trascina i bordi o gli angoli della finestra.

[Documentazione Adobe sulle dimensioni UXP](https://developer.adobe.com/uxp/guides/explanation/concepts/manifest/)

## Nomi 0.4.3

Le righe mostrano il nome su una linea dedicata. Le guide riportano “Guida Photoshop” sotto il nome. Il pulsante di esecuzione è separato dal titolo. Il testo può andare a capo nei pannelli stretti.

## Color Studio e analisi pelle · 0.5.0

La scheda Colore offre cinque look, intensità e bilanciamento caldo/freddo per ombre, mezzitoni e luci. Applica grading crea un livello Curve. Il confronto mostra o nasconde l’ultimo livello creato nella sessione sul documento attivo. Deselezionare prima di applicare il grading globale.

In Strumenti > Pelle e beauty > Analisi pelle, selezionare un campione con il lazo. Il pannello mostra istogramma, RGB medio, scarti dei canali, percentili, valori estremi e differenza locale media. Il campione viene ridotto a un massimo di 256 px per lato. Le misure dipendono da profilo, selezione e risoluzione e non identificano la pelle né misurano direttamente i pori. I controlli B/N, contrasto e saturazione creano livelli modificabili sull’intera immagine. Deselezionare prima di usarli e nasconderli prima dell’export.

Verifiche locali con `node tests/studio.js` e `node tests/smoke.js`. Lo script `diagnostics/Verifica-Color-Skin.psjs` prepara un documento sintetico e verifica analisi, creazione curve e visibilità. Il test UXP nel pannello e su fotografie reali resta da eseguire.

## Collaudo Photoshop 2027 · 0.5.1

Gli script hanno verificato in Photoshop campionamento RGB, curve, visibilità del grading e creazione dei controlli B/N, contrasto e saturazione su documenti sintetici a 8 e 16 bit. Il test a 16 bit riusa una copia del documento sintetico creato da `Verifica-Frequenze.psjs`, dopo errori del sistema durante la creazione o conversione di nuovi documenti a 16 bit. Per riprodurlo eseguire prima quello script. Il pannello UXP e fotografie reali richiedono ancora verifica visiva. Il risultato pelle ora indica che il campione è stato misurato al momento dell’analisi.

## Correzione 0.5.2

La lettura dell’analisi usa la profondità nativa RGB a 8 o 16 bit. Le prove su Photoshop 2027 sono documentate in `COLLAUDO-0.5.2.md`. Lo script `diagnostics/Verifica-Foto-Copia.psjs` crea una copia della fotografia attiva e vi applica i controlli di prova. Il campione geometrico non individua automaticamente la pelle.

## Beauty Studio · 0.6.0

In Strumenti > Pelle e beauty > Beauty Studio scegliere il trattamento. Su una copia della foto delimitare una zona rettangolare, ricordarla e selezionare piccoli campioni del colore desiderato dentro la zona. Regolare tolleranza e morbidezza, creare la selezione e controllarla in Photoshop prima di applicare il livello Tonalità/Saturazione. È possibile usare anche una selezione manuale.

La selezione confronta i colori dei campioni e non riconosce semanticamente capelli, occhi o altre parti. Colori simili dentro la zona possono essere inclusi. Correggere la maschera quando necessario. Il flusso assistito richiede RGB a 8 o 16 bit, una zona fino a 4 milioni di pixel e campioni fino a 262.144 pixel ciascuno.

Test locali con `node tests/beauty.js`, `node tests/studio.js` e `node tests/smoke.js`. Esiti e limiti delle prove Photoshop in `COLLAUDO-0.6.0.md`.

## Preset personali · 0.7.0

Color Studio, Beauty Studio ed Export includono una sezione Preset personali. Assegna un nome e salva le impostazioni. Seleziona un preset per caricarlo o conferma la sua eliminazione. Il caricamento aggiorna i controlli senza modificare la foto. Per Beauty occorre creare nuovamente la selezione sul documento.

L’archivio JSON è nella cartella dati del plugin UXP. Sono ammessi fino a 50 preset complessivi, con nomi univoci per categoria. La persistenza nel pannello Photoshop richiede collaudo sul dispositivo. L’anteprima HTML usa la memoria locale del browser.

Verifiche locali con `node tests/presets.js`, `node tests/beauty.js`, `node tests/studio.js` e `node tests/smoke.js`.

## Shape Studio · 0.8.0

In Strumenti > Forma e pulizia apri Allungamento gambe. Delimita con una selezione rettangolare la zona da trasformare, imposta percentuale e sfumatura e crea la copia. Il livello composito viene allineato e scalato verticalmente. Controlla bordi, sfondo e proporzioni, poi rifinisci con una maschera se necessario. La tecnica può produrre sovrapposizioni visibili e non identifica automaticamente le gambe.

Alterazione marionetta e Fluidifica preparano una copia con un livello composito avanzato. Apri il comando indicato nel menu Photoshop per completare l’intervento. Le operazioni usano gli appunti di sistema e possono sostituirne il contenuto.

Test locali con `node tests/shape.js`. Il collaudo Photoshop su documento sintetico è descritto in `COLLAUDO-0.8.0.md`.

## Effect Studio e Batch Export · 0.9.0

In Strumenti > Effetti inserisci pioggia, polvere o luce su un livello separato. Regola opacità, scala e fusione. Il livello può essere spostato e mascherato in Photoshop.

In Export scegli i documenti aperti, le impostazioni principali e le eventuali varianti social JPEG sRGB. Le dimensioni social indicano il lato lungo e mantengono le proporzioni. I nomi già presenti ricevono un numero progressivo. Il pulsante di interruzione ferma la coda dopo il file corrente. L’esito resta nel pannello durante la sessione.

Un errore di salvataggio può lasciare un file incompleto nella cartella. Controlla gli errori riportati prima di consegnare i file. I preset Export salvano le impostazioni principali. Le varianti social si selezionano per ogni batch.

Test con `node tests/batch.js` e `diagnostics/Verifica-Batch-Effetti.psjs`. Esiti in `COLLAUDO-0.9.0.md`.

## Adobe e Detail Studio · 0.10.0

In Strumenti > Adobe prepara una copia per Camera Raw, Neural Filters, Generative Fill, Harmonize o Upscale. Segui il percorso indicato nel menu Photoshop. Per Generative Fill seleziona prima l’area. Camera Raw prepara un livello avanzato, Neural Filters un livello pixel. La preparazione dei livelli può usare gli appunti di sistema.

Il richiamo diretto è facoltativo. Registra le notifiche azione da Plugin > Sviluppo in Photoshop, recupera il commandID e inseriscilo nella scheda. Il pannello verifica titolo e disponibilità prima di invocarlo sulla copia preparata. L’ID vale per la sessione. Le funzioni generative possono richiedere Internet, accesso e crediti. Il richiamo diretto delle singole funzioni Adobe richiede verifica nella propria versione.

In Strumenti > Dettaglio crea una copia con livello di nitidezza regolabile e filtro mediana facoltativo. Per la riduzione rumore avanzata segui il filtro nativo Photoshop. La nitidezza non recupera dettagli assenti per forte fuori fuoco.

Test locali con `node tests/adobe.js`. Vedi `COLLAUDO-0.10.0.md`. Riferimento API per i comandi menu https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/photoshopcore

## Selezione assistita e ambiti modali · 0.10.1

Il pannello attiva Selezione rettangolare e Lazo dai pulsanti con icona.
Disegna la zona, memorizza l’area, seleziona piccoli campioni e calcola la selezione.
Controlla i bordi con Seleziona e maschera prima di applicare.

Lettura dei pixel, campionamento, analisi pelle e creazione della selezione
vengono eseguiti in un ambito modale Photoshop. Anche la lettura del livello
per l’ombra di contatto è protetta. Consulta [Adobe Execute as Modal](https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/executeasmodal).

Per i controlli locali esegui `node tests/modal.js`.
Il test simula le restrizioni modali dell’API.
Il pannello aggiornato richiede l’installazione del nuovo CCX.

## Batch Export · 0.11.0

Il pannello mostra l’avanzamento e l’esito di ogni file. Dopo un errore puoi
premere **Riprova solo i file falliti** nella stessa sessione. I nomi già presenti
nella cartella vengono evitati. L’interruzione avviene tra due file.

Per verificare il pacchetto locale esegui `python3 tools/verify-release.py`
dopo `python3 tools/package.py`. I test simulati sono in `tests/`.


## Collaudo e GUI · 0.11.1

Vedi [COLLAUDO-0.11.1.md](COLLAUDO-0.11.1.md) per gli esiti in Photoshop
e i limiti delle verifiche. La navigazione e i messaggi restano fuori
dall’area scorrevole. Per rigenerare l’anteprima simulata esegui
`python3 tools/build-gui-preview.py`.
Per rigenerare il test Photoshop esegui `node tools/build-integration-test.js`.
Lo script si trova in `diagnostics/Verifica-Integrazione.psjs`.

## Correzione GUI · 0.11.2

Intestazione e schede su aree separate. Vedi [collaudo](COLLAUDO-0.11.2.md).

## Guide nella lingua di Photoshop · 0.12.0

Il pannello rileva la lingua dell’interfaccia tramite `uxp.host.uiLocale`. Le guide mostrano i passaggi e i percorsi dei menu in italiano, inglese, francese, tedesco, spagnolo e portoghese. Il nome della lingua compare nella scheda della guida. Per altre lingue o se il dato non è disponibile viene usato l’inglese. I controlli del pannello restano in italiano.

I percorsi sono indicativi e possono variare con versione, sistema operativo e disponibilità delle funzioni. Le funzioni Adobe generative possono richiedere connessione e crediti. I test delle lingue sono simulati, la verifica dei nomi effettivi richiede Photoshop nelle rispettive lingue.

Riferimenti Adobe: [host UXP](https://developer.adobe.com/photoshop/uxp/2022/uxp-api/reference-js/modules/uxp/host-information/host) e [Photoshop Core](https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/photoshopcore).

## Anteprima dei cursori · 0.13.0

Aggiorna pannello rilegge nome e dimensioni del documento attivo. Spostando i cursori di colore, Beauty, dettaglio, effetti, forma e degli strumenti compatibili viene creata una scheda temporanea PS Anteprima. I risultati si aggiornano dopo una breve pausa. Conferma chiude l’anteprima ed esegue l’operazione normale. Annulla chiude la copia senza salvarla.

Per la selezione Beauty, memorizza l’area e aggiungi campioni prima di regolare tolleranza e bordo. La selezione di anteprima appare nella copia. Conferma selezione la calcola sul documento originale. Se Photoshop non conserva una selezione nella copia, il pannello segnala il limite e permette la conferma diretta.

Le copie grandi possono richiedere tempo e memoria. Il comportamento di duplicazione, selezione e attivazione delle schede va verificato in Photoshop.

## Gruppi, lingua e schede · 0.14.0

Applica la base automatica o prepara il gruppo da un flusso. Il gruppo prende il nome del flusso e i nuovi livelli delle operazioni successive sullo stesso documento vengono raccolti nel gruppo attivo. Termina dal pannello per interrompere il raggruppamento. Le operazioni che creano un documento separato mantengono il proprio risultato nella nuova scheda.

Le spiegazioni usano la lingua scelta in **Lingua delle spiegazioni**, con selezione automatica dalla locale del runtime di sistema e ripiego italiano. I percorsi e i nomi degli strumenti Photoshop seguono la lingua comunicata da UXP. Per lingue Photoshop non supportate viene usato l’inglese. La lingua delle spiegazioni è salvata nelle preferenze del plugin.

Le schede dei flussi, delle categorie, delle guide e delle principali regolazioni si aprono e chiudono. In Beauty attiva la selezione rettangolare, trascina attorno alla zona e premi **Salva zona**. Attiva il lazo, traccia una piccola selezione su un colore interno alla zona e premi **Preleva colore**. Ripeti per altre tonalità, controlla l’anteprima e conferma la selezione.

## Tecniche video · 0.15.0

La categoria **Tecniche video** raccoglie cinque strumenti guidati.

- Postura e mandibola preparano una copia locale come oggetto avanzato. Usa Marionetta o Altera nel menu indicato e conferma in Photoshop.
- Occhiaie e luce drammatica creano curve locali con maschera. Per la luce usa il lazo poligonale e scegli se schiarire o scurire.
- Peli fini attenua dettagli sottili con una mediana su un livello separato. Usa un raggio basso e verifica la texture al 100%. Per peli isolati è disponibile il correttivo nella libreria.

La selezione è manuale. Occhi, luce e peli dispongono di anteprima su copia temporanea. Le tecniche sono interpretazioni degli obiettivi mostrati nei reel e possono differire dai passaggi esatti dei loro autori.

Riferimenti visivi forniti dall’utente: [postura](https://www.instagram.com/reel/Dd5-KQPpbO5/), [occhi](https://www.instagram.com/reel/DeKkw2wR0wX/), [luce](https://www.instagram.com/reel/DfqBtL_x-9t/), [peli](https://www.instagram.com/reel/DfZBUoChM0h/), [mandibola](https://www.instagram.com/reel/Dg76zLlN5cw/).

## 0.16.0 · Reel Studio

Il gruppo **Reel studio** nella libreria contiene otto percorsi guidati. Dissolvi prepara soggetto e fondo nero, poi il filtro Scostamento inclinazione si applica dal menu di Photoshop. Sfocatura movimento offre angolo, distanza e anteprima. Figura prepara una copia avanzata da deformare. Ritaglio crea un documento separato con maschera. Fumo inserisce una texture originale regolabile. Spalline prepara un livello vuoto per Rimuovi. Luce prepara una curva con maschera da dipingere. La tavolozza attiva gli strumenti cercati.

Le tecniche sono interpretazioni dei reel pubblici. Per movimento e figura l’effetto preciso è stato dedotto dalle immagini disponibili. I comandi e la resa richiedono collaudo in Photoshop. Il pacchetto CCX è confezionato localmente e va verificato nell’applicazione.
