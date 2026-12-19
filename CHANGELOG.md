# Changelog

## Uden ny version

- Dokumentationen passer til koden: README har appliste og låsemetode pr. app og et afsnit om apps på telefon, `docs/migration.md` er en statustabel, og `docs/decisions.md` siger, hvilke beslutninger der er valgfri eller delvist afløst. "(udkast)" er fjernet fra taggede versioner.
- Nyt tema `themes/authentik/` til Authentiks login-side (2026.8). Pakken og `dist/useful.css` er uændret.
- Nyt tema `themes/dokuwiki/` til DokuWikis standardskabelon.

## 0.14.1

Rettelse. Ingen ændringer i CSS'en ud over versionsbanneret.

- `useful.js` er typet med JSDoc og består `tsc --checkJs --strict`. Før fejlede en kopi i en app med `checkJs` (SvelteKit-standard) appens typetjek. Opførslen er den samme.
- CI kører typetjekket på `src/useful.js`.

## 0.14.0

Ny mindre version. Ingen klasser eller tokens er fjernet, men to ting ser anderledes ud i alle apps, der opgraderer: headeren er natblå, og knapper giver efter, når man trykker.

- Ny beslutning D35: `u-header` er natblå (`--color-night`) som standard, også bundtabbaren og ikonet i handlingens skive. D1's blå gradient findes som `u-header--gradient` og udfases; sæt den for at beholde det gamle udseende indtil videre. `u-header--night` virker stadig, men ændrer ikke længere noget.
- Ny beslutning D36: valgfri `dist/useful.js` (ES-modul, ingen afhængigheder, 1,9 kB komprimeret) med `toast()` og `confirmDialog()`. Den følger opskrifterne fra 0.13.0: en toast med handling bliver, til den bruges, og dialogen er native `<dialog>`. `npm run build` fejler, hvis filen kommer over 2 kB komprimeret. Stilguiden bruger den selv.
- Ny beslutning D37: trykfeedback på `u-btn` (`scale: var(--press-scale)`, 0,97, 150 ms, slået fra under reduceret bevægelse) og `u-page--touch-text`, der gør brødtekst 16 px på touchskærme. Teksten er et tilvalg indtil 1.0.
- Nyt token `--press-scale`.
- Kontrastkontrollen navngiver parringerne efter D35 (natblå er standard, gradienten er varianten). Ingen nye farver.
- Fra panelreviewet af useful-design (2026-12-18). Henrik sagde ja til alle fire åbne spørgsmål.

## 0.13.0

Ny mindre version. Ingen brydende ændringer: alt nyt er valgfrit, men toast-opskriften i README opfører sig anderledes.

- Ny beslutning D34: bekræftelse, tabel og formulardele er fælles komponenter.
- Ny `u-dialog` (`__title`, `__body`, `__actions`) på native `<dialog>` med `showModal()`: fokusfælde, Escape og en baggrund i `--color-backdrop`. Kommer ind på 250 ms (D16). På telefon er knapperne fuld bredde. Opskrift med `confirmDialog()` i README.
- Ny `u-table` med højrestillede tal (`u-num` på cellen) og `u-table-scroll` (`__hint`), der ruller en bred tabel i sin egen boks. Hinten vises kun under 640 px.
- `textarea.u-field__control` har mindst `--textarea-min-height` (5,5rem) og kan kun gøres højere; `select.u-field__control` har en pil tegnet med tokens (browserens egen i tvungne farver).
- Ny `u-fieldset` (`__legend`) og `u-error-summary` (`__list`) til en fejloversigt øverst i en formular.
- Nye tokens `--z-header`, `--z-toast`, `--z-skip-link` (bruges nu af tabbar, toast og spring-til-indhold i stedet for 20, 30 og 100), `--color-backdrop` og `--textarea-min-height`.
- Toast-opskriften i README og stilguiden: en toast med handling (Fortryd) forsvinder ikke længere efter 8 sekunder, men bliver, til den bruges, lukkes eller afløses af en ny (WCAG 2.2.1). Uden handling går den stadig efter 5 sekunder. Apps, der har kopieret opskriften, ændrer sig ikke, før de selv retter deres kopi.
- Kontrastkontrollen har fire nye parringer (dialog, tabelhoved, pilen i valglisten, links i fejloversigten).
- Fra panelreviewet af useful-design (2026-12-18), hvor Overlap og Ønskeseddel havde ens lokale kopier af tekstfelt, fieldset, tabel og fejloversigt.

