# useful-design

Fælles designsystem for Useful-apps: **tokens**, **framework-neutrale CSS-komponenter** og **stilguiden**. Formålet er, at Useful-apps ser ud og opfører sig som samme familie, uden at de skal bruge den samme teknologi.

> Status: **0.14.1.** Beslutningerne står i `docs/decisions.md`. Seks apps bruger pakken, hver fastlåst på sin egen version:
>
> | App | Stak | Sådan er versionen låst |
> |---|---|---|
> | Homelab-portalen (`dashboard`) | SvelteKit | npm-afhængighed fra et tag, integritet i `package-lock.json` |
> | Running (`running-app`) | React | npm-afhængighed fra et tag i `frontend/`, integritet i `package-lock.json` |
> | SparkSpend | PHP og Bootstrap | Kopi i `includes/useful.css`, version og SHA-256 i `dev/test_useful_css.js` |
> | Overlap | SvelteKit | Kopi i `static/useful.css`, version og SHA-256 i `package.json` |
> | Ønskeseddel (`seddel`) | SvelteKit | Kopi i `static/useful.css`, version og SHA-256 i `package.json` |
> | useful.dk (`useful-landing`) | Ren HTML | Bruger ikke pakken endnu |
>
> Hvilken version en app står på, læses i appen selv, ikke her. Åbne punkter pr. app står i `docs/migration.md`.

## Hvad der er her

| Mappe / fil | Indhold |
|---|---|
| `dist/useful.css` | **Den fil, apps tager i brug.** Tokens, basisstil og komponenter i én fil med versionsbanner. Genereres, redigér den ikke. |
| `dist/useful.js` | Valgfri: `toast()` og `confirmDialog()` (D36). ES-modul uden afhængigheder, samme versionsbanner. Genereres fra `src/useful.js`. |
| `src/` | Kilden: `tokens.css`, `base.css`, `components.css` og `useful.js`. |
| `docs/index.html` | Stilguiden med levende eksempler og kopierbar HTML. |
| `docs/decisions.md` | Designbeslutningerne (D1 til D37) med begrundelse og konsekvens for hver app. |
| `docs/charts.md` | Diagrammer: seriefarver og markører, domænefarver mod årsserier, tekstalternativ med kode, spring-til-indhold. |
| `docs/migration.md` | Status og åbne punkter pr. app. |
| `docs/k5-forslag.md` | Forslag til ny konvention K5 i dashboardets `platform-conventions.md`. |
| `scripts/` | `build.mjs` (samler filen), `check-contrast.mjs` (WCAG 2.2 AA), `check-version.mjs` (er en app bagud?), `build-actual-theme.mjs` (bygger og kontrollerer Actual-temaet). |
| `themes/actual-budget/` | Tema til Actual Budget i Useful-udtrykket: `actual.css` (genereret fra tokens, indsættes i Actual) og en vejledning. |
| `themes/authentik/` | Login-siden til Authentik i Useful-udtrykket: `authentik.css` (indsættes på brandet) og en vejledning. |
| `themes/dokuwiki/` | Useful-udtryk til DokuWiki: `userstyle.css` og en vejledning. |
| `assets/` | Baggrundsfoto og logoer, også en hvid logoudgave (`useful-logo-light.svg`) til den blå header og flisen alene (`useful-mark.svg`), som `u-wordmark__mark` bruger. |

## Sådan tager en app den i brug

1. Kopiér `dist/useful.css` ind i appen (eller peg på et tag). **Lås versionen:** første linje bærer `useful-design vX.Y.Z`.
2. Sæt `class="u-page"` på `<body>` og peg `--u-background-image` på en fil, der ligger i appen. Hent den ikke fra en anden vært.
3. Brug tokens (`var(--color-text)` osv.) og `u-`-klasserne. Ingen enkeltstående farver, skygge, radier eller afstande, hvor et token findes.
4. Har appen et framework som Bootstrap, så lad tokens stå ved siden af, og fastlås frameworkets egne variabler.
5. Kør `node scripts/check-version.mjs din/useful.css` for at se, om du er bagud. Apps kan også have workflowet `Useful design version`, der hver mandag opretter en issue, når der er en nyere tag.

