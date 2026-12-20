# Roadmap indicativa
Stima orientativa per uno sviluppatore UXP esperto, con accesso a Photoshop desktop e materiale di test. Le settimane dipendono dai risultati delle verifiche tecniche.

| Fase | Durata | Risultato e criterio di uscita |
|---|---|---|
| 0. Verifica tecnica | 1 settimana | Definire versione minima e sistema operativo; provare selezione, livelli, filtri, salvataggi e comandi guidati su file campione |
| 1. Base | 1–2 settimane | Pannello, guida, preset, gestione livelli e annullamento verificati |
| 2. Colore e prodotto | 2 settimane | Curve, grading, scontorno, fondali e ombre su campioni diversi; maschere correggibili |
| 3. Ritocco e beauty | 2–3 settimane | Analisi indicativa, livelli pelle, D&B, frequenze e controlli locali per capelli, occhi, labbra, denti e unghie |
| 4. Forma ed effetti | 1–2 settimane | Flussi guidati per marionetta, gambe, prospettiva e libreria effetti con licenze |
| 5. Export e batch | 1–2 settimane | JPEG/PNG/TIFF, profili verificati, collisioni nomi, annullamento e report errori |
| 6. Integrazioni | 1–2 settimane | Verificare accesso ai comandi Adobe disponibili; fallback guidato per funzioni non richiamabili |
| 7. Collaudo e distribuzione | 1–2 settimane | Test su Mac/Windows se inclusi nel rilascio, documentazione italiana, confezionamento CCX e installazione di prova |

Totale indicativo 10–16 settimane. La prima versione utile comprende base, colore, prodotto ed export. Riconoscimento AI proprietario e integrazioni commerciali richiedono valutazione separata.

## Collaudo
Usare copie di ritratti con diverse tonalità di pelle, capelli complessi, manicure, prodotti riflettenti, food e matrimoni. Verificare conservazione originale, qualità dei bordi, naturalezza, profili incorporati, nomi duplicati, errori di accesso e interruzione batch. Registrare esiti e limiti per versione Photoshop.

## Avanzamento 0.5.0

- Color Studio implementato con look, curve per zone tonali, intensità e confronto dell’ultimo livello. Da collaudare su fotografie reali.
- Analisi pelle implementata con campionamento locale e controlli visivi B/N, contrasto e saturazione. Maschera manuale e misure indicative.
- Restano selezioni beauty assistite, preset personalizzati persistenti, automatismi di forma, ampliamento export e collaudo completo.

## Avanzamento 0.6.0

- Beauty Studio offre selezione assistita per colore in una zona delimitata, campioni multipli, tolleranza e morbidezza. Regolazioni locali modificabili per capelli, labbra, unghie, occhi, trucco e denti.
- Verificati script su campioni sintetici RGB 8 e 16 bit in Photoshop 2027. Restano da verificare il pannello aggiornato e la qualità su fotografie reali.
- Prossimi interventi consigliati: collaudo visivo del pannello e delle maschere su ritratti reali, preset persistenti, automatismi di forma e ampliamento della gestione batch.

## Avanzamento 0.7.0

- Preset personali per Color Studio, Beauty Studio ed Export con salvataggio locale, caricamento e rimozione confermata.
- Test automatici di validazione, duplicati, persistenza simulata ed errori di scrittura superati.
- Restano da verificare la persistenza nel pannello UXP installato e la sua interfaccia. Prossima fase consigliata: flussi di forma guidati su copie, con verifica dei comandi Photoshop disponibili.

## Avanzamento 0.8.0

- Shape Studio prepara copie avanzate per Marionetta e Fluidifica.
- Allungamento locale su rettangolo con sfumatura, allineamento e scala verticale regolabile.
- Test sintetico Photoshop 2027 a 8 bit riuscito per preparazione avanzata, dimensioni e posizione del livello.
- Restano da verificare qualità su fotografie reali, comandi manuali e interfaccia del pannello. Prossime attività consigliate sono effetti e gestione batch avanzata.

## Avanzamento 0.9.0

- Effect Studio con risorse locali, opacità, scala e fusione.
- Batch Export con selezione documenti, varianti social, nomi univoci, report e interruzione tra file.
- Prova sintetica Photoshop 2027 per inserimento effetto ed esportazione JPEG, PNG e TIFF riuscita.
- Restano da verificare interfaccia installata, interruzione interattiva e batch su fotografie reali. Prossime attività sono integrazioni Adobe e collaudo di distribuzione.

