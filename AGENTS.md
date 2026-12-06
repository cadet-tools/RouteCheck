# ROUTECHECK — izstrādes noteikumi

- Lietotāja saskarne latviešu valodā. Dizains: gaišā (kartes papīrs) un tumšā (grafīts ar zaļiem akcentiem) tēma, krāsas tikai caur CSS mainīgajiem `css/main.css` sākumā. Ievades laukiem vismaz 16 px fonts (citādi iPhone palielina lapu), pogām vismaz 44 px augstums. Saglabāt mobilās ierīces lietojamību.
- Koordinātes ir viena astoņciparu virkne, nulles sākumā saglabā. Pielaide katrai četrciparu daļai atsevišķi; neizmantot Eiklīda attālumu metros. Noklusējums X/Y ±2, leņķis ±2°, attālums ±1 mm kartē, mērogs konfigurējams.
- Saglabāt papīra kartītes kolonnu secību, pamācību, pārskatu, iesniegumu un atbloķēšanu ar QR. Skolēnam neizpaust tehniskās incidentu noteikšanas detaļas; noteikumos norādīt patstāvīgu darbu un reģistrēšanu/bloķēšanu. Pirmais konstatētais pārkāpums uzreiz aptur darbu. Lapas paslēpšana nav automātisks pārkāpums.
- Neapgalvot, ka parasta tīmekļa lapa spēj garantēti noteikt/bloķēt ekrānuzņēmumus. Lokālais bloķējums un žurnāls ir apejami. Instruktoram jāizvērtē reģistrētie notikumi.
- QR uzdevumā nedrīkst ievietot slepenās pareizās atbildes. Izņēmums ir tieši skolēnam dotie lauki. Atbloķēšanai nelietot manuāli pārrakstāmus garus kodus vai privātu saraksti ar izglītojamo.
- Nepublicēt reālu skolēnu informāciju, privātās atslēgas, darba rezultātus vai akreditācijas datus GitHub. Testiem izmantot tikai sintētiskus datus.
- Pirms katra commit izpildīt `node tests/run.cjs`, pārbaudīt mainīto JavaScript sintaksi un aktualizēt CHANGELOG. Ja nav iespējams testēt pārlūkā, norādīt to.
- Veikt nelielas mērķētas izmaiņas attiecīgajā failā; neapvienot projektu atkal vienā HTML. Vendor failu nemainīt bez nepieciešamības un licences pārbaudes.
- Ja mainās URL vai datu formāti, pārbaudīt atpakaļsaderību, skaidri dokumentēt migrāciju. Pašreizējie formāti un localStorage atslēgas (`routecheck:v4:workspace`, `routecheck:draft:<id>`, `rc32-lock-<id>`) aprakstīti docs/ARCHITECTURE.md; instruktora darba vides formāta maiņai vajag migrāciju, jo tajā glabājas atslēgas un rezultāti.
- Izmaiņas, kas skar skolēnu datu glabāšanu, autentifikāciju, bloķēšanu vai šifrēšanu, vispirms projektēt un pārbaudīt atsevišķā zarā. Nepublicēt nepārbaudītu versiju kā gatavu eksāmenu sistēmu.
