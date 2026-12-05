# aar-site

Dev: `npm install` apoi `npm run dev`. Build: `npm run build`.

## Structura
- `index.html`, `experience.html`, `projects.html`, `insights.html`, `insight.html`, `contact.html`, `404.html`: scrii doar continutul paginii; `<!--BOOT-->`, `<!--NAV-->` si `<!--FOOT-->` sunt inlocuite la build din `vite.config.js` (meniul se schimba intr-un singur loc).
- `src/site.css`: tot designul (tokens, nav, home, pagini interioare, responsive).
- `src/shell.js`: scroll lin (Lenis), cursor custom, tranzitii intre pagini, meniu mobil, ceas Boston, reveal.
- `src/content.js`: continutul implicit (din CV) + interogari Sanity. Pagina se randeaza imediat cu cel implicit, Sanity il inlocuieste cand raspunde.
- `src/liquid.js`: liquid reveal WebGL (hero).
- Design: Bricolage Grotesque + Newsreader (self-hosted, @fontsource-variable), o singura familie, gri rece / negru / cobalt. Efecte: liquid reveal + dezintegrare portret in particule la scroll (home, `src/dissolve.js`), zbor 3D prin pozele de la evenimente (Insights, `src/fly.js`), genie scroll (Projects, `src/genie.js`), clip-path reveal (toate paginile), carusel cilindric cu inertie, tilt si flip (Projects), tunel hyperspace (Contact), grain fin, preloader + cortina de tranzitie.
- Insights: `NOTES` din `src/content.js` (note de la evenimente); articolele din Sanity apar deasupra.

## Poze (public/img/)
Pana apar pozele, locul lor e un gradient. Nume asteptate:
`portrait.jpg`, `equestrian.jpg` (hero; portrait.jpg e folosit si de dezintegrare),
`gift-card-guard.jpg`, `elite-home-fitness.jpg`, `zeushood.jpg`, `mastercard.jpg` (proiecte; imaginea din Sanity are prioritate).

## Sanity (campuri optionale noi)
`siteSettings`: `github`, `x` (apar in Contact). `article`: `category` (eticheta pe card). Timpul de citire se calculeaza din text.