## Avanzamento 0.10.0

- Adobe Studio prepara copie e selezioni per Camera Raw, Neural Filters, Generative Fill, Harmonize e Upscale.
- Richiamo facoltativo tramite ID menu registrato, con verifica del titolo e disponibilità.
- Detail Studio applica nitidezza e mediana su copia.
- Prove sintetiche Photoshop riuscite per selezione, preparazione Camera Raw e dettaglio. Restano da verificare i singoli comandi Adobe interattivi, il pannello installato, ICC, batch reali e distribuzione macOS/Windows.
- Il rilascio stabile 1.0 resta subordinato al collaudo di installazione e qualità.

## 0.10.1 · Selezione assistita

- Corretto l’ambito modale per campioni Beauty, selezione, analisi pelle e lettura del livello per l’ombra.
- Aggiunti pulsanti con icone per attivare Selezione rettangolare e Lazo.
- Aggiunto un test automatico delle restrizioni modali.
- Da verificare nell’interfaccia UXP installata il percorso completo dei pulsanti.

## 0.11.0 · Batch e verifica distribuzione

- Avanzamento per file e ripetizione dei soli errori nella sessione corrente.
- Interruzione tra file e gestione degli errori verificate con test automatici simulati.
- Verifica locale di integrità, risorse e corrispondenza del CCX con i sorgenti.
- Restano aperti il collaudo del pannello installato, i profili ICC su file reali e la verifica su Windows.

## 0.11.1 · Collaudo e interfaccia

- Collaudo sintetico Photoshop 2027 su selezioni, Beauty, analisi, curve,
  frequenze, dettaglio, ombra, catalogo ed export.
- Corretto il caso dello Sfondo bloccato nell’ombra di contatto.
- Navigazione e stato separati dal contenuto scorrevole.
- Test GUI simulati per navigazione, ricerca e pulsanti.
- Restano da verificare il pannello installato, i dialoghi Adobe interattivi,
  i profili di stampa e Windows.

## 0.11.2 · Intestazione e navigazione

- Separati logo, documento e schede con posizioni esplicite.
- Schede su due righe e scorrimento indipendente.
- Navigazione disponibile durante l’elaborazione e promemoria per operazioni lente.
- Test di navigazione simulata e pacchetto locale verificati.

## 0.12.0 · Guide contestuali localizzate

- Guide passo passo per tutti gli strumenti e per l’esportazione.
- Rilevamento della lingua UXP e percorsi in sei lingue, con fallback inglese.
- Verifica automatica di copertura, percorsi e fallback.
- Da verificare in Photoshop con installazioni nelle diverse lingue e con le versioni che espongono funzioni Adobe recenti.

## 0.13.0 · Anteprima prima della conferma

- Rinominato Aggiorna pannello.
- Anteprime su documenti temporanei per i controlli compatibili.
- Anteprima della selezione Beauty con tolleranza e bordo.
- Test simulati di aggiornamento, annullamento, errore e cambio documento.
- Da verificare in Photoshop su foto reali e selezioni complesse.

## 0.14.0 · Gruppi e guida pratica

- Gruppo nominato per flusso e raccolta dei nuovi livelli sul documento attivo.
- Lingua delle spiegazioni indipendente dalla lingua Photoshop, selezionabile e salvata.
- Schede richiudibili e procedura Beauty con strumenti di selezione e prelievo espliciti.
- Test simulati per gruppi, lingue e interfaccia.

## 0.15.0 · Tecniche video

- Postura e mandibola con livello avanzato e guida ai comandi di deformazione.
- Curve locali per ombre sotto gli occhi e luce drammatica.
- Attenuazione dei peli fini su livello separato.
- Test simulati di selezione, opacità, errori e pulizia dei livelli.
- Da verificare su fotografie reali in Photoshop.

## 0.16.0 · Reel Studio

- Aggiunti otto percorsi ispirati ai reel: dissolvenza a particelle, movimento, deformazione, scontorno, fumo, spalline, luce con maschera e tavolozza strumenti.
- Da verificare su Photoshop i descrittori e la resa su immagini reali. La rimozione delle spalline e la deformazione richiedono intervento manuale.
