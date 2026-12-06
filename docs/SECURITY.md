# Drošības robežas un neatrisinātie jautājumi

Šī versija ir prototips, nevis ražošanas sistēma. Izmanto tikai testa datus.

- Instruktora autentifikācija nav ieviesta. Publiskais GitHub Pages kods nav piekļuves kontrole. Instruktora paneli var atvērt no pamata adreses; katram ir sava īslaicīgā sesija.
- Privātās atslēgas un instruktora dati ir sesijas atmiņā. Lapas aizvēršana/pārlādēšana var zaudēt atšifrēšanas un atbloķēšanas iespējas. Droša šifrēta glabātuve, kontu nodalīšana un atslēgu pārnese starp ierīcēm jāievieš pirms lietošanas.
- Šifrēšana aizsargā QR saturu pret lasīšanu bez privātās atslēgas, bet publiskā šifrēšanas atslēga pati par sevi neautentificē iesniedzēju. Nav drošas skolēna identitātes, mēģinājuma/žurnāla integritātes vai neapejamas atkārtotas iesniegšanas kontroles.
- localStorage saglabātā skolēna informācija nav šifrēta; dzēšot vai mainot glabātuvi, var apiet bloķēšanu. GitHub Pages projekti vienā origin var koplietot glabātuves piekļuvi. Pirms reālas izmantošanas jāizvērtē atsevišķs origin, datu minimizācija un glabāšanas termiņi.
- Pārlūks nevar uzticami konstatēt vai aizliegt OS ekrānuzņēmumus. Kopēšanas, ielīmēšanas un drukāšanas notikumu bloķēšana ir tikai UI līmenī. Pārslēgšanās uz citu lietotni nav pati par sevi pārkāpums.
- Atbloķēšanas QR pārbauda parakstu, konkrētā incidenta identifikatoru un derīgumu. Lokāla atkārtotas izmantošanas noraidīšana nav servera līmeņa garantija. Pulksteņa/localStorage manipulācijas var ietekmēt termiņus.
- Satura aizsardzība, uzdevumu versēšana, ievades limiti, neuzticamu QR datu shēmas validācija, liela QR datu ietilpība un kameras atbalsts prasa papildu testus.
- Pasniedzējs izvērtē notikumu pirms disciplināra lēmuma; automātisks notikums nav pierādījums par apzinātu krāpšanos.
- Pirms izmantošanas ar izglītojamajiem nepieciešama organizācijas atļauja un datu aizsardzības izvērtējums. GitHub nedrīkst augšupielādēt reālus iesniegumus, atslēgas vai personu datus.
