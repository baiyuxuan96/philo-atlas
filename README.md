# Atlas of World Philosophy

An interactive geographical and chronological atlas of philosophical and religious thought, from the earliest documented traditions to 1900.

```
npm run dev        # build the database and serve at http://localhost:5173
npm run build      # validate data/src and write data/build
npm run check-links
```

No dependencies to install: the app is static HTML + ES modules. Leaflet, Leaflet.markercluster, D3, topojson-client and Natural Earth coastlines are loaded from unpkg at runtime.

## What it does

- **Map + timeline.** Choose any year from c. 700 BCE to 1900 (drag, type “350 BCE”, zoom the timeline with the wheel, jump to moments or periods, play/pause with adjustable step and speed). The map shows every thinker alive that year at the place their biography puts them *in that year*.
- **Certainty is visible.** Solid markers are documented, faded ones approximate, dashed ones uncertain or traditional, dotted rings mean “no record for this year, shown at the nearest documented place”.
- **Historical geography.** Place names and political contexts change with the year (Byzantion → Constantinople, Qurṭuba → Córdoba, Edo → Tokyo). The basemap shows coastlines only; modern borders are an optional orientation layer.
- **Profiles.** Chronological life on the map, with episodes, places, polities, certainty and undocumented gaps; click an episode to see it on the map. Life trajectories and animated journeys.
- **Coexistence.** Same city at the same time, within N km, and contemporaries by tradition. All computed, and never presented as contact.
- **Relations.** Teacher, mentor, encounter, correspondence and collaboration (personal, so evidence of contact is required) are kept apart from influence and critique (textual). Each has a certainty grade, and optional lines on the map connect living partners.
- **Cities.** Political context through time, institutions, a presence chart and the city’s intellectual history. The “intellectual centres” layer shows a density of thinkers active within ±25 years, derived from the episodes.
- **Network.** All relationships laid out by lifetime (x) and tradition (y).
- **Compare worlds.** Synchronised regional (or tradition) maps for the selected year, with any documented cross-world links.
- **Search and filters.** Search covers thinkers, alternative names, places (including historical names), traditions, areas, periods and years. Filters work across family, religious tradition, school, area and region, with OR inside a group and AND across groups. The URL hash records the state, so any view can be shared.

## Data model (`data/src`)

| File | Contents |
|---|---|
| `taxonomy.mjs` | families (colours), traditions/schools, areas, regions, episode categories, certainty levels, relation types, periods, timeline moments |
| `places.mjs`, `places-*.mjs` | gazetteer (split by world region): historical name, modern equivalent, coordinates, region, `names` by period, `ctx` polities by period, `about`, `inst` institutions, `approx` flag |
| `thinkers/*.mjs` | profiles, grouped by world region |
| `relations.mjs`, `relations-*.mjs` | `[from, to, type, certainty, year, place, description]` |

A thinker has **stays**, which are periods in a place: `[start, end, placeId, category, certainty, description]`. It also has **events**, which are points in time such as publications and encounters. A thinker has no single “home”. For any year the app picks the most specific stay that covers it. The build step splits light data the map needs (`core.json`) from detail that is loaded on demand (`profiles/<id>.json`). It also validates every reference and enforces the **born ≤ 1900** rule, then prints a coverage report by tradition, birth region and century.

Years: negative numbers are BCE. There is no year 0.

## Status and known limits

- **1,037 thinkers, 2,912 located episodes, 1,250 places, 825 relations.** The third edition filled gaps of comparable importance everywhere: medieval, Renaissance and early modern Europe (Campanella, Bacon, Galileo, Suárez, Grotius…), the Enlightenment and German Idealism (Fichte, Herder, Schiller, Schleiermacher…), 19th-century and early 20th-century philosophy born before 1900, Russia, further Chinese, Korean and Japanese thinkers (Su Shi, Ouyang Xiu, Sima Guang, Mazu, Hakuin…), Indian darśana and bhakti, Tibet, Central Asia, the Ottoman and Arab worlds, rabbinic and Hasidic Judaism, the Church Fathers and the Christian East, and West and Southern Africa.
- The second edition had added some 460 thinkers, mostly pre-modern and outside Europe. The second edition’s additions included Vedic, Śramaṇa, darśana, Jain, Buddhist, Kashmir Śaiva, bhakti and Sikh thinkers; Tibetan masters; the Hundred Schools, Wei–Jin, Chinese Buddhism and Daoism, Song–Ming and Qing thought; Korea, Japan and Vietnam; early Islamic law and theology, Sufism, Ismāʿīlī, post-classical Iranian and Ottoman thought; the Malay world; Syriac, Armenian, Georgian and Byzantine thinkers; rabbinic, kabbalist and Hasidic Judaism; the Sahel and Sokoto; the Black Atlantic; Nahua, Andean and colonial American thought.
- **Still thin:** sub-Saharan Africa (oral traditions are hard to place on a map of individuals), the Americas before 1500, Southeast Asia, Central Asia, and women thinkers. About 90 early thinkers have no known birthplace and appear only from their first documented episode.
- **Sources:** every profile links to encyclopedia entries (SEP, IEP, Wikipedia and its cited scholarship), and all links are checked by `npm run check-links`. Individual episodes do not yet carry their own citations. Entries were compiled as a draft and should be checked against the scholarly literature.
- Coordinates for regions or disputed sites are flagged `approx` and are not precise locations.
