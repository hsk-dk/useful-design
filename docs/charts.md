# Diagrammer

Gælder alle apps med diagrammer. Erfaringerne er fra SparkSpend, hvor reglerne er afprøvet mod rigtige produktionsdata. Kravene i D23 kontrolleres af `scripts/check-contrast.mjs`.

## Farver: hvilke og hvornår (D12, D23, D24)

| Situation | Brug |
|---|---|
| Op til fire serier med fast betydning (fx "mine løb", "min varmepumpe") | `--data-1` til `--data-4`. Første serie er altid blå. De kan stå som tekst. |
| Mere end fire serier, fx ét år pr. linje, eller mange kategorier | `--series-1` til `--series-6`, i rækkefølge. Kun til linjer og flader, ikke til tekst. |
| Et fortløbende tidsforløb (år, uger) som serie | `--series-*`. Genbrug ikke domænefarverne som identitet, for hvis et år også er blåt, læses det som "mit løb" eller "EV". |

Hvorfor lysstyrke og ikke kun farvetone: de fire `--data-*` har næsten samme lysstyrke, så for en, der ser kontrast frem for farvetone (fx rød-grøn-farveblind), bliver naboer til samme gråtone. `--series-*` er trinnet i lysstyrke og har også delta E 30 parvis under fire slags farvesyn. Det blev først opdaget med rigtige data: SparkSpends første seks årsfarver bestod en ren afstandskontrol, men marineblå og mørk rød havde samme lysstyrke.

Paletten har seks farver og er kun målt for seks. Har et diagram flere serier, så vis de seks vigtigste (fx de nyeste år) eller brug et lille diagram pr. serie.

## Markørform pr. serie (D11, D23)

Farve alene bærer aldrig en serie. Linjer får et punkt i denne rækkefølge: cirkel, trekant, firkant, rombe, kryds, stjerne (Chart.js: `circle`, `triangle`, `rect`, `rectRot`, `crossRot`, `star`). Det samme gælder forklaringen: markøren står ved siden af farven.

```js
const SERIES_COLORS = ['--series-1', '--series-2', '--series-3', '--series-4', '--series-5', '--series-6']
  .map((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim());
const SERIES_POINTS = ['circle', 'triangle', 'rect', 'rectRot', 'crossRot', 'star'];
datasets.forEach((ds, i) => { ds.borderColor = SERIES_COLORS[i]; ds.pointStyle = SERIES_POINTS[i]; ds.pointRadius = 4; });
```

## Tekstalternativ (D26)

Et diagram er tavst for en skærmlæser. Giv hvert diagram `role="img"` og en `aria-label` med: titel, art, antal punkter og for hver serie laveste, højeste og seneste værdi. Cirkeldiagrammer siger hver skives andel.

Regler, der blev rettet efter fejl:

- **Manglende værdi er ingen værdi.** `Number(null)` er 0, og så læses et hul som et rekordlavt punkt. Filtrér `null` og `undefined` fra, før du tager min og maks.
- **Andele summer til 100.** Afrund med størst-rest-metoden, ellers står der 33 %, 33 %, 33 %.
- **Et ufuldstændigt år er ikke "laveste".** Skriv "hidtil" eller udelad det fra laveste og højeste, ellers fortæller teksten, at året var rekordlavt.
- **Sparklines** har punkter 0, 1, 2. Det er ikke et interval, der er værd at læse op.
- Hold teksten under cirka 480 tegn.

Én global plugin gør, at et diagram, der laves i morgen, også har teksten (Chart.js):

```js
function chartText(title, labels, datasets) {
  const nums = (ds) => ds.data.filter((v) => v !== null && v !== undefined).map(Number).filter(Number.isFinite);
  const fmt = (v) => new Intl.NumberFormat('da-DK', { maximumFractionDigits: 1 }).format(v);
  const parts = datasets.slice(0, 6).map((ds) => {
    const n = nums(ds);
    if (!n.length) return `${ds.label}: ingen værdier`;
    return `${ds.label}: laveste ${fmt(Math.min(...n))}, højeste ${fmt(Math.max(...n))}, seneste ${fmt(n[n.length - 1])}`;
  });
  return `${title}. Kurvediagram med ${labels.length} punkter. ${parts.join('. ')}.`;
}
Chart.register({
  id: 'a11yLabel',
  afterUpdate(chart) {
    chart.canvas.setAttribute('role', 'img');
    chart.canvas.setAttribute('aria-label', chartText(chart.canvas.dataset.a11yTitle || 'Diagram', chart.data.labels, chart.data.datasets));
  },
});
```

