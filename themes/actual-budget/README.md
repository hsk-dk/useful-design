# Useful-tema til Actual Budget

Et tema, der giver [Actual Budget](https://actualbudget.org) Useful-udtrykket: papirgrå side, hvide kort og tabeller, Useful-blå knapper og fokus, natblå sidebjælke (D31), mærkefarverne til beskeder (D20) og systemskriften (D6). Gode og dårlige beløb bruger `--text-good` og `--text-bad`, og rapporterne bruger datafarverne og seriefarverne (D23, D24).

![Budget](preview/budget.png)

| Konto | Rapporter | Telefon |
|---|---|---|
| ![Konto](preview/account.png) | ![Rapporter](preview/reports.png) | ![Telefon](preview/mobile.png) |

Skærmbillederne er taget i Actual 26.12.0 med demobudgettet.

## Sådan installerer du det

Afprøvet i Actual 26.12.0, hvor tilpassede temaer er en almindelig indstilling. I ældre versioner skal **Custom themes** først slås til under **Settings** → **Experimental**.

1. Åbn `actual.css` og kopiér hele indholdet. Tag filen fra et tag, fx `https://github.com/hsk-dk/useful-design/blob/v0.9.0/themes/actual-budget/actual.css`, ikke fra `main`.
2. I Actual: **Settings** → **Themes** → vælg **Custom theme** i listen **Theme**.
3. Vælg ikke noget i kataloget. Indsæt teksten i feltet **Additional CSS overrides**, og tryk **Apply**.
4. Temaet virker med det samme. Står der en fejl under feltet, er filen ikke kopieret helt.

Fjern temaet ved at tømme feltet og trykke **Apply**.

## Hvad det ikke kan

- **Kun lyst tema.** Mørk tilstand er ikke en del af Useful-udtrykket (se README i roden). Temaet sætter alle de farver, der ellers følger grundtemaet, så det også ser lyst ud, når telefonen er i mørk tilstand og Theme står på System default. Det er afprøvet med Light og Dark.
- **Kun farver og skrift.** Actual tager kun imod farver, tal og skriftnavne i én `:root`-blok: ingen `url()`, gradienter, skygger, radier eller afstande. Derfor er Useful-baggrundsfotoet, header-gradienten og de runde 14 px-hjørner ikke med. Actuals egne hjørner og afstande står, som de er.
- **Ingen u-klasser.** Actual er et React-program med sin egen opmærkning. Temaet sætter Actuals farvevariabler til Useful-tokens, det bruger ikke `useful.css`.

## Hvordan filen bliver til

`actual.css` er genereret. Redigér den ikke i hånden.

- `scripts/build-actual-theme.mjs` har tabellen over, hvilket Useful-token hver af Actuals variabler får (fx `--color-accent` får `--color-action-strong`). Værdien læses fra `src/tokens.css`, så et ændret token kommer med ved næste `npm run build`.
- Kommentaren efter hver linje i `actual.css` viser, hvilket token værdien kommer fra.
- `npm run check` (og CI) fejler, hvis filen er forældet, hvis Actual ville afvise den (samme regler som Actuals egen kontrol), eller hvis en af 40 tekst- og grafikparringer falder under WCAG 2.2 AA.
- Variabler, der ikke står i tabellen, følger Actuals lyse tema. Actuals liste over variabler: <https://actualbudget.org/docs/custom-themes-variables>.

## Ny version af Actual

Actual kan tilføje eller omdøbe variabler. Er noget kommet til at se forkert ud efter en opdatering af Actual:

1. Find variablen i Actuals liste (linket ovenfor).
2. Tilføj den til tabellen i `scripts/build-actual-theme.mjs` med det token, der passer. Mangler der et token, så tilføj det først i `src/tokens.css` som en almindelig ændring af designsystemet.
3. Kør `npm run build` og `npm run check`, og opdatér skærmbillederne.
