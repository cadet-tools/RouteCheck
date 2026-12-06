# RouteCheck — noteikumi izstrādei (cilvēkiem un AI)

RouteCheck ir CADET.LV rīks topogrāfijas maršruta kartītēm: instruktors izveido uzdevumu, skolēni aizpilda telefonā, darbi tiek saņemti, novērtēti un saglabāti ar QR kodiem. Rīks ir paredzēts reālai lietošanai izglītībā — izmaiņām jāpadara tas ātrāks, ērtāks un uzticamāks instruktoram un skolēnam.

## Produkts
- Saskarne latviešu valodā, vienkāršiem vārdiem no lietotāja skatpunkta. Kļūdas paziņojums pasaka, kas tieši jāizlabo.
- Telefons ir galvenā skolēna ierīce: pogas vismaz 44 px, ievades lauki vismaz 16 px (citādi iPhone palielina lapu), nekas nedrīkst būt atkarīgs no peles.
- Dizains: gaišā (kartes papīrs) un tumšā (grafīts ar zaļu) tēma. Krāsas tikai caur CSS mainīgajiem `css/main.css` sākumā; jaunas krāsas nelikt tieši kodā.
- Instruktors pats nosaka vērtēšanu: AP/DA/NA robežas, balles, punkti, pielaides, laiks, atļautās iziešanas. Noklusējumi: koordinātes ±2 katrā asī, leņķis ±2°, attālums ±1 mm kartē (1:25 000), AP no 80 %, DA no 50 %, sagatavošanās 3 min, 3 iziešanas.
- Koordinātes ir viena 8 ciparu virkne ar nullēm sākumā; pielaide katrai 4 ciparu daļai atsevišķi.
- Papīra kartītes kolonnu secība priekšskatījumā paliek kā drukātajā formā.

## Drošība un godīgums
- Pareizās atbildes nekad nenonāk uzdevuma QR (izņemot laukus, ko instruktors atzīmējis kā dotus).
- Iesniegumi ir šifrēti uzdevuma instruktoram; privātās atslēgas un skolēnu dati paliek instruktora ierīcē un rezerves kopijā.
- Par aizsardzību runāt godīgi: tīmekļa lapa nevar bloķēt telefona ekrānuzņēmumu vai otru ierīci. Instruktoram un dokumentācijā skaidri pateikt, ko rīks dara (ūdenszīme, iziešanu skaitīšana, bloķēšana) un ko nevar.
- Atbloķēšana — tikai ar instruktora parakstītu QR, bez garu kodu pārrakstīšanas un privātas sarakstes.
- Laiks grupai — pēc servera pulksteņa, nevis skolēna ierīces.

## Kods
- Bez būvēšanas soļa: parasti skripti, secība `index.html`. Neapvienot visu vienā failā.
- Pirms commit: `node tests/run.cjs` (visiem testiem jāiziet), `node --check` mainītajiem failiem, CHANGELOG ieraksts. Jaunai funkcijai — tests.
- Vizuālas izmaiņas pārbaudīt pārlūkā telefona un datora izmērā abās tēmās; ja nav iespējams, to pateikt.
- Datu formātu maiņa (`routecheck:v4:workspace`, `routecheck:draft:<id>`, `rc32-lock-<id>`, QR saturs) — ar atpakaļsaderību vai migrāciju, aprakstīt docs/ARCHITECTURE.md.
- Vendor failus (`js/vendor`, `assets/fonts`) nemainīt; jaunām atkarībām pārbaudīt licenci un pierakstīt docs/THIRD_PARTY.md.
- GitHub nedrīkst nonākt reāli skolēnu dati, rezultāti, rezerves kopijas vai atslēgas. Testos tikai izdomāti dati.