## 0.12.1

Rettelse. Ingen nye klasser og ingen brydende ændringer, men felter og deres tekst ser lidt anderledes ud i alle apps.

- Rettet: tekst i `u-field__control` (`input`, `select`, `textarea`) er nu 16 px (`--text-md`). Før arvede feltet 14 px, og iOS Safari zoomer siden ind, når et felt under 16 px får fokus.
- `u-field__hint` og `u-field__error` er 14 px (`--text-sm`) i stedet for 12 px: fejlen er det, man skal læse.
- Systemet følger sin egen regel om tokens: `u-field` har `gap: var(--space-2)` (8 px, før 6 px), og `u-notice__level` bruger `--text-xs` (12 px, før 13 px).
- `--breakpoint-main` er 40rem (640 px) i stedet for 768 px, så tokenet siger det samme som bundtabbaren, toasten og indikatoren. Ingen app læser tokenet.
- Stilguiden viser et tekstområde under Felter.
- Fra panelreviewet af useful-design (2026-12-18).

## 0.12.0

Ny mindre version. Ingen brydende ændringer: alt nyt er valgfrit, men rettelserne af bundtabbaren gælder alle, der bruger den.

- Ny beslutning D33: én fremhævet handling i navigationen.
- Ny `u-header__icon`: et 24 px SVG-ikon i et headerlink (D14). Ved siden af etiketten i headeren, over den i bundtabbaren på telefon.
- Ny `u-header__link--action`: appens hovedhandling (fx "Nyt ønske") som et link i navigationen. Ser ud som en headerknap på store skærme; i bundtabbaren står ikonet i en hvid skive.
- Rettet: bundtabbaren kunne ligge under sidens indhold, når headeren eller indholdet havde sin egen stablingskontekst (fx `view-transition-name`). Så kunne man hverken se eller trykke på menuen på lange sider. Headeren løftes nu over indholdet, når den har en bundtabbar.
- Rettet: bundtabbaren holder afstand til iPhones hjemmelinje (`safe-area-inset-bottom`), og med `u-header--night` er den natblå som headeren i stedet for den lysere gradient.
- Kontrastkontrollen har tre nye parringer (handlingsikon i skiven, også på natblå, og etiketter på natblå).
- Foreslået af Ønskeseddel efter de første brugeres feedback (2026-12-13).

## 0.11.0

Ny mindre version. Ingen brydende ændringer: alt nyt er valgfrit, og `u-grid` ser ud som før.

- Ny `u-check` (`__hint`) med `u-checks` og `u-checks--grid`: afkrydsningsfelt og radioknap, hvor hele etiketten er klikmålet (44 px, 36 px med `u-pointer-aware` og mus). Boksen er `--check-size` (20 px) i handlingsfarven.
- Ny `u-disclosure` til `details`/`summary`: overskriften er et fuldt klikmål med synligt fokus. Før var en native summary omkring 22 px høj, under WCAG 2.5.8.
- Nye tokens `--check-size`, `--grid-min-narrow` (14rem), `--grid-min` (16rem) og `--grid-min-wide` (22rem). `u-grid` læser `--grid-min`, og ny `u-grid--wide` giver bredere kolonner til kort med formularer.
- Foreslået af dashboardets panelreview af Opsætning (2026-12-10), hvor siden havde egne mål for afkrydsning, fold-ud og kortkolonner.
- Stilguiden viser de nye klasser.

## 0.10.0

Ny mindre version. Ingen brydende ændringer: alt nyt er valgfrit, og bløde skift følger `prefers-reduced-motion` som før.

