# Arhitektūra

## Failu atbildība

| Fails | Atbildība |
|---|---|
| `js/core/state.js` | Kopīgs sesijas stāvoklis, sintētiskie dati, noklusējumi |
| `js/core/grading.js` | Koordinātu, leņķu, attālumu un teksta vērtēšana |
| `js/core/tasks.js` | Uzdevuma modelis, tukšas kartītes, testa atbildes |
| `js/core/crypto.js` | RSA-OAEP, AES-GCM, ECDSA un kodējums |
| `js/core/qr.js` | QR zīmēšana un kameru skenēšana |
| `js/core/submissions.js` | Uzdevuma publicēšana, iesniegšana un imports |
| `js/core/security.js` | Incidenti, lokālais bloķējums un atjaunošana |
| `js/ui/common.js` | UI palīgfunkcijas |
| `js/ui/render.js` | Skatu izvēle, navigācija un QR renderēšana |
| `js/ui/instructor.js` | Pārskats, kartīte, iestatījumi |
| `js/ui/student.js` | Skolēna ievade, papīra skats, iesniegšana |
| `js/ui/tutorial.js` | Piecu soļu pamācība |
| `js/ui/review.js` | Rezultātu salīdzināšana |
| `js/ui/transfer.js` | Uzdevuma QR, incidentu un pārsūtīšanas skati |
| `js/app.js` | Notikumu apstrāde un URL inicializācija |

## Datu plūsma

1. Instruktors izveido uzdevumu un sesijas atslēgas.
2. `#task=` satur publisko uzdevuma konfigurāciju un publiskās atslēgas; neietver slepenās atbildes. Izglītojamais atver atsevišķo skatu.
3. `#submit=` satur ar AES-GCM šifrētu JSON un ar instruktora RSA-OAEP atslēgu šifrētu AES atslēgu. Tas var būt darbs vai incidents.
4. Instruktors importē un atšifrē ar savu sesijas privāto atslēgu.
5. Incidenta gadījumā instruktors ģenerē `#unlock=` atļauju, kas parakstīta ar ECDSA P-256 un satur uzdevuma, mēģinājuma un incidenta identifikatorus un termiņu.
6. Skolēns pārbauda parakstu ar uzdevuma publisko pārbaudes atslēgu; atsāk konkrēto darbu.

## Nākamais arhitektūras posms

- Ieviest izolētu, šifrētu instruktora profilu un drošu atslēgu rezerves kopēšanu/pārnesi uz instruktora telefonu.
- Saglabāt versijotu nemainīgu uzdevuma atbilžu un pielaižu momentuzņēmumu; pašreiz viena aktīva uzdevuma stāvoklis tiek pārrakstīts, mainot iestatījumus.
- Pastāvīga skolēna melnraksta glabāšana un kontrolēta izdzēšana. Pašlaik lokāli saglabā bloķēta/atjaunota mēģinājuma stāvokli, ne visus parastos melnrakstus.
- QR skenera alternatīva pārlūkiem bez BarcodeDetector; lielu iesniegumu sadalīšana vairākos QR vai droša faila alternatīva.
- Modulāra ES moduļu arhitektūra ar skaidrām atkarībām; testa infrastruktūra jau sagatavota.
