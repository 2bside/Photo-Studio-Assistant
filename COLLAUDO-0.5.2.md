# Collaudo 0.5.2

## Photoshop 2027, macOS

- Campione sintetico RGB 8 bit con valori noti 140, 100, 80. Analisi, curve, confronto e tre controlli visivi riusciti.
- Campione sintetico RGB 16 bit. Analisi, curve, confronto e tre controlli visivi riusciti.
- Copia indipendente della fotografia aperta, RGB 16 bit. Campionamento riuscito, grading applicato, tre controlli creati e nascosti. Differenza media del campione dopo grading 4,61/255. Scarto dopo disattivazione 0,00/255.
- Il campione reale è una regione geometrica centrale. Il test non certifica la selezione della pelle o la qualità estetica.

## Correzione

Su questa installazione Photoshop ha restituito -32005 chiedendo pixel a 8 bit da un documento a 16 bit. Il plugin ora richiede la profondità nativa e converte localmente i valori a 8 bit per le statistiche. Le verifiche usano campioni RGB uniformi e gestiscono anche il canale alfa nel confronto.

## Limiti

Le prove in Photoshop hanno eseguito tramite script le funzioni del codice del pannello. La resa grafica del pannello UXP aggiornato e l’installazione del CCX non sono state verificate. L’originale è rimasto aperto e non è stato modificato dal collaudo. Le copie di prova rimangono aperte.
