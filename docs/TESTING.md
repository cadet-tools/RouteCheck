# Testēšana

## Automatizēti testi

`node tests/run.cjs` — 21 scenārijs, izmanto projekta skriptu ielādes secību, Node Web Crypto un imitētu DOM. Testē koordinātu robežas, leņķu ciklu, mērogu, individuālo pielaidi, pamācības validāciju, publisko uzdevumu, incidenta un iesnieguma šifrēšanu, bloķējuma atjaunošanu, paraksta pārbaudi, atkārtota iesnieguma noraidīšanu, QR matricu ģenerēšanu un nederīgas saites apstrādi.

Pārlūka Chromium tests šajā vidē nevarēja atvērt lokālo HTTP adresi (`ERR_BLOCKED_BY_ADMINISTRATOR`). Tādēļ nav apstiprināta faktiskā renderēšana un kameru darbība.

## Manuālie pieņemšanas testi (tikai sintētiski dati)

- [ ] Atvērt datorā un telefonā; nav nepareizas ritināšanas vai pārklājošos pogu.
- [ ] Mainīt kopējās un individuālās pielaides; pārbaudīt rezultāta krāsas.
- [ ] Izveidot uzdevumu uz instruktora ierīces; skenēt QR ar Android un iPhone.
- [ ] Pabeigt pamācību, pārbaudīt kļūdainas ievades noraidīšanu, ievadīt nulli sākumā.
- [ ] Pārskatīt pilno papīra kartīti un iesniegt; importēt skolotāja ierīcē.
- [ ] Bloķēt testa mēģinājumu ar ielīmēšanas darbību; pārbaudīt lapas pārlādēšanu.
- [ ] Importēt incidenta QR, ģenerēt atbloķēšanas QR; skenēt ar skolēna ierīci.
- [ ] Pārbaudīt, ka nepareizs vai beidzies QR neatbloķē darbu; pareizais atjauno atbildes.
- [ ] Pārbaudīt telefona sistēmas kameras alternatīvu pārlūkiem bez BarcodeDetector.
- [ ] Pārbaudīt, ka ienākošs zvans/lapas paslēpšana nav automātisks pārkāpums.
- [ ] Pārbaudīt lielu iesniegumu QR skenējamību; vienā QR ietilpība ir ierobežota.
- [ ] Pārbaudīt, ka atslēgu zuduma gadījumā tiek parādīta saprotama kļūda.

**Ražošanas lietošana nav atļauta tikai uz šo testu pamata.** Vispirms jāatrisina SECURITY.md jautājumi.
