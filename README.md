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
| `places.mjs` | gazetteer: historical name, modern equivalent, coordinates, region, `names` by period, `ctx` polities by period, `about`, `inst` institutions, `approx` flag |
| `thinkers/*.mjs` | profiles, grouped by world region |
| `relations.mjs` | `[from, to, type, certainty, year, place, description]` |

A thinker has **stays**, which are periods in a place: `[start, end, placeId, category, certainty, description]`. It also has **events**, which are points in time such as publications and encounters. A thinker has no single “home”. For any year the app picks the most specific stay that covers it. The build step splits light data the map needs (`core.json`) from detail that is loaded on demand (`profiles/<id>.json`). It also validates every reference and enforces the **born ≤ 1900** rule, then prints a coverage report by tradition, birth region and century.

Years: negative numbers are BCE. There is no year 0.

## Status and known limits

- **148 thinkers, 680 located episodes, 370 places, 120 relations.** This is a curated first edition, not yet the “progressively comprehensive” database the project aims at. Some years have only a handful of thinkers on the map.
- **Imbalance:** about 45% of thinkers were born in Europe. South Asia, Africa, the Americas, Persianate and Ottoman thought, Tibet, Southeast Asia and women thinkers all need expansion first.
- **Sources:** every profile links to encyclopedia entries (SEP, IEP, Wikipedia and its cited scholarship), and all links are checked by `npm run check-links`. Individual episodes do not yet carry their own citations. Entries were compiled as a draft and should be checked against the scholarly literature.
- Coordinates for regions or disputed sites are flagged `approx` and are not precise locations.
