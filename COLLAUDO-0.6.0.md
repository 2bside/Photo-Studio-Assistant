# Collaudo 0.6.0

## Verifiche locali

Sintassi JavaScript e test Beauty, Studio e smoke superati.

## Photoshop 2027 su macOS

Su documenti sintetici RGB a 8 bit sono state verificate selezioni con uno e più campioni, esclusione delle aree esterne e creazione della regolazione con maschera e opacità. Su un documento sintetico RGB a 16 bit sono state verificate selezione e creazione della maschera di regolazione.

Gli script di diagnostica sono in diagnostics/Verifica-Beauty.psjs e diagnostics/Verifica-Beauty-16.psjs. Il secondo riutilizza una copia del documento sintetico creato da Verifica-Frequenze.psjs.

## Limiti

Le prove richiamano le funzioni tramite script UXP. Non verificano l’interfaccia del pannello installato, l’installazione del CCX o la qualità su ritratti reali. La selezione è basata sul colore entro una zona scelta dall’utente. Può includere aree di colore simile. La fotografia originale è rimasta aperta senza modifiche durante queste prove.