Eksempel:

```html
<link rel="stylesheet" href="/css/useful.css">
<body class="u-page" style="--u-background-image: url('/img/background.jpg')">
  <header class="u-header">
    <div class="u-header__inner">
      <a class="u-wordmark" href="/">
        <span class="u-wordmark__mark"></span><span class="u-wordmark__name">Useful</span><span class="u-wordmark__app">Running</span>
      </a>
      …
    </div>
  </header>
  <main class="u-container">
    <div class="u-card"><h2 class="u-card__title">Titel</h2></div>
  </main>
</body>
```

**Headeren (D35)** er natblå med ordmærket (`u-wordmark`) som standard i alle apps. Den blå gradient fra D1 findes som `u-header--gradient`, indtil appen er klar til at skifte; den udfases og fjernes ved 1.0. Login og offentlige sider bruger `u-header--light` med `u-wordmark--ink`.

## Valgfrit: useful.js (D36)

`dist/useful.js` er et lille ES-modul med `toast()` og `confirmDialog()`, der følger opskrifterne nedenfor. Det er valgfrit: CSS'en virker uden, og en app må skrive sin egen. Det kører intet ved import, så det kan importeres under server-rendering.

```js
import { toast, confirmDialog } from 'useful-design/dist/useful.js'; // eller en låst kopi: '/js/useful.js'

toast('Ønsket er slettet.', { action: 'Fortryd', onAction: () => gendan(id) });
toast('Gemt.');                                    // går efter 5 s

if (await confirmDialog({ title: 'Slet træningen?', body: 'Det kan ikke fortrydes.', confirm: 'Slet træningen', danger: true })) {
  await slet(id);
}
```

- `toast(tekst, { action, onAction, duration = 5000, closeLabel = 'Luk' })` bruger `.u-toast-region` og laver en, hvis den mangler (sæt den hellere i `body` fra start). En ny toast afløser den forrige. Returnerer `{ close }`.
- `confirmDialog({ title, body, confirm, cancel = 'Annuller', danger })` bygger en `u-dialog`, viser den med `showModal()` og fjerner den igen. Den kan også få en `<dialog class="u-dialog">` fra siden, hvis handlingsknap har `value="ok"`. Svaret er `true`, når brugeren valgte handlingen.
- Engelske etiketter (D30): giv `closeLabel` og `cancel`.
- Typerne står som JSDoc i filen, og den består `tsc --checkJs --strict`, så en kopi i `src/` i en SvelteKit-app består `svelte-check`.
- **Lås den som CSS'en.** Apps med npm-tag får den med i samme integritet. Apps med en kopi lægger `useful.js` ved siden af `useful.css` og låser dens SHA-256 det samme sted som CSS'ens.

## Valgfrit: spotlight på kort (D27)

```html
<a class="u-card u-card--interactive u-card--spotlight" href="…">…</a>
<script>
document.querySelectorAll('.u-card--spotlight').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--u-spot-x', (e.clientX - r.left) + 'px');
  c.style.setProperty('--u-spot-y', (e.clientY - r.top) + 'px');
}));
</script>
```

## Valgfrit: glidende indikator og toast (D16)

**Bundtabbar med ikoner og én handling (0.12.0, D33).** Sæt `u-header__icon` (en `svg` med `aria-hidden="true"`) først i hvert `u-header__link`, så står ikonet over etiketten i bundtabbaren på telefon. Appens hovedhandling kan stå som et link med `u-header__link--action`; den får en hvid skive bag ikonet i tabbaren og ser ud som en headerknap på store skærme. Højst én.