- D16 er udvidet: hvad der må bevæge sig (svar på noget, brugeren selv gjorde), hvad der aldrig må (løkker undtagen indlæsning, pulserende status, farve som betydning, skjult indhold, der venter på animation), og at animation i JavaScript selv skal tjekke reduceret bevægelse.
- `u-tab` og `u-header__link` skifter farve og kant blødt (`--duration-fast`, 150 ms). Det eneste, en app ser uden at vælge noget.
- Ny `u-segmented` (`__option`): segmenteret valg med rigtige radioknapper, fx gitter eller liste. 44 px høj, 36 px med `u-pointer-aware` og mus.
- Ny `u-indicator` til `u-tabs`, `u-header__nav` og `u-segmented`: markeringen glider til det valgte (`--duration-base`, 250 ms). Kun CSS (anchor positioning); uden understøttelse, i bundtabbaren og i høj kontrast står elementets egen faste markering, som før.
- Ny `u-toast` i en `u-toast-region` (`__message`, `__action`, `__close`, `--leaving`): kort bekræftelse med højst én handling, fx Fortryd. Natblå med hvid tekst (samme parring som D31, 15,18 til 1, nu også i kontrastkontrollens navn). Opskrift med script i README.
- Stilguiden viser de nye klasser, og fanerne og headeren i guiden bruger indikatoren.

## 0.9.0

Ny mindre version. Ingen ændringer i `useful.css` ud over versionsnummeret: apps behøver ikke opgradere.

- Nyt tema til Actual Budget: `themes/actual-budget/actual.css` med vejledning og skærmbilleder. Det sætter 203 af Actuals farvevariabler og skriften til Useful-tokens (papirgrå side, Useful-blå handling og fokus, natblå sidebjælke, mærkefarver, data- og seriefarver). Kun lyst tema.
- Nyt script `scripts/build-actual-theme.mjs`, der bygger temaet fra `src/tokens.css`. `npm run build` bygger det, og `npm run check` (og CI og tag-workflowet) fejler, hvis det er forældet, hvis Actuals egen kontrol ville afvise det, eller hvis en af 40 parringer falder under WCAG 2.2 AA.

## 0.8.0

Ny mindre version. Ingen brydende ændringer: alt nyt er valgfrit.

- Ny beslutning D32: varmeskala i en domænefarve, udledt efter en fast regel (L* 96, 81, 65, 46, 28).
- Nye klasser `u-heat-scale--2`, `--3` og `--4`, der giver varmeskalaen turkis, violet eller rav (`--data-2…4`). Uden klasse er skalaen blå som før.
- Nyt script `scripts/heat-scale.mjs`, der udleder og måler en skala for en apps egen domænefarve.
- Kontrastkontrollen tester, at hver skala er præcis den udledte for sit `--data-N`, og at den består D28 (9 L* mellem trin, delta E 10, tekst 4,5 til 1, kant 3 til 1).
- Foreslået af SparkSpend, hvis varmetabeller farves efter domæne (pris og elbil).
- Rettet: `u-wordmark__mark` er nu flisen fra det store Useful-logo (ramme, tre skrå og to lodrette streger). Før var det en ramme med én skrå streg, der hældte den forkerte vej. Mærket er 27 × 20 px (før 22 × 16) og tegnes som maske, så det stadig følger `currentcolor`. Ny kilde-SVG: `assets/useful-mark.svg`.

## 0.7.0

Ny mindre version. Ingen brydende ændringer: alt nyt er valgfrit.

- Ny beslutning D31: fælles brandlag fra useful.dk.
- Nye tokens `--color-night`, `--color-on-night`, `--color-on-night-muted`, `--color-paper`, `--hero-overlay`, `--blueprint-line`, `--feature-gradient`, `--radius-xl` og `--shadow-lift`.
- Nye klasser `u-header--night`, `u-wordmark` (`__mark`, `__name`, `__app`, `--ink`), `u-hero` (`__inner`, `__eyebrow`, `__title`, `__lead`), `u-footer` (`__inner`, `__tagline`, `__links`, `__link`), `u-page--paper`, `u-card--brand` og `u-card--feature`.
- Kontrastkontrollen har ni nye parringer for natblå, papirgrå og feature-kortet.
- Bygger videre på 0.6.0-kladden (D28 til D30), som ikke er tagget endnu.

## 0.6.0

Ny mindre version. Ingen brydende ændringer: alt nyt er valgfrit.

- Nye tokens `--heat-1` til `--heat-5`, `--heat-on-1` til `--heat-on-5`, `--heat-border` og `--heat-none` (D28): varmeskala til matricer og kalendere.
- Ny modifikator `u-header--light` (D29): hvid appheader til login og offentlige sider (D1). Bruger kun eksisterende tokens; to nye kontrolpunkter i kontrastkontrollen.
- Nye klasser `u-heat`, `u-heat--1…5` og `u-heat--none` (skraveret "ingen værdi"). Størrelsen følger `u-pointer-aware` (D25).
- Kontrastkontrollen tester tekst på hvert trin, kanten, lysstyrketrin og farveblinde-afstand.
- Ny beslutning D30: dansk og engelsk brugerflade er tilladt, når målgruppen kræver det. Dansk er stadig standard (D19). Kun dokumentation, ingen nye tokens eller klasser.
- Ny beslutning D28 og et afsnit om varmeskala i `docs/charts.md`.

