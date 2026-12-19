# Photo Studio Assistant
## Obiettivo
Pannello UXP per Photoshop dedicato alla postproduzione fotografica. Interfaccia italiana, operazioni reversibili, automazioni combinabili e guida contestuale. Il mockup HTML illustra l’esperienza e non modifica fotografie.

## Architettura
- Plugin UXP con manifest, pannello HTML/CSS/JavaScript e servizi separati per livelli, selezioni, analisi, azioni ed esportazione.
- Photoshop DOM come prima scelta, batchPlay per comandi verificati, executeAsModal per modifiche. Registrare e verificare descrittori sulla versione supportata.
- Preset versionati in JSON, salvataggio locale delle preferenze e registro operazioni. Nessun caricamento di foto su servizi esterni senza scelta esplicita.
- Per ogni operazione definire prerequisiti, livello di automazione, parametri, risultato, guida, gestione errori e annullamento ove disponibile.
- Originale conservato, livelli di regolazione e maschere ove supportati. Per filtri incompatibili con oggetti avanzati usare una copia separata.

## Moduli
| Modulo | Funzioni | Automazione prevista |
|---|---|---|
| Studio | Gruppi, maschere, fusione, FX, organizzazione | Creazione automatica; workspace salvato da Photoshop |
| Sviluppo | Camera Raw, esposizione, luci, ombre, bianco, vignetta | Regolazioni native dove accessibili; Camera Raw guidato |
| Colore | Curve RGB, grading ombre/mezzitoni/luci, preset, ICC | Livelli regolabili; valutazione visiva |
| Pelle | Analisi indicativa di luminosità, dominanti, texture e riflessi; Dodge & Burn, frequenze | Campionamento locale e maschera verificabile; livelli preparati |
| Beauty | Capelli, occhi, denti, labbra, trucco, unghie e smalto | Maschere da selezione verificata; colore e intensità regolabili |
| Forma | Marionetta, Fluidifica, allungamento gambe e figura | Copia protetta e apertura guidata degli strumenti; punti scelti dall’utente |
| Pulizia | Rimuovi, correttivo, toppa, clone | Livello dedicato e istruzioni; pennellate manuali quando necessarie |
| Geometria | Prospettiva, altera, fuoco prospettico | Preparazione e intervento guidato |
| Prodotto | Seleziona soggetto, maschera, bianco/grigio, ombra | Scontorno assistito, ombra regolabile da verificare |
| Effetti | Pioggia, polvere, nebbia, fumo, luce, flare, bokeh | Risorse originali o con licenza, livelli e maschere; pennelli da selezionare |
| Dettaglio | Nitidezza, rumore, sfocatura, recupero | Analisi indicativa, filtri su copia; nessun recupero garantito di fuoco assente |
| Innovazione | Neural Filters, Harmonize, Rimuovi, Generative Fill/Expand, Upscale | Disponibilità per versione e account; accesso guidato se API non verificata |
| Export | JPEG, PNG, TIFF, dimensioni, ICC, social, nomi, cartelle, batch | Esportazione su copie, conversione profilo verificata e registro errori |

## Flussi
Ritratto naturale, beauty, moda, glamour, lingerie, nude art, matrimonio, eventi, studio, esterni, e-commerce, food e still life. I preset suggeriscono una sequenza modificabile. Per interventi sulle proporzioni e sul volto richiedere verifica esplicita prima di applicare.

## Esperienza guidata
Ogni scheda mostra informazioni, prerequisiti, modalità automatica/guidata/manuale, istruzioni passo per passo, controlli, risultato e recupero. Se un comando non è disponibile mostra il motivo e la procedura manuale. Un confronto prima/dopo può usare la visibilità del gruppo creato. Annullamento tramite cronologia quando disponibile o rimozione dei livelli creati, indicando i limiti.

## Rischi e verifiche
Il supporto UXP dei filtri e dei comandi interattivi varia. Verificare su Photoshop reale prima di promettere esecuzione diretta. Identificazione automatica affidabile di capelli, labbra e unghie può richiedere un modello dedicato o selezione manuale. Evitare soglie universali del colore della pelle. Effetti generativi possono consumare crediti e inviare dati al cloud. Risorse di terzi richiedono licenze compatibili. Testare RGB 8/16 bit, profili, immagini grandi, annullamento e documenti senza livelli raster.

## Riferimenti
- https://developer.adobe.com/photoshop/uxp/ps_reference/
- https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/imaging
- https://helpx.adobe.com/photoshop/desktop/whats-new/photoshop-on-desktop-release-notes.html
- https://retouch4.me/retouch4mepanel
- https://www.remove.bg/i/photoshop-plugin.class
- https://exchange.adobe.com/apps/cc/0a4bb5cd/web-sharp-pro-panel-by-greg-benz
