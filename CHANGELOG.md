# Izmaiņu vēsture

## 4.0 — lietošanai gatavs rīks
- Instruktora darba vide saglabājas pārlūkā: vairāki uzdevumi, katram savas atslēgas, atbildes, pielaides, rezultāti un incidenti. Lapas pārlāde neko nezaudē.
- Rezerves kopijas fails (eksports/imports), datu pārnešana uz citu ierīci, visu datu dzēšana.
- Demo dati noņemti; jauns uzdevums sākas tukšs, parauga maršrutu var ielādēt ar pogu.
- Publicēšana pārbauda pareizās atbildes; atkārtota QR rādīšana saglabā to pašu uzdevuma ID (izdalītie QR paliek derīgi). Pēc publicēšanas struktūra ir fiksēta; var izveidot kopiju.
- Jauns šifrēšanas formāts: ECDH P-256 + HKDF + AES-GCM, saspiešana ar deflate-raw, īsāki ID. Uzdevuma QR: versija 26 → 16, iesnieguma QR: 27 → 19 (11 posmi).
- QR skeneris visos pārlūkos (jsQR rezerve), instruktora sērijveida skenēšana ar skaņas signālu, automātiska iesnieguma piesaiste pareizajam uzdevumam.
- Rezultāti: kopsavilkuma tabula, CSV eksports (kopsavilkums un detalizēts, Excel LV formāts), druka, darba dzēšana.
- Skolēna atbildes saglabājas telefonā; iesnieguma QR redzams arī pēc pārlādes.
- Instrukcija instruktoram (docs/INSTRUKCIJA.md), atjaunināta drošības dokumentācija.
- 33 automatizēti testi; pilna plūsma pārbaudīta Chrome ar viltotu kameru (jsQR ceļš).

## 3.4 — projekta strukturēšana
- 3.3 HTML sadalīts atsevišķos dizaina, stāvokļa, vērtēšanas, šifrēšanas, QR, drošības un UI failos.
- Saglabāta klasisko skriptu ielāde bez būvēšanas procesa.
- Pievienota vietnes ikona, README, AGENTS, drošības un testēšanas dokumentācija.
- Pievienota automātiska testu palaišana GitHub Actions.
- Skaitlisko lauku pārbaude noraida nederīgu formātu, negatīvas atskaites vērtības un leņķus ārpus diapazona.
- Nederīga publiska uzdevuma saite vairs neatver instruktora skatu kļūdas gadījumā.
- 21 automatizēta pārbaude sekmīga imitētā DOM vidē. Pārlūkprogrammas navigāciju bloķēja testēšanas vides politika; fiziska QR skenēšana nav pārbaudīta.

## 3.3
- Atbloķēšanas atļauja ar QR, saglabātas atbildes, pārkārtota mobilā navigācija.

## 3.2
- Tūlītējs bloķējums, šifrēts incidenta QR, instruktora incidentu žurnāls.

## 3.1
- Interaktīva obligāta pamācība.

## 3.0
- Koordinātu pielaides katrai asij, kartes mēroga aprēķins, papīra kartītes priekšskatījums, QR un šifrēšanas prototips.