## 0.5.0

Ny mindre version. Ingen brydende ændringer: alt nyt er valgfrit.

- Ny valgfri modifikator `u-card--spotlight` (D27): et blødt lys følger markøren over kortet. Kun pynt, kun med `hover: hover`. Eksempel i README.
- README og `docs/migration.md` har den faktiske status for Running, SparkSpend og portalen.

## 0.4.0

Ny mindre version, fra SparkSpends overgang til pakken. Ingen brydende ændringer: alt nyt er tilføjet, og ingen app ændrer sig uden at vælge det.

- Nye tokens `--series-1` til `--series-6` (D23): datafarver til flere end fire serier, trinnet i lysstyrke. Kontrastkontrollen tester 3:1 mod hvid, delta E 30 parvis for fire slags farvesyn, 14 L* mellem de tre første og 8 L* mellem naboer.
- Nyt token `--target-size-fine` (36 px) og valgfri klasse `u-pointer-aware` (D25): klikmål 36 px med mus og 44 px med finger (`pointer: coarse`). Uden klassen er alt som før (D21).
- Ny `docs/charts.md` (D23, D24, D26): markørform pr. serie, domænefarver mod årsserier, tekstalternativ til diagrammer med kode, og spring-til-indhold.
- Nye beslutninger D23 til D26. Stilguiden viser seriefarverne og nævner `u-pointer-aware`.

## 0.3.0

Ny mindre version, samlet fra homelab-portalens overgang til pakken. Ingen brydende ændringer: alt nyt er tilføjet, og eksisterende klasser virker som før.

- Ny logoudgave: `assets/useful-logo-light.svg` (hvid) til den blå header.
- Ny modifikator `u-header__nav--tabbar`: primær navigation bliver en bundtabbar på telefon (D9). Frivillig, så en eksisterende header ikke ændrer sig.
- Ny `u-card__action` til et sekundært link i et interaktivt kort. Kun linkets eget område er klikbart, mens `u-card--interactive a::after` stadig strækker det primære link.
- Ny komponent `u-loading` (spinner og tekst, til `role="status"`). Bevægelsen følger reduced-motion-reglen.
- Ny `u-notice--info`, og `u-notice__level` har layout til et ikon eller en form.
- Migreringsplanen advarer om, at `.u-page` ændrer tekststørrelse og linjehøjde (D10).
- README: Running og homelab-portalen bruger pakken.

## 0.2.0

Ny mindre version. Ingen brydende ændringer.

- Nye tokens: `--text-warn` og seks sæt mærkefarver (`--chip-{good,warn,bad,neutral,info,optional}-{bg,border,text}`).
- Ny komponent: `u-chip` med varianterne `--good`, `--warn`, `--bad`, `--info` og `--optional` (neutral er standard).
- Kontrastkontrollen tester nu også mærkerne og `--text-warn`.
- Nye beslutninger D20 (mærker), D21 (alle knapper mindst 44 px) og D22 (`--text-warn`).

## 0.1.0

Første samling af Useful-designsystemet.

- Tokens: godkendte tokens fra dashboardet (2026-10-01), udvidet med typeskala, fokus-outline, appheader-gradient, datafarver, tekstfarver til godt/dårligt, tre indholdsbredder, bevægelse og kortskygge.
- Komponenter (`u-`-præfiks): `u-page`, `u-container`, `u-panel`, `u-header`, `u-btn`, `u-tabs`/`u-tab`, `u-card`, `u-tile`, `u-status`, `u-badge`, `u-notice`, `u-field`, `u-skeleton`, `u-empty`, `u-delta` og typografi- og layouthjælpere.
- Stilguide med levende eksempler (`docs/index.html`).
- Kontrastkontrol (WCAG 2.2 AA) af alle token-parringer og automatisk kontrol af, at `dist` er opdateret.
- 19 designbeslutninger (`docs/decisions.md`), migreringsplan pr. app og forslag til ny K5.
