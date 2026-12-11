# Authentik: login-siden i Useful-udtrykket

Til Authentik 2026.8. Farver, skrift, radier og klikmål følger `src/tokens.css` (v0.11.0), men er skrevet
direkte i `authentik.css`, fordi arket indsættes i Authentik og ikke kan hente noget herfra. Kun lyst udtryk (D18).

## Sæt det ind

1. **Customization → Files:** upload `assets/background.jpg`, `assets/logo.svg` (favicon) og `useful-logo-ink.svg`
   eller `assets/useful-logo.svg` (logo). Brug evt. egne filnavne som `useful-background.jpg` og `useful-favicon.svg`.
2. **System → Brands →** dit brand:
   - *Logo*, *Favicon* og *Default flow background*: kun filnavnet, uden sti.
   - *Custom CSS*: hele `authentik.css`.
   - *Attributes*, så login ikke skifter til mørk:

     ```yaml
     settings:
       theme:
         base: light
     ```

## Godt at vide

- **Billeder kan ikke skrives ind i CSS.** Fra Authentik 2025.12 får uploadede filer adresser med en nøgle, der udløber.
- **Arket gælder også admin.** Værdierne sættes derfor som variabler på `ak-flow-executor`, og reglerne falder
  tilbage til Authentiks standard udenfor.
- **Selectorer som `body[data-ak-page="login"]` virker ikke** i 2026.8. Indholdet ligger i shadow DOM, og Authentik
  lægger brandets CSS ind i hvert element.
- **Test efter hver opgradering** af Authentik, både på pc og telefon, i et privat vindue. Klassenavnene er
  Authentiks egne og kan ændre sig.
- Logoet i `useful-logo-ink.svg` er `assets/useful-logo.svg` i tekstfarven `#243140`, så det kan ses på hvidt.
