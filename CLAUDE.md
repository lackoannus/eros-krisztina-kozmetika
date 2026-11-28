# Kozmetikai weboldal – projektleírás

## A projekt

Egy kozmetikai szalon/márka weboldala. Célközönség: magyar nyelvű vásárlók,
többségében mobilról böngésznek. A szöveg magyar nyelvű, ékezetes.

## Technológia

- Tiszta HTML5 és CSS3. Nincs build lépés, nincs keretrendszer.
- JavaScript csak akkor, ha feltétlenül szükséges. Vanilla JS, nincs jQuery.
- Nem adunk hozzá külső könyvtárat vagy CSS-keretrendszert (pl. Bootstrap)
  kérés nélkül.
- Betűtípus: Cormorant Garamond (címsorok) és Montserrat (szöveg), Google Fonts-ról

## Fájlszerkezet

- index.html – főoldal
- szolgaltatasok.html, arlista.html, rolam.html, galeria.html, mei.html,
  gms.html, kapcsolat.html, impresszum.html, adatkezelesi-tajekoztato.html
  – további oldalak
- css/style.css – közös stílusok (színek, logó, lábléc, `.draft-text`,
  `.media-placeholder`)
- css/aloldal.css – közös aloldal-elrendezés (fejléc, menü, hero, gombok, CTA)
  a szolgaltatasok, rolam, galeria, mei és gms oldalakhoz
- css/[oldal].css – oldalspecifikus stílusok (szolgaltatasok, rolam, galeria,
  termekek = mei + gms); a régebbi oldalaknál (index, arlista, kapcsolat,
  impresszum, adatkezelesi) még az oldal `<style>` blokkjában vannak
- js/header.js – fejléc görgetéskor + mobil menü (az aloldal.css-es oldalakon)
- js/nav-dropdown.js – menü és legördülő működése
- js/cookie-consent.js – süti-hozzájárulás
- foto/ – eredeti fotók (kozmetikus/, szalonfoto/, termekek/)
- foto/web/ – a weboldalon használt, optimalizált képek SEO-barát nevekkel,
  két méretben (`nev.jpg` 1600 px és `nev-800.jpg` 800 px, `srcset`-tel)
- favicon.svg, robots.txt, sitemap.xml – a domain még helyőrző (example.hu)

## Szövegek

- A Claude által generált, még átnézendő szövegek `class="draft-text"`
  osztályt kapnak (dőlt betűvel jelennek meg). Átnézés után az osztály törölhető.

## Kódolási szabályok

- Használj szemantikus HTML elemeket: header, nav, main, section, article, footer.
- CSS-ben CSS-változókat használj a színekhez és távolságokhoz, a `:root`-ban
  definiálva. Ne írj be színkódokat többször.
- Névadás: kisbetűs, kötőjeles osztályok (pl. `.product-card`, `.hero-title`).
- Mobile first: először a mobil nézetet írd meg, utána a `min-width` media
  query-kkel a nagyobb képernyőket.
- Minden kép kapjon értelmes `alt` szöveget.
- Ne írj inline stílust (`style="..."`), és ne használj `!important`-ot,
  hacsak nincs rá kifejezett ok.

## Márka

- Elsődleges szín: #B76E79 (rózsaarany)
- Másodlagos szín: #6B4E5C (szilvás mauve)
- Háttér: #FFF9F7 (krémes fehér)
- Hangnem: finom, nőies, elegáns, megnyugtató, nem tolakodó

## Biztonság és titkok

- Soha ne írj API-kulcsot, jelszót vagy titkos adatot a kódba vagy a
  dokumentációba.
- Titkos adatokat a `.env` fájlból olvass, a `.env` fájl nem kerül
  commitolásra.

## Munkamenet és Git

- Új változtatásokat külön ágon végezz (pl. `feature/...`).
- Commit előtt mutasd meg a változtatásokat (`git diff`), és várd meg
  a jóváhagyásomat.
- Commit üzenet: rövid, magyarul, a változtatás lényegét írja le.
- Push előtt mindig kérdezz rá.
- Ne módosíts olyan fájlt, amelyet nem kértem, és ne törölj meglévő
  oldalt vagy képet megerősítés nélkül.

## Ellenőrzés

- Változtatás után ellenőrizd, hogy a HTML érvényes, és nincs törött
  link vagy hiányzó kép.
- Gondolj a mobil nézetre is: 375px szélességben ne legyen vízszintes görgetés.
- Ha a változtatás a főoldalt érinti, jelezd, mit érdemes külön
  megnézni a böngészőben.