```html
<nav class="u-header__nav u-header__nav--tabbar u-indicator" aria-label="Hovedmenu">
  <a class="u-header__link" href="/" aria-current="page"><svg class="u-header__icon" aria-hidden="true" …></svg>Min seddel</a>
  <a class="u-header__link u-header__link--action" href="/nyt"><svg class="u-header__icon" aria-hidden="true" …></svg>Nyt ønske</a>
  <a class="u-header__link" href="/familie"><svg class="u-header__icon" aria-hidden="true" …></svg>Familien</a>
</nav>
```

**Afkrydsning og fold ud (0.11.0).** `u-check` på en `label` omkring en checkbox eller radioknap gør hele etiketten til klikmålet; `u-check__hint` forklarer et valg. Saml dem i `u-checks` (eller `u-checks u-checks--grid`), gerne som `fieldset` med `legend`. `u-disclosure` på `details` giver `summary` et fuldt klikmål. `u-grid--wide` giver bredere kortkolonner (`--grid-min-wide`).

**Indikator.** Sæt `u-indicator` på `u-tabs`, `u-header__nav` eller `u-segmented`. Markeringen glider til det element, der har `aria-current="page"`, `aria-selected="true"` eller en valgt radioknap. Det er kun CSS: appen flytter bare `aria-current`, som den gør i forvejen. Browsere uden anchor positioning, høj kontrast og bundtabbaren på telefon viser elementets egen faste markering.

```html
<ul class="u-tabs u-indicator"> … </ul>

<fieldset class="u-segmented u-indicator">
  <legend class="u-visually-hidden">Visning</legend>
  <label class="u-segmented__option"><input type="radio" name="visning" value="gitter" checked>Gitter</label>
  <label class="u-segmented__option"><input type="radio" name="visning" value="liste">Liste</label>
</fieldset>
```

**Toast.** Én region direkte i `body` fra start (en forælder med `backdrop-filter`, som `u-panel`, fanger `position: fixed`). Toasten bekræfter noget, brugeren lige gjorde, med højst én handling. Uden handling går den efter 5 sekunder (ikke mens markøren eller fokus er på den). Med en handling (fx Fortryd) bliver den, til brugeren trykker på den, lukker den, eller en ny toast kommer: en tidsgrænse på en handling skal kunne forlænges (WCAG 2.2.1), og på en telefon er der ingen markør, der kan holde den. Fejl og ting, der skal læses, hører til i `u-notice`.

```html
<div class="u-toast-region" role="status" aria-live="polite"></div>
<script>
function toast(text, action) {            // action: { label: 'Fortryd', run() { … } }
  const region = document.querySelector('.u-toast-region');
  // A new toast replaces an earlier one that still offers an action: the user has moved on.
  region.querySelectorAll('.u-toast:not(.u-toast--leaving)').forEach((old) => old.querySelector('.u-toast__close')?.click());
  const t = document.createElement('div'); t.className = 'u-toast';
  t.innerHTML = '<span class="u-toast__message"></span>';
  t.firstChild.textContent = text;
  const close = () => { t.classList.add('u-toast--leaving'); t.addEventListener('animationend', () => t.remove(), { once: true }); };
  if (action) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'u-toast__action'; b.textContent = action.label;
    b.onclick = () => { close(); action.run(); }; t.append(b);
  }
  const x = document.createElement('button'); x.type = 'button'; x.className = 'u-toast__action u-toast__close';
  x.setAttribute('aria-label', 'Luk'); x.textContent = '×'; x.onclick = close; t.append(x);
  region.append(t);
  if (action) return;                      // stays until the user acts, closes it, or a new toast comes
  let timer; const start = () => { timer = setTimeout(close, 5000); }; const stop = () => clearTimeout(timer);
  t.addEventListener('pointerenter', stop); t.addEventListener('pointerleave', start);
  t.addEventListener('focusin', stop); t.addEventListener('focusout', start);
  start();
}
</script>
```

## Dialog, tabel og formularer (0.13.0, D34)

