# Collaudo fotografico 0.8.0

## Esiti

- Test locali Shape, preset, Beauty, Studio, smoke e sintassi superati.
- Archivio CCX integro.
- Photoshop 2027, macOS, copia di DSC_8471.NEF RGB 16 bit. Duplicazione, selezione geometrica, allineamento e trasformazione riusciti. Livello risultante 240 × 357 px.
- La vista è stata riportata al documento originale. Il test non ha applicato modifiche all’originale.

## Limiti

La lettura dei pixel dell’originale tramite Imaging API ha restituito errore Photoshop -32005, relativo agli oggetti avanzati. La duplicazione e la trasformazione sono riuscite senza quella lettura. Non è stato possibile confrontare numericamente i pixel dell’originale.

La regione di prova era centrale e geometrica, quindi non valuta la resa estetica sulle gambe. Il pannello UXP installato e l’intervento manuale Marionetta e Fluidifica restano da verificare. Le copie di prova rimangono aperte. Gli appunti di sistema possono essere stati sostituiti.

## Riproduzione

Eseguire diagnostics/Verifica-Forma-Foto.psjs da File > Scripts > Browse con una foto RGB aperta. Lo script crea due copie di lavoro.
