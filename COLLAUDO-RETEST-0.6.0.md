# Collaudo aggiuntivo 0.6.0

## Esiti

| Verifica | Esito |
|---|---|
| Sintassi JavaScript | Superata |
| Test locali Beauty, Studio e smoke | Superati |
| Integrità archivio CCX | Superata |
| Photoshop 2027, copia della foto DSC_8471.NEF RGB 16 bit | Superata per campionamento, selezione e creazione maschera |
| Opacità livello Beauty | 65,10% rilevata, coerente con il valore richiesto del 65% |
| Pannello aggiornato installato, interazione e ridimensionamento | Da verificare |
| Qualità estetica su foto a colori | Da verificare |

Il test su foto ha usato una regione centrale geometrica e un campione di grigio RGB 169, 169, 169. Non verifica il riconoscimento delle labbra. La copia di prova resta aperta in Photoshop. La vista è stata riportata alla foto originale senza salvarla o modificarla durante questo test.

## Riproduzione

Eseguire diagnostics/Verifica-Beauty-Foto.psjs da File > Scripts > Browse con una foto RGB aperta. Lo script crea una copia indipendente. I test locali sono eseguibili con node tests/beauty.js, node tests/studio.js e node tests/smoke.js.