**Bekræftelse (`u-dialog`).** Kun når en handling ikke kan fortrydes; kan den, så gør den og vis en toast med Fortryd. Brug native `<dialog>` og `showModal()`: så fanger dialogen fokus, Escape lukker, og siden bagved kan ikke bruges. Knapperne siger, hvad der sker ("Slet træningen", ikke "OK"). Annuller står først i koden: på store skærme står den til venstre for handlingen, og på telefon bliver knapperne fuld bredde med handlingen øverst og Annuller nederst.

```html
<dialog class="u-dialog" id="slet" aria-labelledby="slet-titel" aria-describedby="slet-tekst">
  <form method="dialog">
    <h2 class="u-dialog__title" id="slet-titel">Slet træningen?</h2>
    <p class="u-dialog__body" id="slet-tekst">Træningen og dens noter forsvinder. Det kan ikke fortrydes.</p>
    <div class="u-dialog__actions">
      <button class="u-btn u-btn--secondary" value="cancel" autofocus>Annuller</button>
      <button class="u-btn u-btn--danger" value="ok">Slet træningen</button>
    </div>
  </form>
</dialog>
<script>
// Resolves true when the user chose the action. Escape and Annuller give false.
function confirmDialog(dialog) {
  return new Promise((resolve) => {
    dialog.returnValue = '';
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'ok'), { once: true });
    dialog.showModal();
  });
}
// if (await confirmDialog(document.getElementById('slet'))) { … }
</script>
```

Fokus går tilbage til knappen, der åbnede dialogen, når den lukker (det gør browseren selv). Uden JavaScript virker en almindelig formular med en bekræftelsesside stadig; dialogen er en forbedring.

**Tabel (`u-table`).** `th` i `thead` med `scope="col"`, tal med `u-num` på cellen (højrestillet, lige brede cifre). En bred tabel står i `u-table-scroll`, så den ruller vandret i sin egen boks og aldrig gør siden bredere:

```html
<div class="u-table-scroll" tabindex="0" role="region" aria-label="Træninger">
  <table class="u-table">
    <thead><tr><th scope="col">Dato</th><th scope="col" class="u-num">Distance</th></tr></thead>
    <tbody><tr><td>12. dec.</td><td class="u-num">10,2 km</td></tr></tbody>
  </table>
</div>
<p class="u-table-scroll__hint">Rul sidelæns for at se hele tabellen.</p>
```

**Formularer.** `textarea` og `select` bruger `u-field__control` som andre felter (tekstområdet har mindst `--textarea-min-height`, valglisten en pil fra tokens). Flere felter under ét navn står i `fieldset class="u-fieldset"` med `legend class="u-fieldset__legend"`. Når en formular fejler, står en fejloversigt først, får fokus og linker til hvert felt:

```html
<div class="u-notice u-notice--error u-error-summary" role="alert" tabindex="-1">
  <b class="u-notice__level">Fejl</b>
  <div>
    <span>Ret 2 ting, før du kan gemme:</span>
    <ul class="u-error-summary__list">
      <li><a href="#titel">Titel: skriv en titel</a></li>
      <li><a href="#dato">Dato: skriv datoen som 2026-11-12</a></li>
    </ul>
  </div>
</div>
```

## App på telefon

- **Trykfeedback (D37).** `u-btn` giver lidt efter (`--press-scale`, 0,97), mens man trykker, og står stille under reduceret bevægelse. Læg ikke en egen `scale` på knapperne.
- **16 px brødtekst (D37).** Sæt `u-page--touch-text` ved siden af `u-page`, så arvet tekst er 16 px på touchskærme. Komponenter med egen størrelse (knapper, metatekst, tabeller) er uændrede. Et tilvalg indtil 1.0, så tætte værktøjer som SparkSpend beholder 14 px.
- **Felter er 16 px.** Det er med vilje: iOS Safari zoomer siden ind, når et felt under 16 px får fokus. Sæt ikke en mindre skrift på `u-field__control`.
- **Bundtabbar.** `u-header__nav--tabbar` lægger menuen nederst under 640 px (`--breakpoint-main`). Headeren løftes over indholdet, men giv ikke headeren eller indholdet en højere `z-index` eller en `view-transition-name` uden at tjekke, at menuen stadig kan trykkes på nederst på en lang side.
- **Installeret som app (hjemmeskærm).** Først da er `viewport-fit=cover` nødvendig i `<meta name="viewport">`, ellers rapporterer iOS ingen safe area, og tabbaren ligger under hjemmelinjen. Med `viewport-fit=cover` skal headeren selv holde afstand til statuslinjen og kameraudskæringen:

