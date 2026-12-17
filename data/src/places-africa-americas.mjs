// Gazetteer additions: sub-Saharan Africa and the Americas. Same row format as places.mjs.

const P = (id, name, modern, lat, lon, region, extra = {}) => [id, name, modern, lat, lon, region, extra];

const USA = 'United States';

export default [
  // —— West and Central Africa ——
  P('kano', 'Kano', 'Kano, Nigeria', 12.00, 8.52, 'africa', { ctx: [[1000, 1807, 'Hausa kingdom of Kano'], [1807, 1903, 'Sokoto Caliphate (emirate of Kano)']], about: 'Walled Hausa city and Saharan trade terminus, a centre of Islamic learning from the 15th century.' }),
  P('gwandu', 'Gwandu', 'Gwandu, Kebbi, Nigeria', 12.50, 4.64, 'africa', { ctx: 'Sokoto Caliphate (western capital)' }),
  P('wurno', 'Wurno', 'Wurno, Sokoto, Nigeria', 13.29, 5.43, 'africa', { ctx: 'Sokoto Caliphate' }),
  P('osogun', 'Osogun', 'Osogun, Oyo, Nigeria', 8.07, 3.42, 'africa', { ctx: 'Oyo Empire' }),
  P('lagos', 'Lagos', 'Lagos, Nigeria', 6.45, 3.40, 'africa', { ctx: [[1700, 1861, 'Kingdom of Lagos (Eko)'], [1861, null, 'British Lagos Colony']] }),
  P('igboland', 'Igbo country', 'south-eastern Nigeria', 6.00, 7.20, 'africa', { approx: true, ctx: 'Igbo village polities' }),
  P('freetown', 'Freetown', 'Freetown, Sierra Leone', 8.48, -13.23, 'africa', { ctx: 'British Colony of Sierra Leone', inst: [['Fourah Bay College', 1827, null]] }),
  P('monrovia', 'Monrovia', 'Monrovia, Liberia', 6.30, -10.80, 'africa', { ctx: 'Republic of Liberia', inst: [['Liberia College', 1862, null]] }),
  P('elmina', 'Elmina', 'Elmina, Ghana', 5.08, -1.35, 'africa', { ctx: 'Dutch Gold Coast (São Jorge da Mina castle)' }),
  P('cape-coast', 'Cape Coast', 'Cape Coast, Ghana', 5.10, -1.25, 'africa', { ctx: 'British Gold Coast' }),
  P('ajumako', 'Ajumako', 'Ajumako, Central Region, Ghana', 5.40, -0.95, 'africa', { ctx: 'Fante states' }),
  P('accra', 'Accra', 'Accra, Ghana', 5.60, -0.19, 'africa', { ctx: 'Republic of Ghana' }),
  P('mbanza-kongo', 'Mbanza Kongo (São Salvador)', 'M’banza-Kongo, Angola', -6.27, 14.24, 'africa', { names: [[null, 1570, 'Mbanza Kongo'], [1570, null, 'São Salvador']], ctx: 'Kingdom of Kongo (capital)' }),
  // —— Southern Africa ——
  P('cape-town', 'Cape Town', 'Cape Town, South Africa', -33.92, 18.42, 'africa', { ctx: [[1652, 1795, 'Dutch Cape Colony (VOC)'], [1806, null, 'British Cape Colony']] }),
  P('durban', 'Durban', 'Durban, South Africa', -29.86, 31.02, 'africa', { ctx: 'British Colony of Natal' }),

  // —— Caribbean ——
  P('st-thomas', 'Saint Thomas', 'Charlotte Amalie, US Virgin Islands', 18.34, -64.93, 'americas', { ctx: 'Danish West Indies' }),
  P('kingston', 'Kingston', 'Kingston, Jamaica', 17.97, -76.79, 'americas', { ctx: 'British Jamaica' }),
  P('grenada', 'Grenada', 'Grenada', 12.12, -61.68, 'americas', { approx: true, ctx: 'British Grenada (plantation colony)' }),
  P('mayaguez', 'Mayagüez', 'Mayagüez, Puerto Rico', 18.20, -67.14, 'americas', { ctx: 'Spanish Puerto Rico' }),
  P('dos-rios', 'Dos Ríos', 'Dos Ríos, Granma, Cuba', 20.30, -76.30, 'americas', { ctx: 'Captaincy General of Cuba (Spanish)' }),

  // —— Mexico and the Andes ——
  P('texcoco', 'Texcoco', 'Texcoco, State of Mexico, Mexico', 19.51, -98.88, 'americas', { ctx: [[1300, 1521, 'Acolhua altepetl of Tetzcoco (Triple Alliance from 1428)'], [1521, null, 'New Spain']], about: 'Acolhua capital renowned for poetry, law and learning in the Triple Alliance.' }),
  P('puebla', 'Puebla', 'Puebla, Mexico', 19.04, -98.21, 'americas', { ctx: [[1531, 1821, 'New Spain'], [1821, null, 'Mexico']] }),
  P('veracruz', 'Veracruz', 'Veracruz, Mexico', 19.19, -96.14, 'americas', { ctx: 'New Spain' }),
  P('lima', 'Lima', 'Lima, Peru', -12.05, -77.04, 'americas', { ctx: [[1535, 1821, 'Viceroyalty of Peru (capital)'], [1821, null, 'Republic of Peru']], inst: [['University of San Marcos', 1551, null]] }),
  P('cusco', 'Cusco', 'Cusco, Peru', -13.53, -71.97, 'americas', { names: [[null, null, 'Qusqu (Cusco)']], ctx: [[1438, 1533, 'Inca Empire (capital)'], [1533, 1821, 'Viceroyalty of Peru'], [1821, null, 'Republic of Peru']] }),
  P('huamanga', 'Huamanga', 'Ayacucho, Peru', -13.16, -74.22, 'americas', { ctx: 'Viceroyalty of Peru' }),
  P('amotape', 'Amotape', 'Amotape, Piura, Peru', -4.88, -81.00, 'americas', { ctx: 'Republic of Peru' }),
  P('santa-marta', 'Santa Marta', 'Santa Marta, Colombia', 11.24, -74.20, 'americas', { ctx: 'Gran Colombia' }),

  // —— Brazil and the Southern Cone ——
  P('salvador', 'Salvador da Bahia', 'Salvador, Bahia, Brazil', -12.97, -38.51, 'americas', { ctx: 'Portuguese Brazil (capital until 1763)' }),
  P('sao-luis', 'São Luís do Maranhão', 'São Luís, Maranhão, Brazil', -2.53, -44.30, 'americas', { ctx: 'Portuguese State of Maranhão' }),
  P('buenos-aires', 'Buenos Aires', 'Buenos Aires, Argentina', -34.60, -58.38, 'americas', { ctx: [[1776, 1810, 'Viceroyalty of the Río de la Plata (capital)'], [1810, null, 'United Provinces / Argentine Republic']], inst: [['University of Buenos Aires', 1821, null]] }),
  P('montevideo', 'Montevideo', 'Montevideo, Uruguay', -34.90, -56.19, 'americas', { ctx: 'Oriental Republic of Uruguay' }),
  P('tucuman', 'San Miguel de Tucumán', 'Tucumán, Argentina', -26.82, -65.22, 'americas', { ctx: 'United Provinces of the Río de la Plata' }),
  P('san-juan-ar', 'San Juan', 'San Juan, Argentina', -31.54, -68.53, 'americas', { ctx: 'United Provinces of the Río de la Plata' }),
  P('valparaiso', 'Valparaíso', 'Valparaíso, Chile', -33.05, -71.62, 'americas', { ctx: 'Republic of Chile' }),
  P('asuncion', 'Asunción', 'Asunción, Paraguay', -25.29, -57.65, 'americas', { ctx: 'Republic of Paraguay' }),

  // —— North America ——
  P('philadelphia', 'Philadelphia', 'Philadelphia, Pennsylvania, USA', 39.95, -75.16, 'americas', { ctx: [[1682, 1776, 'Province of Pennsylvania (British)'], [1776, null, USA]], inst: [['American Philosophical Society', 1743, null], ['University of Pennsylvania', 1740, null]] }),
  P('washington', 'Washington, D.C.', 'Washington, D.C., USA', 38.90, -77.04, 'americas', { ctx: USA, inst: [['Howard University', 1867, null]] }),
  P('charlottesville', 'Albemarle County (Monticello)', 'Charlottesville, Virginia, USA', 38.01, -78.45, 'americas', { ctx: [[null, 1776, 'Colony of Virginia'], [1776, null, USA]], inst: [['University of Virginia', 1819, null]] }),
  P('east-windsor', 'East Windsor', 'East Windsor, Connecticut, USA', 41.91, -72.60, 'americas', { ctx: 'Colony of Connecticut' }),
  P('new-haven', 'New Haven', 'New Haven, Connecticut, USA', 41.31, -72.92, 'americas', { ctx: 'Colony of Connecticut', inst: [['Yale College', 1716, null]] }),
  P('northampton', 'Northampton', 'Northampton, Massachusetts, USA', 42.32, -72.63, 'americas', { ctx: 'Province of Massachusetts Bay' }),
  P('stockbridge', 'Stockbridge', 'Stockbridge, Massachusetts, USA', 42.28, -73.31, 'americas', { ctx: 'Province of Massachusetts Bay' }),
  P('princeton', 'Princeton', 'Princeton, New Jersey, USA', 40.35, -74.66, 'americas', { ctx: 'Province of New Jersey', inst: [['College of New Jersey', 1756, null]] }),
  P('great-barrington', 'Great Barrington', 'Great Barrington, Massachusetts, USA', 42.20, -73.36, 'americas', { ctx: USA }),
  P('new-bedford', 'New Bedford', 'New Bedford, Massachusetts, USA', 41.64, -70.93, 'americas', { ctx: USA }),
  P('rochester', 'Rochester', 'Rochester, New York, USA', 43.16, -77.61, 'americas', { ctx: USA }),
  P('talbot', 'Talbot County', 'Talbot County, Maryland, USA', 38.77, -76.07, 'americas', { ctx: 'State of Maryland (slave state)' }),
  P('raleigh', 'Raleigh', 'Raleigh, North Carolina, USA', 35.78, -78.64, 'americas', { ctx: 'State of North Carolina' }),
  P('oberlin', 'Oberlin', 'Oberlin, Ohio, USA', 41.29, -82.22, 'americas', { ctx: USA, inst: [['Oberlin College', 1833, null]] }),
  P('nashville', 'Nashville', 'Nashville, Tennessee, USA', 36.17, -86.78, 'americas', { ctx: USA, inst: [['Fisk University', 1866, null]] }),
  P('atlanta', 'Atlanta', 'Atlanta, Georgia, USA', 33.75, -84.39, 'americas', { ctx: USA, inst: [['Atlanta University', 1865, null]] }),
  P('berkeley', 'Berkeley / Oakland', 'Berkeley, California, USA', 37.87, -122.27, 'americas', { ctx: USA, inst: [['University of California', 1868, null]] }),
  P('grass-valley', 'Grass Valley', 'Grass Valley, California, USA', 39.22, -121.06, 'americas', { ctx: USA }),
];
