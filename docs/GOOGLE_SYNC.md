# Sinhronizācija ar Google kontu — iestatīšana

RouteCheck sinhronizācija izmanto katra nodarbību vadītāja **paša** Google kontu un Google Drive slēpto lietotnes mapi (`appDataFolder`). Serveris nav vajadzīgs. Rīka īpašniekam vienreiz jāizveido Google OAuth klienta ID un jāieraksta tas failā `js/core/cloud-config.js`.

## 1. Google Cloud projekts
1. Atver <https://console.cloud.google.com/> ar kontu, kas pārvaldīs rīku, un izveido jaunu projektu, piem., **RouteCheck**.
2. **APIs & Services → Library** → atrodi **Google Drive API** → **Enable**.

## 2. Piekrišanas ekrāns (OAuth consent screen / Google Auth Platform)
1. Projektu veido un pārvalda ar **CADET kontu cadet.latvia@gmail.com** (nevis personīgo e-pastu); pievieno vēl vienu īpašnieku piekļuves atjaunošanai un ieslēdz divpakāpju verifikāciju.
2. **Branding**: lietotnes nosaukums „RouteCheck”, atbalsta e-pasts un izstrādātāja kontakts **cadet.latvia@gmail.com**, logotips (pēc izvēles), sākumlapa `https://cadet-tools.github.io/RouteCheck/`, privātuma politika `https://cadet-tools.github.io/RouteCheck/privatums.html`.
3. **Audience**: lietotāju tips **External**.
4. **Data access → Add scopes**: `openid`, `.../auth/userinfo.email`, `.../auth/drive.appdata`. Visas trīs ir nesensitīvas, tāpēc sarežģīta pārbaude nav vajadzīga.
5. **Publish app** (statuss *In production*). Testa statusā var pieslēgties tikai līdz 100 sarakstā ievadītiem testa lietotājiem.

## 3. Klienta ID
1. **Clients (Credentials) → Create client → Web application**.
2. **Authorized JavaScript origins**: `https://cadet-tools.github.io` (izmēģināšanai datorā arī `http://localhost:8766`). Redirect URI nav vajadzīgi.
3. Nokopē **Client ID** (`…apps.googleusercontent.com`) un ieraksti `js/core/cloud-config.js`:
   ```js
   window.ROUTECHECK_CONFIG = { googleClientId: '1234-abc.apps.googleusercontent.com' };
   ```
   Klienta ID ir publisks — tas nav noslēpums. **Client secret** nekur nav jāieraksta.

## Kā tas darbojas
- Nodarbību vadītājs sadaļā **Dati un kopija → Sinhronizācija starp ierīcēm** pieslēdzas ar Google un izveido **sinhronizācijas paroli** (≥ 8 simboli). Citās ierīcēs ievada to pašu paroli.
- Darba vide tiek šifrēta pārlūkā (PBKDF2-SHA256, 310 000 iterācijas → AES-GCM 256) un saglabāta failā `routecheck-workspace.rcsync` lietotāja Drive lietotnes mapē. Parole netiek sūtīta nekur.
- Izmaiņas tiek nosūtītas ~4 s pēc pēdējās izmaiņas, jaunākais tiek ielādēts, atverot rīku vai atgriežoties tajā, un ik pēc 2 min, ja rīks ir atvērts.
- Apvienošana: kartītes un grupas — jaunākā izmaiņa uzvar; darbi, incidenti un atļaujas — apvienoti no visām ierīcēm; dzēstie netiek atjaunoti.
- Aizmirsta parole: mākoņa kopiju atvērt nevar; var „Sākt no jauna” — mākoņa kopija tiek aizstāta ar šīs ierīces datiem un jaunu paroli.
- Google piekļuves atslēga derīga ~1 h; pēc tam rīks rāda „Jāpieslēdzas no jauna” (viens pieskāriens).

## Limiti (2026. gada decembris)
- Katrs lietotājs izmanto savu Drive vietu un savu Drive API kvotu; rīka īpašniekam izmaksu nav (Drive API Standard Tier nerada maksu).
- Limitus Google var mainīt; skatīt <https://developers.google.com/workspace/drive/api/guides/limits>.