```css
.u-header { padding-top: env(safe-area-inset-top, 0px); padding-inline: env(safe-area-inset-left, 0px) env(safe-area-inset-right, 0px); }
```

  En app i en almindelig browserfane skal ikke have `viewport-fit=cover`.
- **Sideskift (view transitions).** Tjek `matchMedia('(prefers-reduced-motion: reduce)')` i JavaScript (D16), og brug `--duration-base` og `--ease-standard`.

## Hvad der deles, og hvad der ikke gør

- **Deles:** tokens og CSS-klasser (`u-`-præfiks), HTML-opskrifter og tilgængelighedsregler.
- **Deles ikke:** JavaScript-komponenter i et bestemt framework. Hver app vælger sin stak frit (i dag SvelteKit, React, PHP med Bootstrap og ren HTML). Et komponentbibliotek i ét framework passer kun til én app. Den valgfri `useful.js` (D36) er framework-neutral og rører kun DOM'en.
- **Uafhængighed:** hver app fastlåser en version og opgraderer, når den selv vil. En fejl i en ny version rammer ingen andre. Se `docs/k5-forslag.md`.

## Versionering

Semantisk versionering: **patch** for rettelser, **minor** for nye tokens eller klasser, **major** for brydende ændringer (omdøbte eller fjernede tokens/klasser, ændrede betydninger). Hver ændring kommer i `CHANGELOG.md`. Udgiv en version ved at hæve `VERSION` (og `package.json`), bygge og skrive posten i `CHANGELOG.md`. Skriv "(udkast)" efter versionen, mens den ikke er merget; fjern det i samme PR, før den merges, for så findes tagget. Når ændringen af `VERSION` lander på main, sætter workflowet `Tag version` tagget (`v0.1.0`) af sig selv, hvis kontrollerne består og tagget ikke findes. Det kan også startes i hånden fra Actions-fanen.

## Ændringer

1. Redigér i `src/`.
2. `npm run build` samler `dist/useful.css` og `docs/useful.css`, kopierer `src/useful.js` til `dist/` og `docs/` (og fejler over 2 kB komprimeret) og bygger `themes/actual-budget/actual.css`.
3. `npm run check` bygger i kontroltilstand og kører kontrastkontrollen. CI gør det samme og fejler, hvis `dist` er forældet eller en parring ikke består.
4. Opdatér `CHANGELOG.md`. Brydende ændring øger hovedversionen.

Kræver Node 20 eller nyere og ingen pakker.

## Hvad der ikke er med endnu

- **Web Components** til header og brugermenu, hvor to apps har brug for samme adfærd. De virker på tværs af frameworks, men koster ved server-rendering i SvelteKit og i React 18. De tages først med, når behovet er dokumenteret.
- **Fælles ikonsæt.** Beslutning D14 siger kun, hvordan ikoner skal bygges.
- **Mørk tilstand.** Er ikke en del af Useful-udtrykket.
- **Logo og baggrund** er kopieret fra SparkSpends `images/`. Bekræft, at de er de rigtige originaler.

## Kilder

Samlet fra `dashboard` (designguide, inventar, godkendte tokens og konvention K5), `SparkSpend` (`includes/style.css`), `clean-text` (clean.useful.dk) og `running-app` (frontend).
