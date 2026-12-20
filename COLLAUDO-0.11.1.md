# Collaudo 0.11.1

## Photoshop 2027, macOS

Eseguito `diagnostics/Verifica-Integrazione.psjs` su documenti sintetici.
Sono riusciti gli strumenti di selezione, i campioni Beauty, la selezione
per colore, la regolazione Beauty, le curve, l’analisi pelle a 8 e 16 bit,
la separazione frequenze, il dettaglio, l’ombra, il catalogo con
selezione automatica e l’esportazione JPEG, PNG e TIFF con profilo sRGB.

La prima prova dell’ombra ha rilevato un errore sul livello Sfondo.
Il controllo ora avvisa prima di creare livelli. La prova su un livello
normale è riuscita. Il test automatico verifica anche il rifiuto sullo Sfondo.

È riuscito `diagnostics/Verifica-Photoshop.psjs` per livelli, gruppi,
luminosità, curve, tonalità, vignettatura, Dodge & Burn e regolazioni locali.
La prova catalogo di questo script usa una selezione preparata.
La selezione automatica è stata provata separatamente nello script di integrazione.

È riuscita anche la preparazione delle copie per Generative Fill e
Camera Raw e del dettaglio con `diagnostics/Verifica-Adobe.psjs`.
I dialoghi Adobe interattivi e i servizi generativi non sono stati eseguiti.

## GUI

Navigazione, ricerca, pulsanti Beauty, messaggi ed Export sono verificati
con una simulazione DOM in `tests/gui.js`. Il layout separa intestazione,
contenuto scorrevole e stato, evitando la dipendenza da CSS sticky.
La resa visiva e il ridimensionamento del nuovo pannello UXP richiedono
ancora una verifica dopo l’installazione. UXP Developer Tool non era disponibile.

## Verifiche locali

Suite `tests/*.js`, sintassi JavaScript e integrità del CCX verificate.
Gli export del test Photoshop restano nella cartella temporanea.
Qualità su fotografie reali, profili di stampa e Windows restano da verificare.
