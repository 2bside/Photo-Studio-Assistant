# Correzione GUI 0.11.2

Lo screenshot mostra intestazione, documento e schede compressi sulla stessa
riga. Il pannello ora usa contenitori div e posizioni separate per le tre aree.
Le quattro schede occupano due righe. Nome e dimensioni del documento hanno
righe distinte. Il contenuto scorre tra intestazione e bordo inferiore.

La navigazione resta utilizzabile durante l’elaborazione. Dopo 20 secondi
compare un promemoria se Photoshop sta ancora lavorando. Il pannello evita
l’avvio simultaneo di due operazioni.

Verificati con test locali la navigazione durante un’operazione simulata,
i messaggi, il resto della suite e l’integrità del CCX. La resa di questa
versione nel pannello UXP installato resta da verificare.
