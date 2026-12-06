# ROUTECHECK 3.4 · CADET TOOLS

Digitāla maršruta kartīšu aizpildīšanas un vērtēšanas sistēma. Projekta sākotnējā versija GitHub izstrādei, kas pārstrukturēta no ROUTECHECK 3.3 vienfaila prototipa.

> **Statuss: demonstrācijas prototips.** Izmanto tikai izdomātus testa datus. Nav pastāvīgas instruktora autentifikācijas, drošas glabātuves vai servera puses kontroles. Fiziskie QR testi Android/iOS vēl jāveic.

## Palaišana

Izpako visu projekta mapi, saglabājot tās struktūru. Vienkāršai lokālai demonstrācijai atver `index.html`. Pilnvērtīgāka lokālā testēšana (Python 3):

```sh
python -m http.server 8000
```

Atver `http://localhost:8000/`. Starpierīču QR testiem izmanto kopīgu HTTPS adresi; `localhost` citā ierīcē norāda uz pašu ierīci. Internets programmas koda ielādei pēc izvietošanas nepieciešams; PWA/offline kešošana nav ieviesta.

## Funkcijas

- Instruktora kartīte: līdz 30 posmiem, pareizās atbildes, kopējās/individuālās pielaides un dotie/vērtējamie lauki.
- Koordinātes: tieši 8 cipari vienā laukā, X un Y neatkarīgi, noklusējums ±2 katrā asī. Piemērs `02318901` / `02298899` ir pieņemams.
- Direkcijas leņķis: ±2°, cikliska 360° robeža. Attālums: ±1 mm uz kartes; noklusējums 1:25 000 (±25 m) vai manuāla pielaide metros.
- Obligāta interaktīva pamācība un noteikumu apstiprināšana; aizpildītās papīra kartītes priekšskatījums.
- Šifrēti iesniegumi un incidenti, QR ģenerēšana; RSA-OAEP/AES-GCM, ECDSA atbloķēšanas atļaujas.
- Pirmais konstatētais neatļautais kopēšanas, izgriešanas, ielīmēšanas vai drukāšanas mēģinājums pēc pamācības aptur darbu uz 24 h. Instruktora parakstīts atbloķēšanas QR derīgs 15 minūtes. Pārslēgta lietotne ir informatīvs notikums, nevis pierādījums pārkāpumam.
- QR saites pārsūtīšanas skats instruktoram. Instruktoram nav jāsazinās privāti ar izglītojamo.

## Mapju struktūra

```text
index.html           Lapas karkass un skriptu ielādes secība
css/main.css         Tumšais dizains, responsivitāte, drukas režīms
assets/logo.svg      Vietnes ikona
js/core/             Stāvoklis, vērtēšana, uzdevumi, QR, šifrēšana,
                     iesniegumi, drošība
js/ui/               Instruktora/skolēna skati, pamācība, pārbaude,
                     pārsūtīšana, kopīgie UI elementi un renderēšana
js/vendor/qrcode.js  Esošā QR ģenerēšanas bibliotēka
js/app.js          Notikumu apstrāde, starta URL maršrutēšana
tests/run.cjs       Automatizēti loģikas un integrācijas testi
docs/               Arhitektūra, drošības robežas, manuālo testu plāns
.github/workflows/  Automātiskās pārbaudes GitHub
```

Skripti pagaidām ir parastie JavaScript skripti ar kopīgu stāvokli, lai saglabātu 3.3 lokālās palaišanas iespēju. Nav nepieciešams bundler vai npm instalēšana. Nākamajā izstrādes posmā pāreja uz izolētiem ES moduļiem ir atsevišķs uzdevums.

## Testi

Ar Node.js 22:

```sh
node tests/run.cjs
```

Testi izmanto īsto projekta kodu un Node Web Crypto, bet imitētu DOM un localStorage. Tie nepārbauda īstas kameras vai fizisku ekrānuzņēmumu aizsardzību.

## GitHub Pages

Kad projekts gatavs izvietošanai, izveido `cadet-tools/RouteCheck`, augšupielādē visu mapes saturu (nevis tikai `index.html`), `Settings → Pages → Deploy from a branch → main → / (root)`. Plānotā adrese: `https://cadet-tools.github.io/RouteCheck/`. GitHub Actions veiks automātiskos testus.

## Tālākie darbi

Skatīt [drošības piezīmes](docs/SECURITY.md), [arhitektūru](docs/ARCHITECTURE.md) un [manuālo testu plānu](docs/TESTING.md). Izstrādes noteikumi AI un cilvēkiem atrodas `AGENTS.md`.