Diagrammer, der er en div fuld af SVG (fx ApexCharts), læses brik for brik. Sæt `role="img"` og en `aria-label` på beholderen.

## Spring til indhold og overskrifter (D26)

- `u-skip-link` er første stop i tabrækkefølgen. Flytter appen siden i `#hash` (en router), så fang klikket og sæt fokus på `<main tabindex="-1">` uden at ændre adressen.
- Ét skjult `h2` (`u-visually-hidden`) pr. visning og kortenes titler som `h3`, så rækkefølgen er h1, h2, h3.
- Navngiv menuer (`aria-label`), markér valgt side med `aria-current="page"` og knapper, der slår en visning eller serie til og fra, med `aria-pressed`.

## Varmeskala i matricer og kalendere (D28)

Brug `--heat-1…5` (`u-heat--1…5`), når hvert felt har en værdi, der kan trappes, fx antal der kan deltage på et tidspunkt. Brug dem ikke til status (D11) eller til serier (D23).

- **Værdien står i feltet som tekst** (`7/9` eller `78 %`). Farven støtter, men bærer aldrig tallet alene.
- **Del værdien i fem lige store intervaller** af det mulige, ikke af det højeste, der tilfældigvis findes. Sæt trin 5 til "alle kan", så fuld deltagelse altid er det mørkeste felt. Vis forklaringen (trin og interval) ved matrixen.
- **"Ingen værdi" er `u-heat--none`** (skraveret), aldrig trin 1 og aldrig 0 (D26). Et ikke-besvaret tidspunkt er ikke det samme som et "nej".
- Felterne er `u-heat`, har kant og er mindst 44 px (36 px med `u-pointer-aware` og mus). Klikbare felter er `<button>`, og matrixen er en `<table>` med `<th scope>` for række og kolonne.
- Matrixen har et tekstalternativ og kan vises som liste (D26).

### Varmeskala i en domænefarve (D32)

Hvis matrixen hører til ét domæne, der har sin egen farve i appen (pris, elbil, varmepumpe), kan skalaen have den farve, så farven fortæller hvilken slags data der er tale om. Sæt `u-heat-scale--2`, `--3` eller `--4` på tabellen: cellerne (`u-heat--1…5`) bruger så turkis, violet eller rav i stedet for blå. Teksten, kanten og skraveringen for "ingen værdi" er de samme som i D28.

- **Udled skalaen, aflæs den ikke.** Trin 1 til 5 er farven ved L* 96, 81, 65, 46 og 28 (fra hvid mod farven, og fra farven mod sort for de mørke trin). Brug `node scripts/heat-scale.mjs '#rrggbb'` for en farve, appen selv har; scriptet skriver CSS og måler D28's krav. Består farven ikke (delta E, tekst eller kant), skal farven ændres, ikke trinene finjusteres i hånden.
- **Samme farve, samme domæne i hele appen** (D24). En skala i appens elbilfarve må ikke bruges til noget andet end elbil, og en matrix med to domæner skal bruge den blå skala.
- **Ét domæne pr. matrix.** Skal to skalaer sammenlignes, så brug samme interval for begge og vis forklaringen ved hver.

```html
<table class="u-heat-scale--2">
  <caption>Ladninger pr. time</caption>
  <tbody><tr><td><span class="u-heat u-heat--4">7</span></td></tr></tbody>
</table>
```

```html
<table>
  <caption>Hvor mange kan, pr. tidspunkt</caption>
  <thead><tr><th scope="col">Tirsdag 8. dec. 09:00</th></tr></thead>
  <tbody><tr><td><span class="u-heat u-heat--4">7/9</span></td></tr></tbody>
</table>
```
