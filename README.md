# Mano namas 3D

3D žaidimas naršyklėje (Three.js): vaikščiok, statyk namą, tvorą, taką, važiuok visureigiu.

## Paleidimas
Reikia vietinio serverio (kitaip neveiks service worker):
    cd mano-namas && python3 -m http.server 8000
Atidaryk http://localhost:8000

## Publikavimas nemokamai
- GitHub Pages: įkelk aplanko turinį į repozitoriją, Settings → Pages.
- Netlify Drop (app.netlify.com/drop): nutempk aplanką, gauni nuorodą.
Telefone atidaryk nuorodą ir pasirink „Pridėti prie pradžios ekrano“ – veiks kaip programėlė, ir be interneto.

## Struktūra
- index.html, css/style.css – puslapis ir sąsaja
- js/core.js – scena, kamera, šviesa · world.js – pasaulis · house.js – namo dalys
- js/player.js, input.js – žmogeliukas ir valdymas · build.js – statybų logika
- js/vehicle.js – visureigis · environment.js – garsas, dulkės, diena/naktis · shadows.js – šešėliai
- assets/models, textures, sounds – čia dėk savo failus (kol kas tušti)
- sw.js, manifest.json, icons – programėlės (PWA) dalis

## Naudojimas telefone (GitHub Pages)
Žr. instrukciją pokalbyje: įkelk failus į GitHub, įjunk Pages, atidaryk nuorodą ir pridėk prie pradžios ekrano.
Pakeistus failus keli per github.com – telefonas, turėdamas internetą, pats gauna naujausią versiją.

## Modeliai
assets/models/landcruiser.glb – jei yra, pakeičia kaladėlių visureigį (žr. js/models.js).

## Grafikos atnaujinimas (2026-11)
- `js/world.js`: tekstūruota žemė, žvyrinis kiemas ir takas, instanced žolė, medžiai, krūmai ir akmenys.
- `js/core.js`: MeshStandardMaterial, ACES tonų atvaizdavimas, sRGB spalvos, geresnis apšvietimas ir adaptyvus pikselių tankis.
- `js/shadows.js`: minkšti dinaminiai šešėliai aplink žaidėją.
- Telefonuose mažesnis žolės kiekis, šešėlių žemėlapis ir pikselių tankis; kompiuteryje daugiau aplinkos detalių.

Jei pakeitimai telefone neatsinaujina, uždaryk žaidimą ir perkrauk puslapį; dėl PWA talpyklos gali reikėti išvalyti svetainės duomenis.


## Nature V6 – Balanced Custom
- `js/world.js` sukuria tekstūruotą, lygų žemės paviršių, sklypą ir taką.
- `js/nature.js` įkelia individualius vietinius GLB modelius ir išdėsto gamtą.
- `assets/models/nature/` turi pušį, ąžuolą, beržą, žolę, gėles, uogų krūmą, samanotą akmenį, grybą ir kelmą.
- `InstancedMesh` grupuoja vienodus modelio elementus, kad sumažintų atskirų piešimo komandų kiekį.
- `natureUpdate()` animuoja žolę ir medžių lapiją.
- `sw.js` naudoja naują `namas-secure-v4` talpyklą ir įtraukia naujus vietinius modelius.
- Veikėjo, valdymo, statybų ir automobilio logika nepakeista.


## Custom Character V1
- `assets/models/player/player.glb` – atskiras detalus žmogaus 3D modelis.
- `js/player.js` įkelia vietinį GLB ir išsaugo `ch`, `lL`, `lR`, `aL`, `aR` animacijos objektus.
- `main.js`, `input.js`, `build.js`, `vehicle.js`, `world.js`, `nature.js` ir `models.js` nekeičiami.
- `sw.js` talpyklos versija atnaujinta, kad telefonas neberodytų seno veikėjo.


## Šriftas neprisijungus
Roboto Condensed šrifto failai yra įtraukti į `fonts/` aplanką. Jie įkeliami iš paties žaidimo, ne iš Google Fonts. Service worker įtraukia visus keturis svorius į pradinę talpyklą, todėl įdiegus / pirmą kartą atvėrus žaidimą per HTTPS arba localhost, šriftas veiks ir be interneto.
