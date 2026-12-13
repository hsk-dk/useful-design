# useful-design

Fælles designsystem for Useful-apps: **tokens**, **framework-neutrale CSS-komponenter** og **stilguiden**. Formålet er, at Running, Homelab-portalen, SparkSpend og clean.useful.dk ser ud og opfører sig som samme familie, uden at de skal bruge den samme teknologi.

> Status: **udkast 0.10.0.** Beslutningerne er truffet ud fra en gennemgang af de fire apps (se `docs/decisions.md`). Running, homelab-portalen og SparkSpend bruger pakken (Running og portalen som npm-afhængighed fra et tag, låst med hash; SparkSpend som kopi af `dist/useful.css`). Overlap bruger det også (kopi, låst med checksum). clean.useful.dk mangler.

## Hvad der er her

| Mappe / fil | Indhold |
|---|---|
| `dist/useful.css` | **Den fil, apps tager i brug.** Tokens, basisstil og komponenter i én fil med versionsbanner. Genereres, redigér den ikke. |
| `src/` | Kilden: `tokens.css`, `base.css`, `components.css`. |
| `docs/index.html` | Stilguiden med levende eksempler og kopierbar HTML. |
| `docs/decisions.md` | De 27 designbeslutninger med begrundelse og konsekvens for hver app. |
| `docs/charts.md` | Diagrammer: seriefarver og markører, domænefarver mod årsserier, tekstalternativ med kode, spring-til-indhold. |
| `docs/migration.md` | Tjekliste pr. app. |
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
5. Kør `node scripts/check-version.mjs din/useful.css` for at se, om du er bagud.

Eksempel:

```html
<link rel="stylesheet" href="/css/useful.css">
<body class="u-page" style="--u-background-image: url('/img/background.jpg')">
  <header class="u-header"> … </header>
  <main class="u-container">
    <div class="u-card"><h2 class="u-card__title">Titel</h2></div>
  </main>
</body>
```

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

**Toast.** Én region direkte i `body` fra start (en forælder med `backdrop-filter`, som `u-panel`, fanger `position: fixed`). Toasten bekræfter noget, brugeren lige gjorde, med højst én handling. Den bliver, mens markøren eller fokus er på den. Fejl og ting, der skal læses, hører til i `u-notice`.

```html
<div class="u-toast-region" role="status" aria-live="polite"></div>
<script>
function toast(text, action) {            // action: { label: 'Fortryd', run() { … } }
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
  document.querySelector('.u-toast-region').append(t);
  let timer; const start = () => { timer = setTimeout(close, action ? 8000 : 5000); }; const stop = () => clearTimeout(timer);
  t.addEventListener('pointerenter', stop); t.addEventListener('pointerleave', start);
  t.addEventListener('focusin', stop); t.addEventListener('focusout', start);
  start();
}
</script>
```

## Hvad der deles, og hvad der ikke gør

- **Deles:** tokens og CSS-klasser (`u-`-præfiks), HTML-opskrifter og tilgængelighedsregler.
- **Deles ikke:** JavaScript-komponenter i et bestemt framework. Hver app vælger sin stak frit (i dag SvelteKit, React, PHP med Bootstrap og ren HTML). Et komponentbibliotek i ét framework passer kun til én app.
- **Uafhængighed:** hver app fastlåser en version og opgraderer, når den selv vil. En fejl i en ny version rammer ingen andre. Se `docs/k5-forslag.md`.

## Versionering

Semantisk versionering: **patch** for rettelser, **minor** for nye tokens eller klasser, **major** for brydende ændringer (omdøbte eller fjernede tokens/klasser, ændrede betydninger). Hver ændring kommer i `CHANGELOG.md`. Udgiv en version ved at hæve `VERSION` (og `package.json`), bygge og skrive posten i `CHANGELOG.md`. Når ændringen af `VERSION` lander på main, sætter workflowet `Tag version` tagget (`v0.1.0`) af sig selv, hvis kontrollerne består og tagget ikke findes. Det kan også startes i hånden fra Actions-fanen.

## Ændringer

1. Redigér i `src/`.
2. `npm run build` samler `dist/useful.css` og `docs/useful.css` og bygger `themes/actual-budget/actual.css`.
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
