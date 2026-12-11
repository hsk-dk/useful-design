# DokuWiki i Useful-udtrykket

Til DokuWikis standardskabelon (`dokuwiki`). Foto bag hvide kort, dyb blå header med Useful-flisen, og farver,
skrift og radier efter `src/tokens.css` (v0.11.0). Kun lyst udtryk (D18).

## Sæt det ind

I DokuWikis mappe på serveren:

1. Kopiér `assets/background.jpg` til `lib/tpl/dokuwiki/images/useful-background.jpg`.
2. Kopiér `userstyle.css` til `conf/userstyle.css`. Findes filen i forvejen, så føj indholdet til.
3. Gem filerne, så webserveren kan læse dem.
4. Kør `touch conf/local.php`. DokuWiki giver så stylesheetet en ny adresse. Uden det viser browsere den gamle
   udgave fra deres egen hukommelse, i op til et år, også efter en almindelig genindlæsning. Gør det efter hver ændring.

Står wikien ikke i roden af sit domæne, så ret stien til baggrunden i `userstyle.css`.

## Tilbage igen

Slet `conf/userstyle.css`. Intet i skabelonen er ændret, og begge filer overlever en opgradering af DokuWiki.
