/* ═══════════════════════════════════════════════════════════════════
   ICONOS SVG — librería temática Serengeti Frontiers 2089
   Iconos de línea, trazo uniforme, sin relleno salvo acentos.
   currentColor permite recolorear vía CSS.
═══════════════════════════════════════════════════════════════════ */
const ICONS = {
  // ── RECURSOS ────────────────────────────────────────────────────────────
  poblacion:      '👥',
  ganado:         '🐄',
  energia:        '⚡',
  armonia:        '🌺',
  aguaBruta:      '💧',
  aguaPurificada: '🫙',
  pasto:          '🌿',
  estiercol:      '♻️',
  vegetales:      '🥬',
  pieles:         '🦁',
  piezas:         '🔩',
  motores:        '⚙️',
  biogas:         '⚗️',
  // ── EDIFICIOS ───────────────────────────────────────────────────────────
  campoCultivo:   '🌾',
  jardinera:      '🪴',
  depuradora:     '💧',
  fabricaBiogas:  '🏭',
  kraal:          '🏕️',
  taller:         '🔧',
  panelSolar:     '☀️',
  aerogenerador:  '🌬️',
  cisterna:       '🏺',
  muralla:        '🪨',
  motorTaller:    '🛠️',
  vacuna:         '💉',
  pozo:           '⛏️',
  colmena:        '🐝',
  termosolar:     '🌡️',
  ecosistema:     '🌍',
  // ── VEHÍCULOS ───────────────────────────────────────────────────────────
  moto:           '🏍️',
  buggy:          '🚗',
  camion:         '🚛',
  // ── UI / FASES ──────────────────────────────────────────────────────────
  construccion:   '🔨',
  exploracion:    '🗺️',
  evento:         '⚡',
  anexion:        '🏴',
  guardar:        '💾',
  diario:         '📜',
  advertencia:    '⚠️',
  bloqueado:      '⛔',
  ancestral:      '🌿',
  tecnologia:     '⚙️',
  trofeo:         '🌟',
  calavera:       '💀',
  sol:            '☀️',
  // ── NATURALEZA / EVENTOS ────────────────────────────────────────────────
  sequia:         '🌵',
  lluvia:         '🌧️',
  tormenta:       '⛈️',
  tornado:        '🌪️',
  volcan:         '🌋',
  leon:           '🦁',
  leopardo:       '🐆',
  bufalo:         '🦬',
  elefante:       '🐘',
  nus:            '🦓',
  langosta:       '🦗',
  ave:            '🦅',
  ternero:        '🐂',
  fuego:          '🔥',
  fiesta:         '🎉',
  acuerdo:        '🤝',
  consejo:        '🏛️',
  laibon:         '🙏',
  visionario:     '👁️',
  ruinas:         '🏚️',
  caravana:       '🐫',
  dron:           '🛸',
  prensa:         '📷',
  ciencia:        '🔬',
  eclipse:        '🌑',
  rio:            '🌊',
  voto:           '🗳️',
  manantial:      '💎',
  calor:          '🌡️',
  donacion:       '📦',
  suministros:    '📦',
  carrera:        '🏁',
};

// Devuelve el emoji correspondiente a un nombre de icono, envuelto en un
// span para mantener compatibilidad con el sistema de tamaños (.icon.xs, etc).
function svgIcon(name, cls = '') {
  const emoji = ICONS[name] || ICONS.sol;
  return `<span class="icon ${cls}">${emoji}</span>`;
}

/* ═══════════════════════════════════════════════════════════════════
   SERENGETI FRONTIERS 2089 — El legado Masai  |  lógica de juego
═══════════════════════════════════════════════════════════════════ */
"use strict";

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const GAME_TITLE                = "SERENGETI FRONTIERS 2089";
const GAME_SUBTITLE             = "El legado Masai";
const ENKAI_IMBALANCE_THRESHOLD = 15;
const ENKAI_WIN_SCORE           = 250;
const POPULATION_WIN            = 150;
const SAVE_KEY                  = "masai2089_save";
const ANNEX_COST_ARMONIA        = 50;   // coste en armonía por anexionar 1 territorio
const STARVATION_GANADO_PCT     = 0.25; // % de ganado que muere si no hay pasto NI vegetales
const DEHYDRATION_PCT           = 0.10; // % que muere de ganado/población si falta agua purificada

// ── Consumos por turno ────────────────────────────────────────────────────────
const CONSUME = {
  waterPerPop:      1/6,
  waterPerGanado:   1/10,
  pastoPerGanado:   0.5,
  ganadoPerPop:     1/10,
  energyPerFab:     1.0,
  energyPerJard:    0.5,
  energyPerCampo:   0.5,
  energyPerTaller:  1.0,
  energyPerAero:    1.0,
  armoniaDecay:     1,
};

// ── Producción pasiva de edificios por turno ──────────────────────────────────
const PRODUCE = {
  pastoPerCampo:              8,
  vegetalesPerJardinera:      6,
  aguaDepuradaPorDep:         6,
  biogasPorFabrica:           5,
  aguaBrutaConsumoDepuradora: 8,
  estierciolConsumoFabrica:   4,
  energiaPorPanel:            6,
  energiaPorAero:             4,
};

const ENKAI_PENALTY = true;

// ─── NUMERIC FIELDS ──────────────────────────────────────────────────────────
const NUMERIC_FIELDS = new Set([
  "poblacion","ganado","energia","armonia",
  "territoriosAnexionados","posiblesAnexiones",
  "aguaBruta","pasto","estiercol","vegetales","pieles","piezas","motores",
  "aguaPurificada","biogas",
  "camposCultivo","jardinerasVerticales","depuradoras","fabricasBiogas","tallerMecanico",
  "panelesSolares","aerogeneradores",
  "motos","buggies","camiones",
  "enkaiSabiduria","enkaiTecnologia","turno",
]);

// ─── CONSTRUCTION ACTIONS (44 total) ─────────────────────────────────────────
const CONSTRUCTION_ACTIONS = [
  { id:"C01", name:"Build Crop Field", icon:"campoCultivo",
    desc:"Automatically generates pasture each turn. Requires energy to operate.",
    cost:{ estiercol:6, energia:4 }, effect:{ camposCultivo:1, pasto:10 }, branch:"wisdom" },
  { id:"C02", name:"Build Vertical Planter", icon:"jardinera",
    desc:"Produce vegetales cada turno para alimentar al ganado cuando falta pasture.",
    cost:{ estiercol:4, piezas:2, motores:1, energia:5 }, effect:{ jardinerasVerticales:1, vegetales:10 }, branch:"tech" },
  { id:"C03", name:"Install Solar Purifier", icon:"depuradora",
    desc:"Converts raw water into pure water each turn using solar energy.",
    cost:{ piezas:4, motores:2, energia:6 }, effect:{ depuradoras:1, aguaPurificada:12 }, branch:"tech" },
  { id:"C04", name:"Build Biogas Factory", icon:"fabricaBiogas",
    desc:"Transforms manure into biogas each turn. A sustainable fuel source.",
    cost:{ piezas:3, motores:2, energia:5 }, effect:{ fabricasBiogas:1, biogas:10 }, branch:"tech" },
  { id:"C40", name:"Expanded Crop Field Network", icon:"campoCultivo",
    desc:"Builds two fields at once, doubling pasture production per turn.",
    cost:{ estiercol:10, energia:7, piezas:2 }, effect:{ camposCultivo:2, pasto:20 }, branch:"wisdom" },
  { id:"C41", name:"Vertical Planter Tower", icon:"jardinera",
    desc:"Block of three solar planters — large passive vegetable output.",
    cost:{ estiercol:8, piezas:5, motores:2, energia:8 }, effect:{ jardinerasVerticales:3, vegetales:18 }, branch:"tech" },
  { id:"C42", name:"Advanced Purification Plant", icon:"depuradora",
    desc:"High-capacity purifier: converts twice as much raw water per turn.",
    cost:{ piezas:8, motores:4, energia:10 }, effect:{ depuradoras:2, aguaPurificada:20 }, branch:"tech" },
  { id:"C43", name:"Community Biogas Complex", icon:"fabricaBiogas",
    desc:"Two integrated biogas factories — maximum manure efficiency.",
    cost:{ piezas:7, motores:4, energia:9, estiercol:8 }, effect:{ fabricasBiogas:2, biogas:20 }, branch:"tech" },
  { id:"C44", name:"Ancestral Productive Ecosystem", icon:"ecosistema",
    desc:"Fusion of crop field and planter: pasture AND vegetables every turn.",
    cost:{ estiercol:10, piezas:3, energia:6 }, effect:{ camposCultivo:1, jardinerasVerticales:1, pasto:12, vegetales:12 }, branch:"wisdom" },
  { id:"C34", name:"XL Vertical Vegetable Farm", icon:"jardinera",
    desc:"Large-scale vertical production tower — adds two planters at once.",
    cost:{ estiercol:10, motores:2, energia:7 }, effect:{ jardinerasVerticales:2, vegetales:20 }, branch:"tech" },
  { id:"C05", name:"Acquire Herding Bike", icon:"moto",
    desc:"Silent solar bikes to accompany cattle across the savanna.",
    cost:{ piezas:4, motores:1, energia:4 }, effect:{ motos:1, armonia:3 }, branch:"tech" },
  { id:"C06", name:"Acquire Exploration Buggy", icon:"buggy",
    desc:"Biogas-powered all-terrain vehicle for desert exploration.",
    cost:{ piezas:6, motores:2, energia:5 }, effect:{ buggies:1 }, branch:"tech" },
  { id:"C07", name:"Acquire Water Truck", icon:"camion",
    desc:"Large solar truck to haul water from distant sources.",
    cost:{ piezas:9, motores:3, energia:7 }, effect:{ camiones:1, aguaBruta:20 }, branch:"tech" },
  { id:"C20", name:"Bike Repair Workshop", icon:"motorTaller",
    desc:"Train and maintain the herding bike fleet.",
    cost:{ piezas:3, motores:1, energia:2 }, effect:{ motos:1, armonia:4 },
    branch:"tech", reqField:"motos" },
  { id:"C21", name:"Solar Buggy Hangar", icon:"buggy",
    desc:"Infrastructure to maintain and expand the buggy fleet.",
    cost:{ piezas:7, motores:3, energia:4 }, effect:{ buggies:2 }, branch:"tech" },
  { id:"C25", name:"Expanded Water Truck Fleet", icon:"camion",
    desc:"Two additional water trucks are added to the fleet.",
    cost:{ piezas:16, motores:5, energia:12 }, effect:{ camiones:2, aguaBruta:30 }, branch:"tech" },
  { id:"C39", name:"Preventive Truck Maintenance", icon:"motorTaller",
    desc:"Full fleet inspection. Generates biogas and improves performance.",
    cost:{ piezas:5, motores:2, energia:3 }, effect:{ camiones:1, biogas:12, energia:6 },
    branch:"tech", reqField:"camiones" },
  { id:"C45", name:"Build Mechanical Workshop", icon:"taller",
    desc:"Key facility for crafting vehicles from hides, parts and engines.",
    cost:{ piezas:8, motores:2, energia:6 }, effect:{ tallerMecanico:1, armonia:4 }, branch:"tech" },
  { id:"C46", name:"Expand Mechanical Workshop", icon:"taller",
    desc:"A second workshop to speed up vehicle production.",
    cost:{ piezas:10, motores:3, energia:7 }, effect:{ tallerMecanico:1 }, branch:"tech",
    reqField:"tallerMecanico" },
  { id:"C47", name:"Craft Bike in Workshop", icon:"moto",
    desc:"The workshop stitches hides and assembles parts and engine into a herding bike.",
    cost:{ pieles:15, piezas:10, motores:1 }, effect:{ motos:1, armonia:3 }, branch:"tech",
    reqField:"tallerMecanico" },
  { id:"C48", name:"Craft Buggy in Workshop", icon:"buggy",
    desc:"Leather seats and a recycled-parts chassis bring an exploration buggy to life.",
    cost:{ pieles:25, piezas:15, motores:1 }, effect:{ buggies:1 }, branch:"tech",
    reqField:"tallerMecanico" },
  { id:"C49", name:"Craft Truck in Workshop", icon:"camion",
    desc:"The workshop's greatest project: a cistern truck with leather trim and dual engine.",
    cost:{ pieles:35, piezas:20, motores:2 }, effect:{ camiones:1 }, branch:"tech",
    reqField:"tallerMecanico" },
  { id:"C08", name:"Kraal Founding Ceremony", icon:"kraal",
    desc:"A new kraal is raised with ancestral Enkai rituals.",
    cost:{ pieles:3, energia:3 }, effect:{ armonia:12, poblacion:4 }, branch:"wisdom" },
  { id:"C09", name:"Hide Tanning Workshop", icon:"pieles",
    desc:"Los ancianos enseñan el arte tradicional de curtir hides.",
    cost:{ pieles:2, energia:2 }, effect:{ pieles:8, armonia:6 }, branch:"wisdom" },
  { id:"C10", name:"Community Council Square", icon:"consejo",
    desc:"Sacred space for elder assemblies and tribal governance.",
    cost:{ piezas:2, energia:2 }, effect:{ armonia:14, posiblesAnexiones:1 }, branch:"wisdom" },
  { id:"C11", name:"Build Solar Panel", icon:"panelSolar",
    desc:"Generates 6 energy every turn automatically. Requires Workshop.",
    cost:{ piezas:5, motores:1 }, effect:{ panelesSolares:1 }, branch:"tech",
    reqField:"tallerMecanico" },
  { id:"C12", name:"Build Wind Turbine", icon:"aerogenerador",
    desc:"Genera 4 de energía cada turno, aunque consume 1 para mantenerse. Requiere Taller Mecánico.",
    cost:{ piezas:3, motores:2 }, effect:{ aerogeneradores:1 }, branch:"tech",
    reqField:"tallerMecanico" },
  { id:"C13", name:"Rain Ritual", icon:"lluvia",
    desc:"The Laibón invokes Enkai-Narok to bring beneficial rains.",
    cost:{ ganado:1, armonia:6 }, effect:{ aguaBruta:30, aguaPurificada:12, armonia:8 }, branch:"wisdom" },
  { id:"C14", name:"Pastureland Expansion", icon:"pasto",
    desc:"Pastures are rotated to maximise cattle feeding range.",
    cost:{ energia:2 }, effect:{ pasto:25, ganado:3 }, branch:"wisdom" },
  { id:"C15", name:"Manure Processor", icon:"estiercol",
    desc:"Converts cattle waste into extra manure and immediate biogas.",
    cost:{ piezas:2, motores:1, energia:3 }, effect:{ estiercol:20, biogas:8 }, branch:"tech" },
  { id:"C16", name:"Red Meat Festival", icon:"fiesta",
    desc:"Sacred celebration. Cattle feed the village and the community grows.",
    cost:{ ganado:2 }, effect:{ poblacion:6, armonia:16, pieles:4 }, branch:"wisdom" },
  { id:"C17", name:"Community Water Tank", icon:"cisterna",
    desc:"Large clay and stone cistern to store purified water.",
    cost:{ piezas:2, energia:2 }, effect:{ aguaPurificada:18 }, branch:"wisdom" },
  { id:"C18", name:"Engine Manufacturing Workshop", icon:"motores",
    desc:"Craftsmen and technicians build solar engines from salvaged parts.",
    cost:{ piezas:5, energia:4 }, effect:{ motores:6 }, branch:"tech" },
  { id:"C19", name:"Cattle Purification Ritual", icon:"ganado",
    desc:"The Laibón blesses the herd to protect it from disease.",
    cost:{ armonia:5 }, effect:{ ganado:8, pieles:3, enkaiSabiduria:2 }, branch:"wisdom" },
  { id:"C22", name:"Solar Vehicle Charging Station", icon:"energia",
    desc:"Solar chargers keep the entire vehicle fleet operational.",
    cost:{ piezas:4, motores:2, energia:3 }, effect:{ energia:14, biogas:12 }, branch:"tech" },
  { id:"C23", name:"Advanced Herding Post", icon:"moto",
    desc:"Watchtower with an assigned bike to cover more territory.",
    cost:{ piezas:3, pieles:2, energia:3 }, effect:{ ganado:5, armonia:6 },
    branch:"wisdom", reqField:"motos" },
  { id:"C24", name:"Mobile Exploration Camp", icon:"buggy",
    desc:"Nomadic base enabling buggies to operate for longer.",
    cost:{ pieles:4, piezas:3, energia:3 }, effect:{ biogas:16, piezas:6 },
    branch:"tech", reqField:"buggies" },
  { id:"C26", name:"Ancestral Driving School", icon:"consejo",
    desc:"Young warriors learn to operate vehicles while respecting tradition.",
    cost:{ energia:3, armonia:4 }, effect:{ motos:1, buggies:1, enkaiSabiduria:2 }, branch:"wisdom" },
  { id:"C27", name:"Volcanic Stone Wall", icon:"muralla",
    desc:"Perimeter defence protecting cattle from wild animals.",
    cost:{ piezas:5, energia:3 }, effect:{ armonia:10, ganado:6, pieles:3 }, branch:"wisdom" },
  { id:"C28", name:"Solar Pipe Network", icon:"aguaPurificada",
    desc:"Distribution system delivering pure water across the village.",
    cost:{ piezas:6, motores:2, energia:5 }, effect:{ aguaPurificada:24, armonia:7 }, branch:"tech" },
  { id:"C29", name:"Cattle Breeding Farm", icon:"ganado",
    desc:"Intensive breeding programme supervised by the Laibón.",
    cost:{ estiercol:8, pasto:8, energia:2 }, effect:{ ganado:12, pieles:5 }, branch:"wisdom" },
  { id:"C30", name:"Large Rainwater Cistern", icon:"cisterna",
    desc:"Enormous cisterns collect the scarce Serengeti rainfall.",
    cost:{ piezas:5, energia:3 }, effect:{ aguaBruta:40, aguaPurificada:14 }, branch:"wisdom" },
  { id:"C31", name:"Solar Pollination Hives", icon:"colmena",
    desc:"Solar-lit hives boost vegetable yields and village harmony.",
    cost:{ piezas:3, energia:4, motores:1 }, effect:{ vegetales:22, armonia:8 }, branch:"tech" },
  { id:"C32", name:"Artesian Well with Solar Pump", icon:"pozo",
    desc:"Se perfora un pozo artesiano con bomba solar para pure water.",
    cost:{ piezas:7, motores:3, energia:6 }, effect:{ aguaBruta:45, aguaPurificada:20 }, branch:"tech" },
  { id:"C33", name:"Cattle Vaccination Programme", icon:"vacuna",
    desc:"Solar network doctors vaccinate the herd against epidemics.",
    cost:{ piezas:4, energia:3 }, effect:{ ganado:10, armonia:-3, enkaiTecnologia:2 }, branch:"tech" },
  { id:"C35", name:"Emergency Thermosolar Generator", icon:"termosolar",
    desc:"Captures the extreme Serengeti heat and converts it to electricity.",
    cost:{ piezas:8, motores:3, energia:3 }, effect:{ energia:35 }, branch:"tech" },
  { id:"C36", name:"Calf Birth Festival", icon:"ternero",
    desc:"Ancestral celebration to grow the herd through Enkai's rites.",
    cost:{ armonia:8, pasto:5 }, effect:{ ganado:8, pieles:4, enkaiSabiduria:3 }, branch:"wisdom" },
  { id:"C37", name:"Population Recovery Village", icon:"poblacion",
    desc:"Young people from other villages join, drawn by the harmony here.",
    cost:{ armonia:10, aguaPurificada:6 }, effect:{ poblacion:10, armonia:-3 }, branch:"wisdom" },
  { id:"C38", name:"Community Solar Energy Workshop", icon:"panelSolar",
    desc:"Community energy workshop generates and distributes free electricity.",
    cost:{ piezas:6, motores:2, energia:3 }, effect:{ energia:28, armonia:6 }, branch:"tech" },
];

// ─── EXPLORATION ACTIONS (37 total) ──────────────────────────────────────────
const EXPLORATION_ACTIONS = [
  { id:"E01", name:"Savanna Bike Patrol", icon:"moto",
    desc:"Young morans explore the plains on solar bikes.",
    cost:{ biogas:3 }, effect:{ pieles:6, pasto:12 }, branch:"tech", reqField:"motos" },
  { id:"E02", name:"Buggy Expedition North", icon:"buggy",
    desc:"The buggy crosses dunes searching for lost resources.",
    cost:{ biogas:4 }, effect:{ piezas:8, aguaBruta:15 }, branch:"tech", reqField:"buggies" },
  { id:"E03", name:"Truck Run to the Mara River", icon:"camion",
    desc:"The water truck travels kilometres to the sacred river.",
    cost:{ biogas:8 }, effect:{ aguaBruta:42, aguaPurificada:12 }, branch:"tech", reqField:"camiones" },
  { id:"E04", name:"Laibón's Foot Tracking", icon:"laibon",
    desc:"The healer leads a sacred exploration without vehicles.",
    cost:{ biogas:1 }, effect:{ piezas:4, armonia:8 }, branch:"wisdom" },
  { id:"E05", name:"Hunt the Threatening Lion", icon:"leon",
    desc:"Maasai warriors defend the herd from a lion on the savanna.",
    cost:{ biogas:2 }, effect:{ pieles:8, armonia:6 },
    branch:"wisdom", risk:{ chance:0.25, loss:{ poblacion:1, ganado:1 } } },
  { id:"E06", name:"Contact Nomadic Neighbouring Village", icon:"kraal",
    desc:"Bonds are formed with a wandering Maasai tribe.",
    cost:{ biogas:3 }, effect:{ posiblesAnexiones:1, armonia:10, poblacion:3 }, branch:"wisdom" },
  { id:"E07", name:"Ruin Search by Buggy", icon:"ruinas",
    desc:"Ruins of past civilisations conceal parts and engines.",
    cost:{ biogas:4 }, effect:{ piezas:10, motores:4 }, branch:"tech", reqField:"buggies" },
  { id:"E08", name:"Solar Caravan Encounter", icon:"caravana",
    desc:"Comerciantes solarpunk ofrecen intercambio de hides.",
    cost:{ pieles:3 }, effect:{ piezas:7, motores:3, energia:14 }, branch:"tech" },
  { id:"E09", name:"Ritual at Ol Doinyo Lengai Volcano", icon:"volcan",
    desc:"Sacred pilgrimage to Enkai's mountain to seek divine favour.",
    cost:{ biogas:5, ganado:1 }, effect:{ armonia:22, enkaiSabiduria:5 }, branch:"wisdom" },
  { id:"E10", name:"Exchange with the Kikuyu People", icon:"acuerdo",
    desc:"Peaceful trade with neighbouring tribes.",
    cost:{ pieles:2, biogas:2 }, effect:{ piezas:6, vegetales:15, posiblesAnexiones:1 }, branch:"wisdom" },
  { id:"E11", name:"Wildebeest Herd Tracking by Bike", icon:"nus",
    desc:"Tracking the great migration to acquire cattle.",
    cost:{ biogas:3 }, effect:{ ganado:7, pasto:14 }, branch:"wisdom", reqField:"motos" },
  { id:"E12", name:"Fog Collector Installation", icon:"aguaBruta",
    desc:"Solarpunk technology to extract water from the dawn air.",
    cost:{ piezas:3, biogas:2 }, effect:{ aguaBruta:25, energia:5 }, branch:"tech" },
  { id:"E13", name:"Leopard Ambush", icon:"leopardo",
    desc:"A leopard attacks the herders. They must be defended.",
    cost:{ biogas:2 }, effect:{ pieles:6, ganado:3 },
    branch:"wisdom", risk:{ chance:0.3, loss:{ ganado:2 } } },
  { id:"E14", name:"Ngorongoro Crater Exploration", icon:"exploracion",
    desc:"Scientific-ancestral expedition to the most sacred crater.",
    cost:{ biogas:6 }, effect:{ piezas:12, aguaBruta:18, armonia:8 }, branch:"tech", reqField:"buggies" },
  { id:"E15", name:"Aid to a Village in Crisis", icon:"acuerdo",
    desc:"Another Maasai village suffers. Aid them and earn their trust.",
    cost:{ biogas:4, aguaPurificada:8 }, effect:{ posiblesAnexiones:1, armonia:14, poblacion:3 }, branch:"wisdom" },
  { id:"E16", name:"Ritual Blood Collection", icon:"ganado",
    desc:"Cattle blood sustains the warriors on exploration.",
    cost:{ ganado:1 }, effect:{ poblacion:5, armonia:5, pieles:2 }, branch:"wisdom" },
  { id:"E17", name:"Intercept Lost Solar Drone", icon:"dron",
    desc:"A drone from another civilisation has landed in your territory.",
    cost:{ biogas:2 }, effect:{ piezas:10, motores:4, energia:8 }, branch:"tech" },
  { id:"E18", name:"Truck Convoy to Lake Natron", icon:"camion",
    desc:"Trucks depart for the sacred lake in search of water and mineral salt.",
    cost:{ biogas:10 }, effect:{ aguaBruta:55, estiercol:10, aguaPurificada:18 }, branch:"tech", reqField:"camiones" },
  { id:"E19", name:"Night Bike Patrol against Hyenas", icon:"moto",
    desc:"Morans protect the herd through the night on their bikes.",
    cost:{ biogas:4 }, effect:{ ganado:6, pieles:5, armonia:7 },
    branch:"wisdom", reqField:"motos", risk:{ chance:0.2, loss:{ poblacion:1 } } },
  { id:"E20", name:"Rescue Broken-down Buggy in the Desert", icon:"buggy",
    desc:"A buggy broke down. Recovering it brings parts and experience.",
    cost:{ biogas:3, piezas:1 }, effect:{ piezas:12, motores:5 }, branch:"tech", reqField:"buggies" },
  { id:"E21", name:"Ritual Bike Race with Neighbouring Villages", icon:"carrera",
    desc:"A friendly race strengthens bonds with other tribes.",
    cost:{ biogas:4 }, effect:{ armonia:14, posiblesAnexiones:1, enkaiSabiduria:2 },
    branch:"wisdom", reqField:"motos" },
  { id:"E22", name:"Scientific Buggy Expedition South", icon:"ciencia",
    desc:"Explorers collect technological samples from the southern Serengeti.",
    cost:{ biogas:6 }, effect:{ piezas:14, motores:5, enkaiTecnologia:2 }, branch:"tech", reqField:"buggies" },
  { id:"E23", name:"Water Supply by Truck to Allied Villages", icon:"camion",
    desc:"The truck distributes pure water, winning the loyalty of nearby villages.",
    cost:{ biogas:7, aguaPurificada:10 }, effect:{ posiblesAnexiones:2, armonia:18, poblacion:4 },
    branch:"wisdom", reqField:"camiones" },
  { id:"E24", name:"Big Game Hunt with Bike Convoy", icon:"moto",
    desc:"A bike convoy organises a major sweep across the savanna.",
    cost:{ biogas:6 }, effect:{ pieles:16, ganado:5 },
    branch:"wisdom", reqField:"motos", risk:{ chance:0.2, loss:{ ganado:2 } } },
  { id:"E25", name:"Parts Collection by Buggy after Storm", icon:"tormenta",
    desc:"After a storm the desert reveals swept-away parts.",
    cost:{ biogas:3 }, effect:{ piezas:10, motores:3, aguaBruta:14 }, branch:"tech", reqField:"buggies" },
  { id:"E26", name:"Commercial Truck Route to Solar City", icon:"camion",
    desc:"The truck carries hides to the city, bringing technology back.",
    cost:{ biogas:8, pieles:4 }, effect:{ piezas:18, motores:7, energia:16, enkaiTecnologia:3 },
    branch:"tech", reqField:"camiones" },
  { id:"E27", name:"Collective Pilgrimage on Foot", icon:"ancestral",
    desc:"The whole village walks to the sacred mountain. No vehicles, no technology.",
    cost:{ biogas:1, armonia:4 }, effect:{ enkaiSabiduria:7, armonia:18, poblacion:4 }, branch:"wisdom" },
  { id:"E28", name:"Emergency Water Truck Run", icon:"camion",
    desc:"The water truck rushes on an urgent mission to the eastern reserve.",
    cost:{ biogas:12, energia:4 }, effect:{ aguaBruta:60, aguaPurificada:22 },
    branch:"tech", reqField:"camiones" },
  { id:"E29", name:"Wild Cattle Integration", icon:"bufalo",
    desc:"Morans tame a wild buffalo herd for the kraal.",
    cost:{ biogas:5, armonia:6 }, effect:{ ganado:14, pieles:5, enkaiSabiduria:2 }, branch:"wisdom" },
  { id:"E30", name:"Bike Caravan to Northern Camp", icon:"moto",
    desc:"A bike caravan connects with a large northern camp.",
    cost:{ biogas:6 }, effect:{ poblacion:6, ganado:5, armonia:10 },
    branch:"wisdom", reqField:"motos" },
  { id:"E31", name:"Hidden Spring Exploration", icon:"manantial",
    desc:"Buggies discover a hidden underground spring beneath the savanna.",
    cost:{ biogas:7 }, effect:{ aguaBruta:50, aguaPurificada:22 },
    branch:"tech", reqField:"buggies" },
  { id:"E32", name:"Solar Energy Donation to Neighbouring Tribe", icon:"donacion",
    desc:"Sharing energy with a struggling neighbouring tribe wins their friendship.",
    cost:{ energia:10 }, effect:{ posiblesAnexiones:1, armonia:16, poblacion:4 }, branch:"wisdom" },
  { id:"E33", name:"Salvage of Abandoned Solar Panels", icon:"panelSolar",
    desc:"Explorers salvage panels from an abandoned camp.",
    cost:{ biogas:4 }, effect:{ energia:22, piezas:7 }, branch:"tech", reqField:"buggies" },
  { id:"E34", name:"Humanitarian Supply Truck Mission", icon:"suministros",
    desc:"The truck transports food and water to a devastated village.",
    cost:{ biogas:8, aguaPurificada:8, vegetales:6 }, effect:{ posiblesAnexiones:2, armonia:22, poblacion:5 },
    branch:"wisdom", reqField:"camiones" },
  { id:"E35", name:"Cattle Count and Registration", icon:"ganado",
    desc:"The Laibón registers and purifies the whole herd with ancestral rites.",
    cost:{ armonia:4 }, effect:{ ganado:8, pieles:5, enkaiSabiduria:3 }, branch:"wisdom" },
  { id:"E36", name:"Intercept Lost Tech Supplies", icon:"suministros",
    desc:"A supply truck from another organisation became stranded in your area.",
    cost:{ biogas:6 }, effect:{ piezas:16, motores:7, energia:12 },
    branch:"tech", reqField:"camiones" },
  { id:"E37", name:"Sacred Water Festival with Neighbouring Villages", icon:"fiesta",
    desc:"A ritual celebration around water draws families from neighbouring villages.",
    cost:{ aguaPurificada:8, armonia:4 }, effect:{ poblacion:8, armonia:14, posiblesAnexiones:1 }, branch:"wisdom" },
];

// ─── EVENT ACTIONS (36 total) ─────────────────────────────────────────────────
// Cada choice se valida en tiempo de render: si su `effect` dejaría algún
// recurso negativo, la opción se bloquea (ver isChoiceBlocked).
const EVENT_ACTIONS = [
  { id:"EV01", name:"Enkai-Narok Unleashes the Drought", icon:"sequia",
    desc:"The dark god dries the pastures. Do you sacrifice cattle or activate technology?",
    choices:[
      { label:"Sacred Sacrifice to Enkai", icon:"ganado", effect:{ ganado:-3, armonia:16, enkaiSabiduria:4 }, branch:"wisdom" },
      { label:"Activate Emergency Purifiers", icon:"depuradora", effect:{ aguaPurificada:-10, energia:-6, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV02", name:"Young Warrior Rejects Herding", icon:"poblacion",
    desc:"A moran wants to abandon tradition and join a solar city.",
    choices:[
      { label:"Traditional Initiation Ritual", icon:"ancestral", effect:{ armonia:12, enkaiSabiduria:4 }, branch:"wisdom" },
      { label:"Give Them Technological Education", icon:"tecnologia", effect:{ piezas:8, motores:3, armonia:-4, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV03", name:"Enkai-Narok Brings an Electrical Storm", icon:"tormenta",
    desc:"An epic storm destroys infrastructure but waters the pastures.",
    choices:[
      { label:"Protect the Cattle First", icon:"ganado", effect:{ ganado:6, pasto:20, energia:-8, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Protect the Infrastructure", icon:"taller", effect:{ piezas:-3, energia:-3, ganado:-1, enkaiTecnologia:3 }, branch:"tech" },
    ]},
  { id:"EV04", name:"UN Proposes a Technology Zone", icon:"acuerdo",
    desc:"The UN wants to install a research base in your territory.",
    choices:[
      { label:"Reject, Preserve Tradition", icon:"ancestral", effect:{ armonia:18, enkaiSabiduria:5 }, branch:"wisdom" },
      { label:"Accept in Exchange for Resources", icon:"tecnologia", effect:{ piezas:16, motores:6, energia:16, armonia:-6, enkaiTecnologia:6 }, branch:"tech" },
    ]},
  { id:"EV05", name:"Birth of the White Calf", icon:"ternero",
    desc:"Enkai-Naibor sends a sign of peace: a sacred white calf is born.",
    choices:[
      { label:"Grand Ancestral Celebration", icon:"fiesta", effect:{ armonia:20, ganado:6, enkaiSabiduria:5 }, branch:"wisdom" },
      { label:"Document It for Science", icon:"ciencia", effect:{ piezas:5, motores:2, armonia:-2, enkaiTecnologia:2 }, branch:"tech" },
    ]},
  { id:"EV06", name:"Epidemic among the Cattle", icon:"ganado",
    desc:"A strange disease affects the herd. Ancestral cures or vaccines?",
    choices:[
      { label:"Ancestral Laibón Remedies", icon:"laibon", effect:{ ganado:-2, armonia:10, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Technological Vaccination", icon:"vacuna", effect:{ ganado:8, armonia:-5, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV07", name:"Poachers in the Territory", icon:"advertencia",
    desc:"Illegal hunters threaten the wildlife. How do you respond?",
    choices:[
      { label:"Maasai Warriors Expel Them", icon:"ancestral", effect:{ armonia:12, pieles:5, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Call the UN Using Technology", icon:"prensa", effect:{ piezas:4, armonia:-3, enkaiTecnologia:3 }, branch:"tech" },
    ]},
  { id:"EV08", name:"The Laibón Has a Vision", icon:"visionario",
    desc:"The healer sees Enkai in dreams. A divine message calls for balance.",
    choices:[
      { label:"Follow the Ancestral Path", icon:"ancestral", effect:{ armonia:16, enkaiSabiduria:6 }, branch:"wisdom" },
      { label:"Interpret the Vision Rationally", icon:"ciencia", effect:{ piezas:4, enkaiTecnologia:3, armonia:4 }, branch:"tech" },
    ]},
  { id:"EV09", name:"Massive Wildlife Migration", icon:"nus",
    desc:"The great migration brings abundance but also danger.",
    choices:[
      { label:"Coexist and Follow the Herd", icon:"ancestral", effect:{ pasto:25, ganado:5, armonia:12, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Use Vehicles to Guide It", icon:"moto", effect:{ pasto:16, pieles:10, biogas:-4, enkaiTecnologia:3 }, branch:"tech" },
    ]},
  { id:"EV10", name:"Water Crisis in the Region", icon:"sequia",
    desc:"The region suffers water scarcity. Other villages ask for help.",
    choices:[
      { label:"Share Purified Water", icon:"donacion", effect:{ aguaPurificada:-12, armonia:18, posiblesAnexiones:1, enkaiSabiduria:5 }, branch:"wisdom" },
      { label:"Protect Our Own Resources", icon:"bloqueado", effect:{ aguaPurificada:10, armonia:-8, enkaiTecnologia:2 }, branch:"tech" },
    ]},
  { id:"EV11", name:"Youth Want to Study in the Solar City", icon:"poblacion",
    desc:"Several youth request to go to solarpunk cities to study.",
    choices:[
      { label:"Stay with the Tribe", icon:"ancestral", effect:{ armonia:12, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Let Them Go, They Will Bring Technology", icon:"tecnologia", effect:{ poblacion:-2, piezas:14, motores:4, enkaiTecnologia:5 }, branch:"tech" },
    ]},
  { id:"EV12", name:"Enkai-Narok Sends a Buffalo Herd", icon:"bufalo",
    desc:"An aggressive herd threatens the cattle grazing grounds.",
    choices:[
      { label:"Music and Chanting to Divert Them", icon:"fiesta", effect:{ armonia:12, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Use Buggies to Redirect Them", icon:"buggy", effect:{ ganado:4, biogas:-3, enkaiTecnologia:3 }, branch:"tech" },
    ]},
  { id:"EV13", name:"Alliance with the Samburu Tribe", icon:"acuerdo",
    desc:"The Samburu propose a regional strategic alliance.",
    choices:[
      { label:"Council of Elders, Ancestral Alliance", icon:"consejo", effect:{ armonia:14, posiblesAnexiones:1, poblacion:4, enkaiSabiduria:4 }, branch:"wisdom" },
      { label:"Economic and Technological Alliance", icon:"tecnologia", effect:{ piezas:10, motores:3, energia:8, armonia:-3, enkaiTecnologia:3 }, branch:"tech" },
    ]},
  { id:"EV14", name:"Sacred Solar Eclipse", icon:"eclipse",
    desc:"A total eclipse occurs. Enkai speaks. The village must decide.",
    choices:[
      { label:"Prayer and Collective Ritual Silence", icon:"ancestral", effect:{ armonia:22, enkaiSabiduria:7 }, branch:"wisdom" },
      { label:"Investigate the Astronomical Phenomenon", icon:"ciencia", effect:{ piezas:6, armonia:-4, enkaiTecnologia:5 }, branch:"tech" },
    ]},
  { id:"EV15", name:"Desert Locust Invasion", icon:"langosta",
    desc:"A locust plague threatens the cattle's grazing grounds.",
    choices:[
      { label:"Ancestral Protection Ritual", icon:"ancestral", effect:{ armonia:12, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Emergency Solar Nebulisation", icon:"tecnologia", effect:{ energia:-6, piezas:-2, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV16", name:"Enkai-Naibor Blesses the Harvest", icon:"sol",
    desc:"The benevolent god smiles. Unprecedented abundance in the Serengeti.",
    choices:[
      { label:"Sacred Celebration and Feast", icon:"fiesta", effect:{ armonia:18, ganado:8, pasto:18, enkaiSabiduria:5 }, branch:"wisdom" },
      { label:"Store Surpluses Strategically", icon:"vegetales", effect:{ vegetales:22, pieles:6, energia:10, enkaiTecnologia:3 }, branch:"tech" },
    ]},
  { id:"EV17", name:"Buggy Accident in the Desert", icon:"buggy",
    desc:"A buggy was involved in an accident during exploration. How do you act?",
    choices:[
      { label:"Prayer and Community Assistance", icon:"ancestral", effect:{ armonia:10, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Repair and Recover the Vehicle", icon:"motorTaller", effect:{ piezas:-3, motores:-1, biogas:6, enkaiTecnologia:3 }, branch:"tech" },
    ]},
  { id:"EV18", name:"Fleet Engine Failures", icon:"motores",
    desc:"The engines of several vehicles fail simultaneously.",
    choices:[
      { label:"Return to Traditional Foot Herding", icon:"ancestral", effect:{ armonia:12, pasto:8, ganado:4, enkaiSabiduria:4 }, branch:"wisdom" },
      { label:"Emergency Mass Repair", icon:"motorTaller", effect:{ motores:-2, piezas:-4, energia:-4, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV19", name:"Truck Caravan from Another Tribe", icon:"camion",
    desc:"A truck caravan from another tribe crosses your territory.",
    choices:[
      { label:"Offer Them Ancestral Hospitality", icon:"ancestral", effect:{ armonia:16, aguaBruta:16, posiblesAnexiones:1, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Vehicle Technology Exchange", icon:"tecnologia", effect:{ motores:7, piezas:12, biogas:-4, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV20", name:"Solar Speed Festival", icon:"carrera",
    desc:"Villages in the region organise a solar vehicle race.",
    choices:[
      { label:"Do Not Participate, Preserve Tradition", icon:"ancestral", effect:{ armonia:14, enkaiSabiduria:4 }, branch:"wisdom" },
      { label:"Compete with Our Bikes and Buggies", icon:"moto", effect:{ biogas:-6, piezas:8, posiblesAnexiones:1, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV21", name:"Extreme Drought: Only the Truck Can Save the Village", icon:"sequia",
    desc:"Nearby water sources dry up. Tradition or technology?",
    choices:[
      { label:"Cattle Sacrifice Rite to Enkai", icon:"ancestral", effect:{ ganado:-3, armonia:20, aguaBruta:18, enkaiSabiduria:6 }, branch:"wisdom" },
      { label:"Send Emergency Water Trucks", icon:"camion", effect:{ biogas:-10, aguaBruta:55, aguaPurificada:22, enkaiTecnologia:5 }, branch:"tech" },
    ]},
  { id:"EV22", name:"Solar Journalist Documents the Maasai", icon:"prensa",
    desc:"A journalist from the global solar network wants to document your tribe.",
    choices:[
      { label:"Reject It, Tradition Is Sacred", icon:"ancestral", effect:{ armonia:16, enkaiSabiduria:5 }, branch:"wisdom" },
      { label:"Accept, Gain Visibility and Resources", icon:"prensa", effect:{ piezas:10, energia:10, armonia:-4, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV23", name:"Enkai-Narok Sends a Sand Tornado", icon:"tornado",
    desc:"A tornado devastates part of the village. The response will shape the future.",
    choices:[
      { label:"Rebuild with Ancestral Techniques", icon:"ancestral", effect:{ armonia:16, enkaiSabiduria:5 }, branch:"wisdom" },
      { label:"Rebuild with Emergency Technology", icon:"taller", effect:{ motores:-1, piezas:-4, energia:-3, enkaiTecnologia:5 }, branch:"tech" },
    ]},
  { id:"EV24", name:"Maasai Warrior Invents a New Tool", icon:"taller",
    desc:"A young warrior creates a tool blending tradition and technology.",
    choices:[
      { label:"Integrate It into Ancestral Rituals", icon:"ancestral", effect:{ armonia:12, pieles:5, ganado:4, enkaiSabiduria:4 }, branch:"wisdom" },
      { label:"Mass-produce It with Engines", icon:"motores", effect:{ motores:-1, piezas:14, biogas:8, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV25", name:"Elder Seer Predicts Catastrophe", icon:"visionario",
    desc:"The wisest elder warns of disaster. The people must prepare.",
    choices:[
      { label:"Follow Her Ancestral Instructions", icon:"ancestral", effect:{ ganado:6, pasto:14, armonia:14, enkaiSabiduria:4 }, branch:"wisdom" },
      { label:"Install Technological Alert Sensors", icon:"tecnologia", effect:{ piezas:-3, motores:-1, energia:12, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV26", name:"Epidemic among Vehicle Drivers", icon:"vacuna",
    desc:"The morans who drive vehicles fall ill. What to prioritise?",
    choices:[
      { label:"Healing with the Laibón's Plants", icon:"laibon", effect:{ armonia:14, ganado:4, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Medicines from the Solar City", icon:"vacuna", effect:{ piezas:-2, poblacion:4, armonia:-4, enkaiTecnologia:3 }, branch:"tech" },
    ]},
  { id:"EV27", name:"Unexpected Great Rain Blesses the Serengeti", icon:"lluvia",
    desc:"Exceptional rain reaches the territory. How do you harness it?",
    choices:[
      { label:"Sacred Collection Rituals", icon:"ancestral", effect:{ aguaBruta:40, armonia:16, enkaiSabiduria:4 }, branch:"wisdom" },
      { label:"Deploy Technological Collectors", icon:"depuradora", effect:{ aguaBruta:55, aguaPurificada:22, energia:-3, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV28", name:"UN Truck Arrives with Supplies", icon:"camion",
    desc:"A UN truck brings technological supplies. What do you decide?",
    choices:[
      { label:"Accept Only What Tradition Allows", icon:"ancestral", effect:{ aguaPurificada:18, armonia:12, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Accept Everything and Modernise the Village", icon:"tecnologia", effect:{ piezas:20, motores:10, energia:22, armonia:-8, enkaiTecnologia:6 }, branch:"tech" },
    ]},
  { id:"EV29", name:"Elephant Herd in the Territory", icon:"elefante",
    desc:"An enormous elephant herd crosses the territory causing damage.",
    choices:[
      { label:"Coexist and Redirect with Ritual Chanting", icon:"ancestral", effect:{ armonia:14, enkaiSabiduria:4 }, branch:"wisdom" },
      { label:"Use Buggies to Divert the Herd", icon:"buggy", effect:{ ganado:5, biogas:-5, pieles:4, enkaiTecnologia:3 }, branch:"tech" },
    ]},
  { id:"EV30", name:"Ghost Village Found by Explorers", icon:"ruinas",
    desc:"Explorers find an abandoned village full of resources.",
    choices:[
      { label:"Pray for Its Inhabitants and Collect the Basics", icon:"ancestral", effect:{ pieles:8, ganado:5, armonia:10, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Extract All Technological Resources", icon:"tecnologia", effect:{ piezas:16, motores:6, energia:12, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV31", name:"Unity Festival with All Villages", icon:"fiesta",
    desc:"An inter-tribal festival celebrates the union of Serengeti peoples.",
    choices:[
      { label:"Grand Ancestral Ritual Celebration", icon:"ancestral", effect:{ poblacion:8, armonia:22, posiblesAnexiones:1, enkaiSabiduria:5 }, branch:"wisdom" },
      { label:"Broadcast It on the Global Solar Network", icon:"prensa", effect:{ piezas:10, posiblesAnexiones:1, armonia:-3, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV32", name:"Critical Energy Shortage", icon:"energia",
    desc:"Solar systems fail due to sand. Energy falls to critical levels.",
    choices:[
      { label:"Return to Rituals without Electricity", icon:"ancestral", effect:{ armonia:14, energia:-5, enkaiSabiduria:4 }, branch:"wisdom" },
      { label:"Mass Repair and Biogas Generators", icon:"biogas", effect:{ biogas:-8, energia:28, piezas:-4, enkaiTecnologia:5 }, branch:"tech" },
    ]},
  { id:"EV33", name:"Extreme Serengeti Heatwave", icon:"calor",
    desc:"Record temperatures strike the territory. The cattle suffer.",
    choices:[
      { label:"Move the Cattle to Cooler Zones", icon:"ganado", effect:{ ganado:-1, armonia:10, aguaBruta:-8, enkaiSabiduria:3 }, branch:"wisdom" },
      { label:"Activate Solar Cooling Systems", icon:"tecnologia", effect:{ energia:-8, ganado:4, aguaPurificada:-6, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV34", name:"Solarpunk Scientists Embassy", icon:"ciencia",
    desc:"Scientists from the global network want to study the Maasai way of life.",
    choices:[
      { label:"Reject: Our Life Is Sacred", icon:"ancestral", effect:{ armonia:18, enkaiSabiduria:5 }, branch:"wisdom" },
      { label:"Collaborate: Science and Tradition Together", icon:"ciencia", effect:{ piezas:12, energia:14, poblacion:4, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV35", name:"River Flooding in Rainy Season", icon:"rio",
    desc:"The river floods, bringing water but also destroying crops.",
    choices:[
      { label:"Ancestral Flood Control Rites", icon:"ancestral", effect:{ aguaBruta:35, armonia:12, enkaiSabiduria:4 }, branch:"wisdom" },
      { label:"Solar Containment Dykes", icon:"depuradora", effect:{ aguaBruta:50, aguaPurificada:20, piezas:-5, enkaiTecnologia:4 }, branch:"tech" },
    ]},
  { id:"EV36", name:"The People Vote on the Path Ahead", icon:"voto",
    desc:"In assembly the people must choose: preserve tradition or advance technologically?",
    choices:[
      { label:"The People Choose Enkai's Path", icon:"ancestral", effect:{ armonia:20, poblacion:6, ganado:6, enkaiSabiduria:8 }, branch:"wisdom" },
      { label:"The People Choose Solar Progress", icon:"tecnologia", effect:{ energia:20, piezas:12, motores:5, enkaiTecnologia:8 }, branch:"tech" },
    ]},
];

// ─── INITIAL STATE ────────────────────────────────────────────────────────────
const INITIAL_STATE = {
  poblacion:25, ganado:30, energia:60, armonia:55,
  territoriosAnexionados:1, posiblesAnexiones:0,
  aguaBruta:40, pasto:70, estiercol:15, vegetales:5,
  pieles:0, piezas:3, motores:2,
  aguaPurificada:30, biogas:30,
  camposCultivo:0, jardinerasVerticales:0, depuradoras:0, fabricasBiogas:0, tallerMecanico:0,
  panelesSolares:0, aerogeneradores:0,
  motos:0, buggies:0, camiones:0,
  enkaiSabiduria:10, enkaiTecnologia:10,
  turno:1, fase:"construccion",
  log:[], enkaiRage:false,
  gameOver:false, gameWon:false,
  winReason:"", loseReason:"",
};

// ─── GAME STATE ───────────────────────────────────────────────────────────────
let state = structuredClone(INITIAL_STATE);
let currentActions = { construccion:[], exploracion:[], evento:null };
let turnLog = [];
let lastTurnSummary = null;   // tabla de consumos/insumos del último turno
let annexedThisTurn  = false; // solo 1 anexión por turno

// ─── UTILITY ─────────────────────────────────────────────────────────────────
function pickRandom(arr, n) {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}
function canAfford(st, cost) {
  if (!cost) return true;
  for (const [k,v] of Object.entries(cost)) if ((st[k]??0) < v) return false;
  return true;
}
// Devuelve true si aplicar `eff` sobre `st` dejaría algún campo numérico en negativo
function wouldGoNegative(st, eff) {
  if (!eff) return false;
  for (const [k,v] of Object.entries(eff)) {
    if (!NUMERIC_FIELDS.has(k)) continue;
    if ((st[k] ?? 0) + v < 0) return true;
  }
  return false;
}
function applyEffect(st, eff) {
  const next = {...st};
  for (const [k,v] of Object.entries(eff)) {
    if (NUMERIC_FIELDS.has(k)) next[k] = Math.max(0,(next[k]??0)+v);
    else next[k] = v;
  }
  return next;
}
function applyCost(st, cost) {
  if (!cost) return st;
  const neg = {};
  for (const [k,v] of Object.entries(cost)) neg[k] = -v;
  return applyEffect(st, neg);
}
function rl(key) {
  const m = {
    poblacion:"Population", ganado:"Cattle", energia:"Energy", armonia:"Harmony",
    aguaBruta:"Raw Water", aguaPurificada:"Pure Water", pasto:"Pasture",
    estiercol:"Manure", vegetales:"Vegetables", pieles:"Hides",
    piezas:"Parts", motores:"Engines", biogas:"Biogas",
    camposCultivo:"Crop Fields", jardinerasVerticales:"Planters",
    depuradoras:"Purifiers", fabricasBiogas:"Biogas Fact.", tallerMecanico:"Workshop",
    panelesSolares:"Solar Panels", aerogeneradores:"Wind Turbines",
    motos:"Bikes", buggies:"Buggies", camiones:"Trucks",
    posiblesAnexiones:"Annexation",
    enkaiSabiduria:"Wisdom", enkaiTecnologia:"Technology",
  };
  return m[key]||key;
}
function reqFieldIcon(field) {
  const m = { motos:'moto', buggies:'buggy', camiones:'camion', tallerMecanico:'taller' };
  return m[field] || 'taller';
}
function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); return true; }
  catch { return false; }
}
function loadGame() {
  try { const r=localStorage.getItem(SAVE_KEY); return r?JSON.parse(r):null; } catch { return null; }
}

// ─── ENKAI PENALTY ───────────────────────────────────────────────────────────
function isEnkaiPenalized(action) {
  if (!ENKAI_PENALTY) return false;
  const diff = state.enkaiSabiduria - state.enkaiTecnologia;
  if (Math.abs(diff) <= ENKAI_IMBALANCE_THRESHOLD) return false;
  const dominant = diff > 0 ? "wisdom" : "tech";
  return action.branch === dominant;
}

// Mecánica 5: bloquea opciones de evento que dejarían algún valor negativo.
// Si TODAS las opciones de un evento quedan bloqueadas, se sustituye el evento
// completo por otro elegido al azar que tenga al menos una opción viable.
function isChoiceBlocked(choice) {
  return !canAfford(state, invertPositive(choice.effect)) || wouldGoNegative(state, choice.effect);
}
// Convierte un effect en "coste" para chequear con canAfford (solo valores negativos)
function invertPositive(eff) {
  const cost = {};
  for (const [k,v] of Object.entries(eff)) if (v < 0) cost[k] = -v;
  return cost;
}
function eventHasViableChoice(ev) {
  return ev.choices.some(ch => !isChoiceBlocked(ch));
}
function pickViableEvent() {
  const viable = EVENT_ACTIONS.filter(eventHasViableChoice);
  const pool = viable.length > 0 ? viable : EVENT_ACTIONS; // fallback de seguridad
  return pool[Math.floor(Math.random()*pool.length)];
}

// ─── DRAW ACTIONS ────────────────────────────────────────────────────────────
function drawActions() {
  // Las ofertas de comercio se fijan aquí, una sola vez por turno.
  tradeOffers = generateTradeOffers();
  tradeOpen   = false; // cierra el panel si estaba abierto del turno anterior

  let cPool = pickRandom(CONSTRUCTION_ACTIONS, 3);
  const affC = CONSTRUCTION_ACTIONS.filter(a =>
    canAfford(state, a.cost) && (!a.reqField || state[a.reqField] > 0)
  );
  if (affC.length > 0 && !cPool.some(a =>
    canAfford(state, a.cost) && (!a.reqField || state[a.reqField] > 0)
  )) cPool[0] = affC[Math.floor(Math.random()*affC.length)];

  let ePool = pickRandom(EXPLORATION_ACTIONS, 3);
  const affE = EXPLORATION_ACTIONS.filter(a =>
    canAfford(state, a.cost) && (!a.reqField || state[a.reqField] > 0)
  );
  if (affE.length > 0 && !ePool.some(a =>
    canAfford(state, a.cost) && (!a.reqField || state[a.reqField] > 0)
  )) ePool[0] = affE[Math.floor(Math.random()*affE.length)];

  // Mecánica 5: el evento elegido siempre tiene al menos una opción viable
  const ev = pickViableEvent();
  currentActions = { construccion:cPool, exploracion:ePool, evento:ev };
}

// ─── ADVANCE TURN ────────────────────────────────────────────────────────────
// Construye una tabla de balance (antes/después) para el resumen del HUD.
function advanceTurn(logs) {
  const before = { ...state };
  let next = { ...state };
  const summaryRows = []; // { label, before, delta, after }

  function track(field, label, deltaFn) {
    const b = next[field];
    deltaFn();
    const a = next[field];
    if (a !== b) summaryRows.push({ label, before:b, after:a, delta:a-b });
  }

  // 1. Ganado produce estiércol pasivamente
  track('estiercol', 'Manure (cattle production)', () => {
    next.estiercol = Math.min(999, next.estiercol + Math.floor(next.ganado * 0.5));
  });

  // 2. Producción pasiva de edificios
  if (next.camposCultivo > 0) {
    track('pasto', 'Pasture (crop fields)', () => {
      const prod = next.camposCultivo * PRODUCE.pastoPerCampo;
      next.pasto = Math.min(999, next.pasto + prod);
      logs.push(`Crop fields: +${prod} pasture.`);
    });
  }
  if (next.jardinerasVerticales > 0) {
    track('vegetales', 'Vegetables (planters)', () => {
      const prod = next.jardinerasVerticales * PRODUCE.vegetalesPerJardinera;
      next.vegetales = Math.min(999, next.vegetales + prod);
      logs.push(`Planters: +${prod} vegetables.`);
    });
  }
  if (next.depuradoras > 0) {
    const aguaDisponible = next.aguaBruta;
    const aguaNecesaria  = next.depuradoras * PRODUCE.aguaBrutaConsumoDepuradora;
    const aguaUsada      = Math.min(aguaDisponible, aguaNecesaria);
    const aguaProd       = Math.floor(aguaUsada / PRODUCE.aguaBrutaConsumoDepuradora * next.depuradoras * PRODUCE.aguaDepuradaPorDep);
    if (aguaUsada > 0) summaryRows.push({ label:'Raw water (purifier consumption)', before:next.aguaBruta, after:next.aguaBruta-aguaUsada, delta:-aguaUsada });
    next.aguaBruta       = Math.max(0, next.aguaBruta - aguaUsada);
    if (aguaProd > 0) {
      summaryRows.push({ label:'Pure water (purifiers)', before:next.aguaPurificada, after:Math.min(999,next.aguaPurificada+aguaProd), delta:aguaProd });
      next.aguaPurificada = Math.min(999, next.aguaPurificada + aguaProd);
      logs.push(`Purifiers: -${Math.round(aguaUsada)} raw water → +${aguaProd} pure water.`);
    } else {
      logs.push(`Purifiers: no raw water to process.`);
    }
  }
  if (next.fabricasBiogas > 0) {
    const estDisponible = next.estiercol;
    const estNecesario  = next.fabricasBiogas * PRODUCE.estierciolConsumoFabrica;
    const estUsado      = Math.min(estDisponible, estNecesario);
    const biogazProd    = Math.floor(estUsado / PRODUCE.estierciolConsumoFabrica * next.fabricasBiogas * PRODUCE.biogasPorFabrica);
    if (estUsado > 0) summaryRows.push({ label:'Manure (factory consumption)', before:next.estiercol, after:next.estiercol-estUsado, delta:-estUsado });
    next.estiercol       = Math.max(0, next.estiercol - estUsado);
    if (biogazProd > 0) {
      summaryRows.push({ label:'Biogas (factories)', before:next.biogas, after:Math.min(999,next.biogas+biogazProd), delta:biogazProd });
      next.biogas         = Math.min(999, next.biogas + biogazProd);
      logs.push(`Biogas factories: -${Math.round(estUsado)} manure → +${biogazProd} biogas.`);
    } else {
      logs.push(`Biogas factories: no manure to process.`);
    }
  }
  if (next.panelesSolares > 0) {
    track('energia', 'Energy (solar panels)', () => {
      const prod = next.panelesSolares * PRODUCE.energiaPorPanel;
      next.energia = Math.min(999, next.energia + prod);
      logs.push(`Solar panels: +${prod} energy.`);
    });
  }
  if (next.aerogeneradores > 0) {
    track('energia', 'Energy (wind turbines)', () => {
      const prod = next.aerogeneradores * PRODUCE.energiaPorAero;
      next.energia = Math.min(999, next.energia + prod);
      logs.push(`Wind turbines: +${prod} energy.`);
    });
  }

  // 3. Energía que consumen los edificios
  const energyDrain = Math.floor(
    (next.fabricasBiogas + next.depuradoras) * CONSUME.energyPerFab +
    next.jardinerasVerticales * CONSUME.energyPerJard +
    next.camposCultivo * CONSUME.energyPerCampo +
    next.tallerMecanico * CONSUME.energyPerTaller +
    next.aerogeneradores * CONSUME.energyPerAero
  );
  if (energyDrain > 0) {
    summaryRows.push({ label:'Energy (building consumption)', before:next.energia, after:Math.max(0,next.energia-energyDrain), delta:-energyDrain });
    next.energia = Math.max(0, next.energia - energyDrain);
    logs.push(`Buildings: -${energyDrain} energy.`);
  }

  // 4. Población bebe agua purificada
  const waterByPop = next.poblacion > 0 ? Math.max(1, Math.floor(next.poblacion * CONSUME.waterPerPop)) : 0;
  const aguaParaPop = Math.min(next.aguaPurificada, waterByPop);
  summaryRows.push({ label:'Pure water (population consumption)', before:next.aguaPurificada, after:next.aguaPurificada-aguaParaPop, delta:-aguaParaPop });
  next.aguaPurificada = Math.max(0, next.aguaPurificada - waterByPop);

  // 5. Ganado bebe agua purificada
  const waterByGanado = next.ganado > 0 ? Math.max(1, Math.floor(next.ganado * CONSUME.waterPerGanado)) : 0;
  const aguaParaGanado = Math.min(next.aguaPurificada, waterByGanado);
  if (aguaParaGanado > 0) summaryRows.push({ label:'Pure water (cattle consumption)', before:next.aguaPurificada, after:next.aguaPurificada-aguaParaGanado, delta:-aguaParaGanado });
  next.aguaPurificada = Math.max(0, next.aguaPurificada - waterByGanado);

  // Mecánica 3: si no hay agua purificada suficiente para dar de beber a la
  // población, muere el 10% de la población; si no hay suficiente para el
  // ganado, muere el 10% del ganado. Se evalúan de forma independiente.
  const aguaAntesPop    = before.aguaPurificada;
  const faltaAguaPop    = aguaAntesPop < waterByPop;
  const faltaAguaGanado = aguaAntesPop < (waterByPop + waterByGanado);
  if (faltaAguaPop || faltaAguaGanado) {
    const popMuerta     = faltaAguaPop    ? Math.ceil(next.poblacion * DEHYDRATION_PCT) : 0;
    const ganadoMuerto  = faltaAguaGanado ? Math.ceil(next.ganado    * DEHYDRATION_PCT) : 0;
    if (ganadoMuerto > 0) {
      summaryRows.push({ label:'Cattle (dehydration 10%)', before:next.ganado, after:Math.max(0,next.ganado-ganadoMuerto), delta:-ganadoMuerto });
      next.pieles = Math.min(999, next.pieles + ganadoMuerto);
      next.ganado = Math.max(0, next.ganado - ganadoMuerto);
    }
    if (popMuerta > 0) {
      summaryRows.push({ label:'Population (dehydration 10%)', before:next.poblacion, after:Math.max(0,next.poblacion-popMuerta), delta:-popMuerta });
      next.poblacion = Math.max(0, next.poblacion - popMuerta);
    }
    if (ganadoMuerto > 0 || popMuerta > 0) {
      logs.push(`Critical drought: insufficient pure water. -${ganadoMuerto} cattle, -${popMuerta} people (10%).`);
      next.armonia = Math.max(0, next.armonia - 6);
    }
  }

  // 6. Ganado come pasto → vegetales como reserva → mecánica 2 (25% si no hay nada)
  const pastoNeeded = Math.floor(next.ganado * CONSUME.pastoPerGanado);
  const pastoDisponibleAntes = next.pasto;
  const vegDisponiblesAntes  = next.vegetales;
  if (next.pasto >= pastoNeeded) {
    summaryRows.push({ label:'Pasture (cattle consumption)', before:next.pasto, after:next.pasto-pastoNeeded, delta:-pastoNeeded });
    next.pasto -= pastoNeeded;
  } else {
    const deficit = pastoNeeded - next.pasto;
    if (next.pasto > 0) summaryRows.push({ label:'Pasture (cattle consumption)', before:next.pasto, after:0, delta:-next.pasto });
    next.pasto = 0;
    if (next.vegetales >= deficit) {
      summaryRows.push({ label:'Vegetables (replaces pasture)', before:next.vegetales, after:next.vegetales-deficit, delta:-deficit });
      next.vegetales -= deficit;
      logs.push(`Pasture shortage: cattle consume ${deficit} vegetables.`);
    } else {
      // Mecánica 2: ni pasto ni vegetales suficientes → muere el 25% del ganado
      if (next.vegetales > 0) summaryRows.push({ label:'Vegetables (replaces pasture)', before:next.vegetales, after:0, delta:-next.vegetales });
      next.vegetales = 0;
      const dead = Math.ceil(next.ganado * STARVATION_GANADO_PCT);
      if (dead > 0) {
        summaryRows.push({ label:'Cattle (famine 25%)', before:next.ganado, after:Math.max(0,next.ganado-dead), delta:-dead });
        next.ganado  = Math.max(0, next.ganado - dead);
        next.pieles  = Math.min(999, next.pieles + dead);
        logs.push(`Hambruna total: sin pasto ni vegetables. -${dead} cattle (25%), +${dead} hides.`);
        next.armonia = Math.max(0, next.armonia - 8);
      }
    }
  }

  // 7. Población necesita ganado (alimentación)
  const ganadoNeeded = next.poblacion > 0 ? Math.max(1, Math.floor(next.poblacion * CONSUME.ganadoPerPop)) : 0;
  if (next.ganado >= ganadoNeeded) {
    summaryRows.push({ label:'Cattle (food sacrifice)', before:next.ganado, after:next.ganado-ganadoNeeded, delta:-ganadoNeeded });
    summaryRows.push({ label:'Hides (from sacrifice)', before:next.pieles, after:Math.min(999,next.pieles+ganadoNeeded), delta:ganadoNeeded });
    next.ganado -= ganadoNeeded;
    next.pieles  = Math.min(999, next.pieles + ganadoNeeded);
  } else {
    const missing  = ganadoNeeded - next.ganado;
    if (next.ganado > 0) {
      summaryRows.push({ label:'Cattle (food sacrifice)', before:next.ganado, after:0, delta:-next.ganado });
      summaryRows.push({ label:'Hides (from sacrifice)', before:next.pieles, after:Math.min(999,next.pieles+next.ganado), delta:next.ganado });
    }
    next.pieles    = Math.min(999, next.pieles + next.ganado);
    next.ganado    = 0;
    const starved  = Math.min(next.poblacion, missing);
    if (starved > 0) {
      summaryRows.push({ label:'Population (cattle shortage)', before:next.poblacion, after:next.poblacion-starved, delta:-starved });
      next.poblacion = Math.max(0, next.poblacion - starved);
      next.armonia   = Math.max(0, next.armonia - 6);
      logs.push(`Cattle shortage: -${starved} people, harmony -6.`);
    }
  }

  // 8. Armonía decae suavemente
  summaryRows.push({ label:'Harmony (natural decay)', before:next.armonia, after:Math.max(0,next.armonia-CONSUME.armoniaDecay), delta:-CONSUME.armoniaDecay });
  next.armonia = Math.max(0, next.armonia - CONSUME.armoniaDecay);

  // 9. Enkai rage
  const rage = Math.abs(next.enkaiSabiduria - next.enkaiTecnologia) > ENKAI_IMBALANCE_THRESHOLD;
  if (rage) {
    const opts = [
      { msg:"Devastating winds. Energy -10, Cattle -3",  eff:{ energia:-10, ganado:-3 } },
      { msg:"Dry wells. Raw water -15, Pasture -10",        eff:{ aguaBruta:-15, pasto:-10 } },
      { msg:"Seismic tremor. Parts -4, Engines -1",       eff:{ piezas:-4, motores:-1 } },
      { msg:"Divine plague. Cattle -5, Harmony -6",         eff:{ ganado:-5, armonia:-6 } },
    ];
    const opt = opts[Math.floor(Math.random()*opts.length)];
    for (const [k,v] of Object.entries(opt.eff)) {
      const b = next[k] ?? 0;
      const a = Math.max(0, b+v);
      if (a !== b) summaryRows.push({ label:`${rl(k)} (Enkai's wrath)`, before:b, after:a, delta:a-b });
    }
    next = applyEffect(next, opt.eff);
    logs.push("ENKAI'S WRATH UNLEASHED: " + opt.msg);
  }
  next.enkaiRage = rage;

  // 10. Condiciones de victoria
  if (next.enkaiSabiduria >= ENKAI_WIN_SCORE && next.enkaiTecnologia >= ENKAI_WIN_SCORE) {
    next.gameWon = true;
    next.winReason = "You have reached Enkai's enlightenment on both paths!";
  } else if (next.poblacion >= POPULATION_WIN) {
    next.gameWon = true;
    next.winReason = `The Maasai people have grown to ${next.poblacion} souls, fulfilling the legacy!`;
  } else if (next.territoriosAnexionados >= 21) {
    next.gameWon = true;
    next.winReason = "All 21 Serengeti territories are united under the Maasai legacy!";
  }

  // 11. Condiciones de derrota
  if (!next.gameWon) {
    if (next.armonia   <= 0) { next.gameOver=true; next.loseReason="The people's harmony has faded. Enkai has abandoned the Maasai."; }
    if (next.energia   <= 0) { next.gameOver=true; next.loseReason="Without energy, all infrastructure collapses into Serengeti darkness."; }
    if (next.ganado    <= 0) { next.gameOver=true; next.loseReason="Without cattle, the Maasai lineage loses its soul. The legacy fades."; }
    if (next.poblacion <= 0) { next.gameOver=true; next.loseReason="The village is deserted. The Serengeti wind no longer carries Maasai voices."; }
  }

  next.turno = state.turno + 1;
  // Si la partida no ha terminado, se entra en una fase de pausa ("resumen")
  // donde se muestra el balance del turno y se espera al botón "Siguiente turno".
  next.fase  = (next.gameWon || next.gameOver) ? "construccion" : "resumen";
  next.log   = [...(state.log||[]), ...logs];

  // Guarda el resumen para mostrarlo en el HUD del turno siguiente
  lastTurnSummary = summaryRows;
  annexedThisTurn = false; // se reinicia la posibilidad de anexionar

  state = next;
}

// ─── RENDER ──────────────────────────────────────────────────────────────────
function render() {
  if (state.gameWon)  { showEndScreen(true);  return; }
  if (state.gameOver) { showEndScreen(false); return; }
  renderStats();
  renderEnkai();
  renderPhase();
  renderHeader();
}

function renderHeader() {
  document.getElementById('turn-num').textContent = `Turn ${state.turno}`;
  const pb = document.getElementById('phase-badge');
  pb.innerHTML = `${svgIcon(phaseIconName(state.fase),'sm')} ${phaseName(state.fase)}`;
  pb.style.background = phaseColor(state.fase);
  document.getElementById('rage-badge').style.display = state.enkaiRage ? 'inline-flex' : 'none';
}

function renderEnkai() {
  const sab  = state.enkaiSabiduria;
  const tec  = state.enkaiTecnologia;
  const diff = Math.abs(sab - tec);
  const total= sab + tec;
  const pct  = total > 0 ? Math.round((sab/total)*100) : 50;
  document.getElementById('enkai-fill').style.width = pct + '%';
  document.getElementById('enkai-sab').innerHTML = `${svgIcon('ancestral','sm')} Wisdom ${sab}/${ENKAI_WIN_SCORE}`;
  document.getElementById('enkai-tec').innerHTML = `${svgIcon('tecnologia','sm')} Technology ${tec}/${ENKAI_WIN_SCORE}`;
  const mid = document.getElementById('enkai-mid');
  if (diff > ENKAI_IMBALANCE_THRESHOLD) {
    mid.innerHTML = `ENKAI'S PATH &nbsp;<span class="enkai-warn">${svgIcon('advertencia','xs')} UNBALANCED (${diff} pts)</span>`;
  } else {
    mid.innerHTML = `ENKAI'S PATH &nbsp;<span style="color:var(--sol-green)">⚖ Balanced</span>`;
  }
}

function statVal(val, warn) {
  return `<span class="stat-value${warn?' warn':''}">${val}</span>`;
}
function statRow(iconName, label, val, warn=false) {
  return `<div class="stat-row">
    <span class="stat-icon">${svgIcon(iconName,'xs')}</span>
    <span class="stat-label">${label}</span>
    ${statVal(val, warn)}
  </div>`;
}
function statGroupHtml(title, rows) {
  return `<div class="stat-group"><div class="stat-group-title">${title}</div>${rows}</div>`;
}

function renderStats() {
  const s = state;
  let html = '';
  html += statGroupHtml('VILLAGE',
    statRow('poblacion','Population',`${s.poblacion}/150`, s.poblacion<10)+
    statRow('ganado','Cattle',s.ganado, s.ganado<8)+
    statRow('energia','Energy',s.energia, s.energia<10)+
    statRow('armonia','Harmony',s.armonia, s.armonia<15)
  );
  html += statGroupHtml('TERRITORY',
    statRow('anexion','Annexed',`${s.territoriosAnexionados}/21`)+
    statRow('anexion','Available',s.posiblesAnexiones)
  );
  if (s.posiblesAnexiones > 0) {
    const canAnnex = !annexedThisTurn && s.armonia >= ANNEX_COST_ARMONIA;
    const btnCls   = canAnnex ? 'annex-btn' : 'annex-btn blocked';
    const reason   = annexedThisTurn
      ? 'Already annexed a territory this turn'
      : `Requires ${ANNEX_COST_ARMONIA} harmony (you have ${s.armonia})`;
    html += `<button class="${btnCls}" ${canAnnex?`onclick="handleAnnex()"`:''} title="${canAnnex?'':reason}">
      ${svgIcon('anexion','sm')} Annex Territory (cost ${ANNEX_COST_ARMONIA} harmony)
    </button>`;
    if (!canAnnex) html += `<div class="annex-blocked-note">${reason}</div>`;
  }
  html += statGroupHtml('RESOURCES',
    statRow('aguaBruta','Raw Water',s.aguaBruta)+
    statRow('aguaPurificada','Pure Water',s.aguaPurificada, s.aguaPurificada<8)+
    statRow('pasto','Pasture',s.pasto, s.pasto<15)+
    statRow('estiercol','Manure',s.estiercol)+
    statRow('vegetales','Vegetables',s.vegetales)+
    statRow('pieles','Hides',s.pieles)+
    statRow('piezas','Parts',s.piezas)+
    statRow('motores','Engines',s.motores)+
    statRow('biogas','Biogas',s.biogas, s.biogas<5)
  );
  html += statGroupHtml('PRODUCTION/TURN',
    statRow('campoCultivo',`Crop Fields ×${PRODUCE.pastoPerCampo} manure`,s.camposCultivo*PRODUCE.pastoPerCampo)+
    statRow('jardinera',`Planters ×${PRODUCE.vegetalesPerJardinera} Veg.`,s.jardinerasVerticales*PRODUCE.vegetalesPerJardinera)+
    statRow('depuradora','Purifiers',s.depuradoras)+
    statRow('fabricaBiogas','Biogas Fact.',s.fabricasBiogas)+
    statRow('panelSolar',`Solar Panels ×${PRODUCE.energiaPorPanel} Energy`,s.panelesSolares)+
    statRow('aerogenerador',`Wind Turbines ×${PRODUCE.energiaPorAero} Energy`,s.aerogeneradores)+
    statRow('taller','Workshop',s.tallerMecanico)
  );
  html += statGroupHtml('VEHICLES',
    statRow('moto','Bikes',s.motos)+
    statRow('buggy','Buggies',s.buggies)+
    statRow('camion','Trucks',s.camiones)
  );
  html += `<button class="log-toggle" onclick="toggleLog()">${svgIcon('diario','xs')} Show/Hide Log</button>`;
  html += `<div class="log-box" id="log-box">`;
  (s.log||[]).slice(-30).reverse().forEach(l => { html += `<div class="log-entry">${l}</div>`; });
  html += `</div>`;
  document.getElementById('stats-panel').innerHTML = html;
}

function toggleLog() {
  const lb = document.getElementById('log-box');
  if (lb) lb.classList.toggle('open');
}

function tagsHtml(obj, stRef, isCost) {
  if (!obj) return '';
  return Object.entries(obj).filter(([k])=>!k.startsWith('enkai')).map(([k,v]) => {
    const cls = isCost ? 'cost' : (v > 0 ? 'gain' : 'loss');
    return `<span class="tag ${cls}">${v} ${rl(k)}</span>`;
  }).join('');
}

function actionCardHtml(action, phase) {
  const affordable = canAfford(state, action.cost) &&
                     (!action.reqField || state[action.reqField] > 0);
  const penalized  = isEnkaiPenalized(action);
  const disabled   = !affordable;
  let cls  = `action-card ${action.branch}`;
  let note = '';
  if (penalized && !disabled) {
    cls  += ' enkai-penalized';
    note  = `<div class="enkai-penalty-note">${svgIcon('bloqueado','xs')} Enkai's dominant branch — unbalanced</div>`;
  } else if (disabled) {
    cls  += ' disabled';
    note  = action.reqField && state[action.reqField] < 1
      ? `<div class="card-blocked">${svgIcon('bloqueado','xs')} Requires ${rl(action.reqField)}</div>`
      : `<div class="card-blocked">${svgIcon('bloqueado','xs')} Insufficient resources</div>`;
  }
  const riskHtml = action.risk
    ? `<span class="tag risk">${svgIcon('advertencia','xxs')} Risk ${Math.round(action.risk.chance*100)}%</span>` : '';
  const onclick = (!disabled && !penalized)
    ? `onclick="handleAction('${phase}','${action.id}')"` : '';
  return `<div class="${cls}" ${onclick}>
    <div class="card-img-wrap">
      <img src="${action.id}.jpeg" alt="${action.name}" class="card-img"
           onerror="this.parentElement.style.display='none'"/>
    </div>
    <div class="card-head">
      <span class="card-icon">${svgIcon(action.icon,'md')}</span>
      <span class="card-branch branch-${action.branch}">
        ${svgIcon(action.branch==='wisdom'?'ancestral':'tecnologia','xxs')}
        ${action.branch==='wisdom'?'Ancestral':'Technology'}
      </span>
    </div>
    <div class="card-name">${action.name}</div>
    <div class="card-desc">${action.desc}</div>
    ${action.reqField ? `<div class="card-vehicle">${svgIcon(reqFieldIcon(action.reqField),'xxs')} Req: ${rl(action.reqField)}</div>` : ''}
    <div class="cost-row"><span class="cost-label">Coste:</span>${tagsHtml(action.cost,state,true)}</div>
    <div class="gain-row">${tagsHtml(action.effect,state,false)} ${riskHtml}</div>
    ${note}
  </div>`;
}

// ── Tabla resumen de Consumos e Insumos del turno (mecánica 6) ──────────────
function turnSummaryHtml() {
  if (!lastTurnSummary || lastTurnSummary.length === 0) return '';
  const rows = lastTurnSummary.map(r => {
    const sign = r.delta >= 0 ? '+' : '';
    const cls  = r.delta >= 0 ? 'pos' : 'neg';
    return `<tr>
      <td>${r.label}</td>
      <td class="num">${r.before}</td>
      <td class="num ${cls}">${sign}${r.delta}</td>
      <td class="num">${r.after}</td>
    </tr>`;
  }).join('');
  return `<div class="summary-box">
    <div class="summary-title">${svgIcon('diario','xs')} Consumption & Production Summary — Turn ${state.turno-1}</div>
    <table class="summary-table">
      <thead><tr><th>Item</th><th>Before</th><th>Δ</th><th>After</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

function renderPhase() {
  const panel = document.getElementById('phase-panel');
  let html = '';

  if (state.fase === 'resumen') {
    // Pantalla de pausa limpia: solo el resumen de consumos/insumos y el botón
    // "Siguiente turno". No se muestran tarjetas de acción hasta continuar.
    html += `<div class="phase-title">${svgIcon('diario','md')} END OF TURN ${state.turno-1}</div>`;
    html += turnSummaryHtml();
    html += `<button class="next-turn-btn" onclick="handleNextTurn()">
      ${svgIcon('construccion','sm')} Next Turn
    </button>`;
    panel.innerHTML = html;
    return;
  }

  if (turnLog.length > 0) {
    html += `<div class="turn-log">`;
    turnLog.forEach(l => { html += `<div class="turn-log-entry">${l}</div>`; });
    html += `</div>`;
  }
  if (state.fase === 'construccion') {
    html += `<div class="phase-title">${svgIcon('construccion','md')} CONSTRUCTION PHASE</div>`;
    html += `<div class="phase-hint">Select an action (optional) or skip to exploration. Fields and planters generate resources each turn.</div>`;
    html += `<div class="action-grid">`;
    currentActions.construccion.forEach(a => { html += actionCardHtml(a,'construccion'); });
    html += `</div><button class="skip-btn" onclick="skipPhase('construccion')">${svgIcon('exploracion','xs')} Skip → Explore</button>`;
  } else if (state.fase === 'exploracion') {
    html += `<div class="phase-title">${svgIcon('exploracion','md')} EXPLORATION PHASE</div>`;
    html += `<div class="phase-hint">Choose an expedition or skip to the turn event.</div>`;
    html += `<div class="action-grid">`;
    currentActions.exploracion.forEach(a => { html += actionCardHtml(a,'exploracion'); });
    html += `</div><button class="skip-btn" onclick="skipPhase('exploracion')">${svgIcon('evento','xs')} Skip → Event</button>`;
  } else if (state.fase === 'evento' && currentActions.evento) {
    const ev = currentActions.evento;
    html += `<div class="phase-title">${svgIcon('evento','md')} EVENT / DECISION</div>`;
    html += `<div class="event-card">
      <div class="card-img-wrap">
        <img src="${ev.id}.jpeg" alt="${ev.name}" class="card-img"
             onerror="this.parentElement.style.display='none'"/>
      </div>
      <div class="event-icon">${svgIcon(ev.icon,'lg')}</div>
      <div class="event-name">${ev.name}</div>
      <div class="event-desc">${ev.desc}</div>
      <div class="choice-grid">`;
    ev.choices.forEach((ch,i) => {
      const blocked = isChoiceBlocked(ch);
      const cls = `choice-btn ${ch.branch}-choice${blocked?' blocked':''}`;
      const onclick = blocked ? '' : `onclick="handleEventChoice(${i})"`;
      html += `<button class="${cls}" ${onclick}>
        <span class="choice-label">${svgIcon(ch.icon,'sm')} ${ch.label}</span>
        <span class="choice-branch" style="color:${ch.branch==='wisdom'?'var(--sol-green)':'var(--ochre)'}">
          ${ch.branch==='wisdom'?'Camino Ancestral':'Camino Tecnológico'}
        </span>
        <div class="choice-effects">${tagsHtml(ch.effect,state,false)}</div>
        ${blocked?`<div class="card-blocked">${svgIcon('bloqueado','xs')} Would leave a value negative</div>`:''}
      </button>`;
    });
    html += `</div></div>`;
  }
  panel.innerHTML = html;
}

// ─── HANDLERS ────────────────────────────────────────────────────────────────
function handleAction(phase, id) {
  const pool   = phase==='construccion' ? currentActions.construccion : currentActions.exploracion;
  const action = pool.find(a => a.id===id);
  if (!action) return;
  if (!canAfford(state,action.cost) || (action.reqField && state[action.reqField]<1)) return;
  if (isEnkaiPenalized(action)) return;
  state = applyCost(state, action.cost);
  state = applyEffect(state, action.effect);
  if (action.branch==='tech')   state.enkaiTecnologia = (state.enkaiTecnologia||0)+1;
  if (action.branch==='wisdom') state.enkaiSabiduria  = (state.enkaiSabiduria||0)+1;
  let extra = '';
  if (action.risk && Math.random()<action.risk.chance) {
    state = applyEffect(state,action.risk.loss);
    extra = ' — Adverse consequence!';
  }
  if (!turnLog.length) turnLog = [];
  turnLog.push(`${action.name}${extra}`);
  state.fase = phase==='construccion' ? 'exploracion' : 'evento';
  // Tras la primera acción del turno ya no mostramos el resumen del turno anterior
  lastTurnSummary = null;
  render();
}

function skipPhase(phase) {
  if (!turnLog.length) turnLog = [];
  if (phase==='construccion') {
    state.fase = 'exploracion';
    turnLog.push('Construction skipped.');
  } else {
    state.fase = 'evento';
    turnLog.push('Exploration skipped.');
  }
  lastTurnSummary = null;
  render();
}

function handleEventChoice(idx) {
  const ev = currentActions.evento;
  if (!ev) return;
  const choice = ev.choices[idx];
  if (isChoiceBlocked(choice)) return; // mecánica 5: defensa extra en backend
  state = applyEffect(state, choice.effect);
  if (choice.branch==='tech')   state.enkaiTecnologia = (state.enkaiTecnologia||0)+1;
  if (choice.branch==='wisdom') state.enkaiSabiduria  = (state.enkaiSabiduria||0)+1;
  if (!turnLog.length) turnLog = [];
  turnLog.push(`Decision: ${choice.label}`);
  const logs = [...turnLog];
  turnLog = [];
  advanceTurn(logs);   // genera lastTurnSummary y deja fase="resumen" (o termina la partida)
  // Si la partida sigue, las nuevas acciones se sortean al pulsar "Siguiente turno".
  if (state.gameWon || state.gameOver) drawActions();
  render();
}

// Botón "Siguiente turno": limpia el resumen del HUD, sortea las nuevas
// acciones y arranca la fase de construcción del nuevo turno.
function handleNextTurn() {
  lastTurnSummary = null;
  drawActions();
  state.fase = 'construccion';
  render();
}

// Mecánica 4: coste de 50 armonía por anexión, máximo 1 anexión por turno
function handleAnnex() {
  if (state.posiblesAnexiones < 1) return;
  if (annexedThisTurn) return;
  if (state.armonia < ANNEX_COST_ARMONIA) return; // queda en rojo, no se descuenta nada
  state.armonia                -= ANNEX_COST_ARMONIA;
  state.posiblesAnexiones      -= 1;
  state.territoriosAnexionados += 1;
  annexedThisTurn = true;
  if (state.territoriosAnexionados >= 21) {
    state.gameWon   = true;
    state.winReason = 'All 21 Serengeti territories are united under the Maasai legacy!';
  }
  render();
}

function handleSave() {
  const ok = saveGame();
  const msg = document.getElementById('save-msg');
  msg.textContent = ok ? 'Saved ✓' : 'Save error';
  setTimeout(() => { msg.textContent=''; }, 2500);
}

// ─── SCREEN MANAGEMENT ───────────────────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function showEndScreen(won) {
  showScreen('screen-end');
  document.getElementById('end-emoji').innerHTML = svgIcon(won?'trofeo':'calavera','xl');
  document.getElementById('end-title').textContent  = won ? 'VICTORY — LEGACY FULFILLED!' : 'The legacy is lost';
  document.getElementById('end-title').style.color  = won ? 'var(--sun-gold)' : 'var(--blood-red)';
  document.getElementById('end-reason').textContent = won ? state.winReason : state.loseReason;
  document.getElementById('end-turns').textContent  = `${won?'Reached on':'Lasted'} turn ${state.turno}`;
  document.getElementById('end-restart').textContent= won ? 'New Game' : 'Back to Menu';
}

function startNew() {
  state = structuredClone(INITIAL_STATE);
  turnLog = [];
  lastTurnSummary = null;
  annexedThisTurn = false;
  drawActions();
  showScreen('screen-game');
  render();
}

function continueGame() {
  const saved = loadGame();
  if (!saved) return;
  state = saved;
  // Si se guardó durante la pausa de resumen (que no persiste su contenido),
  // se reanuda directamente en la fase de construcción del turno.
  if (state.fase === 'resumen') state.fase = 'construccion';
  turnLog = [];
  lastTurnSummary = null;
  annexedThisTurn = false;
  drawActions();
  showScreen('screen-game');
  render();
}

function restartToMenu() {
  state = structuredClone(INITIAL_STATE);
  turnLog = [];
  lastTurnSummary = null;
  annexedThisTurn = false;
  showScreen('screen-menu');
  checkContinueBtn();
}

function checkContinueBtn() {
  const btn = document.getElementById('continue-btn');
  if (btn) btn.style.display = loadGame() ? 'inline-flex' : 'none';
}

function phaseColor(f) {
  return f==='construccion'?'#5a3a00':f==='exploracion'?'#1a4a2e':f==='evento'?'#1a1a5a':f==='resumen'?'#2d6a4f':'#333';
}
function phaseName(f) {
  return f==='construccion'?'Construction':f==='exploracion'?'Exploration':f==='evento'?'Event':f==='resumen'?'Summary':'...';
}
function phaseIconName(f) {
  return f==='construccion'?'construccion':f==='exploracion'?'exploracion':f==='evento'?'evento':f==='resumen'?'diario':'sol';
}

// ─── COMERCIO ─────────────────────────────────────────────────────────────────
// Recursos que pueden aparecer en las ofertas de comercio (excluye ganado y
// campos especiales que no tienen sentido comerciar).
const TRADE_RESOURCES = [
  'aguaBruta','aguaPurificada','pasto','estiercol','vegetales',
  'pieles','piezas','motores','biogas',
];

let tradeOffers   = [];   // [{dir:'buy'|'sell', resource, qty, ganadoPrice}]
let tradeOpen     = false;

function generateTradeOffers() {
  const numOffers = Math.min(6, Math.max(0, state.territoriosAnexionados - 1));
  const offers    = [];
  const used      = new Set();
  for (let i = 0; i < numOffers; i++) {
    const pool = TRADE_RESOURCES.filter(r => !used.has(r));
    if (pool.length === 0) break;
    const resource = pool[Math.floor(Math.random() * pool.length)];
    used.add(resource);
    const dir  = Math.random() < 0.5 ? 'buy' : 'sell';
    const qty  = Math.floor(Math.random() * 12) + 4;
    const price= Math.max(1, Math.floor(qty * (0.3 + Math.random() * 0.5)));
    offers.push({ dir, resource, qty, ganadoPrice: price });
  }
  return offers;
}

function toggleTrade() {
  tradeOpen = !tradeOpen;
  // Las ofertas ya están fijadas para el turno; solo abrimos/cerramos el panel.
  renderTradePanel();
}

function closeTrade() {
  tradeOpen = false;
  renderTradePanel();
}

function executeTrade(idx) {
  const offer = tradeOffers[idx];
  if (!offer) return;
  if (offer.dir === 'buy') {
    // Comprar: gastamos ganado, recibimos el recurso
    if (state.ganado < offer.ganadoPrice) return;
    state.ganado         = Math.max(0, state.ganado - offer.ganadoPrice);
    state[offer.resource]= Math.min(999, (state[offer.resource]||0) + offer.qty);
  } else {
    // Vender: gastamos el recurso, recibimos ganado
    if ((state[offer.resource]||0) < offer.qty) return;
    state[offer.resource]= Math.max(0, state[offer.resource] - offer.qty);
    state.ganado         = Math.min(999, state.ganado + offer.ganadoPrice);
  }
  // Oferta ejecutada: la eliminamos y refrescamos
  tradeOffers.splice(idx, 1);
  renderTradePanel();
  renderStats(); // actualiza el panel lateral
}

function renderTradePanel() {
  const panel = document.getElementById('trade-panel');
  if (!panel) return;
  if (!tradeOpen) {
    panel.style.display = 'none';
    panel.innerHTML = '';
    return;
  }
  panel.style.display = 'flex';

  const numOffers = Math.max(0, state.territoriosAnexionados - 1);
  if (numOffers === 0) {
    panel.innerHTML = `<div class="trade-empty">
      ${svgIcon('advertencia','xs')} You need at least 2 territories to trade.
    </div>`;
    return;
  }
  if (tradeOffers.length === 0) {
    panel.innerHTML = `<div class="trade-empty">
      ${svgIcon('acuerdo','xs')} No offers remaining this turn.
    </div>`;
    return;
  }

  let html = `<div class="trade-header">
    ${svgIcon('acuerdo','sm')} Market — ${tradeOffers.length} offer(s) available
    <button class="trade-close" onclick="closeTrade()">✕</button>
  </div>`;

  tradeOffers.forEach((offer, idx) => {
    const isBuy   = offer.dir === 'buy';
    const canDo   = isBuy
      ? state.ganado >= offer.ganadoPrice
      : (state[offer.resource]||0) >= offer.qty;
    const label   = isBuy
      ? `Buy ${offer.qty} ${rl(offer.resource)} for ${offer.ganadoPrice} 🐄`
      : `Sell ${offer.qty} ${rl(offer.resource)} for ${offer.ganadoPrice} 🐄`;
    const sub     = isBuy
      ? `You have ${state.ganado} cattle`
      : `You have ${state[offer.resource]||0} ${rl(offer.resource)}`;
    html += `<div class="trade-offer ${isBuy?'buy':'sell'} ${canDo?'':'disabled'}">
      <div class="trade-dir">${svgIcon(isBuy?'ganado':'ganado','xs')} ${isBuy?'BUY':'SELL'}</div>
      <div class="trade-label">${label}</div>
      <div class="trade-sub">${sub}</div>
      ${canDo
        ? `<button class="trade-exec" onclick="executeTrade(${idx})">Confirm</button>`
        : `<button class="trade-exec disabled" disabled>Sin recursos</button>`}
    </div>`;
  });

  panel.innerHTML = html;
}

// ─── CÓMO JUGAR ───────────────────────────────────────────────────────────────
function buildHowtoContent() {
  const el = document.getElementById('howto-body');
  if (!el) return;
  el.innerHTML = `

<div class="howto-section">
  <div class="howto-sec-title">${svgIcon('sol','sm')} The World of the Game</div>
  <div class="howto-img-wrap">
    <img src="PresentacionONU.jpeg" alt="The UN declares the Maasai a People Protected by All of Humanity" class="howto-img"
         onerror="this.parentElement.style.display='none'"/>
  </div>
  <p>Year 2089. The Serengeti is a solarpunk desert. The UN has declared the Maasai people <em>"A People Protected by All of Humanity"</em> to defend their nomadic way of life, their cattle herding, their religion with the god Enkai, and their diet based exclusively on cattle products: meat, milk and blood. There are no wars — the only enemies of the Maasai are their own god Enkai (with his dual benevolent and destructive nature) and the wild animals of the Serengeti.</p>
</div>

<div class="howto-section">
  <div class="howto-sec-title">${svgIcon('construccion','sm')} Turn Structure</div>
  <p>Each turn moves through these 4 phases in order:</p>
  <div class="howto-grid">
    <div class="howto-card">
      <strong>${svgIcon('construccion','xs')} 1. Construction</strong>
      <p>Optional. 3 actions are drawn at random. Choose one or skip. At least one will be available if you have enough resources.</p>
    </div>
    <div class="howto-card">
      <strong>${svgIcon('exploracion','xs')} 2. Exploration</strong>
      <p>Optional. 3 random expedition actions. They consume biogas and bring resources: parts, hides, water, energy or annexation points.</p>
    </div>
    <div class="howto-card">
      <strong>${svgIcon('evento','xs')} 3. Event / Decision</strong>
      <p>Mandatory. Enkai sends an event. Choose between the Ancestral Path (Wisdom) or the Technological Path. Options that would leave any resource negative are blocked.</p>
    </div>
    <div class="howto-card">
      <strong>${svgIcon('diario','xs')} 4. Turn Summary</strong>
      <p>A table of the turn's consumption and production. Press "Next Turn" to continue.</p>
    </div>
  </div>
  <p style="margin-top:10px">During any phase you can open the <strong>Trade</strong> ${svgIcon('acuerdo','xxs')} panel in the top bar to exchange resources for cattle with neighbouring villages.</p>
</div>

<div class="howto-section">
  <div class="howto-sec-title">${svgIcon('armonia','sm')} Village Variables</div>
  <div class="howto-vars">
    <div class="howto-var"><span class="hv-icon">${svgIcon('poblacion','xs')}</span><span class="hv-name">Population (start 25)</span><span class="hv-desc">Village souls. If it reaches 0, the game ends. Needs cattle to feed on each turn (1 head per 10 people). Population victory is reached at 150 souls.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('ganado','xs')}</span><span class="hv-name">Cattle (start 30)</span><span class="hv-desc">The soul of the Maasai. Consumes 0.5 pasture per head/turn (or vegetables if pasture runs out). Drinks purified water. If it reaches 0, the game ends. With no pasture OR vegetables, 25% of the herd dies that turn.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('energia','xs')}</span><span class="hv-name">Energy (start 60)</span><span class="hv-desc">Powers all infrastructure. If it reaches 0, the game ends. Solar panels generate +6/turn, wind turbines +4/turn (consuming 1). Workshop, purifiers and factories each consume 1/turn.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('armonia','xs')}</span><span class="hv-name">Harmony (start 55)</span><span class="hv-desc">Spiritual cohesion of the people. Decays -1 naturally each turn. Famines, droughts and Enkai's wrath reduce it further. If it reaches 0, the game ends. Each territory annexation costs 50 harmony.</span></div>
  </div>
</div>

<div class="howto-section">
  <div class="howto-sec-title">${svgIcon('pasto','sm')} Resources</div>
  <div class="howto-vars">
    <div class="howto-var"><span class="hv-icon">${svgIcon('aguaBruta','xs')}</span><span class="hv-name">Raw Water (start 40)</span><span class="hv-desc">Untreated water from expeditions, rain and wells. Purifiers convert it to pure water (8 raw → 6 pure per purifier/turn).</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('aguaPurificada','xs')}</span><span class="hv-name">Pure Water (start 30)</span><span class="hv-desc">Drunk by population and cattle each turn. If there is not enough for either group, that group loses 10% of its members that turn.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('pasto','xs')}</span><span class="hv-name">Pasture (start 70)</span><span class="hv-desc">Main cattle food. Each head consumes 0.5/turn. Crop fields produce +8/turn. If short, cattle eat vegetables; if none, 25% of the herd dies.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('estiercol','xs')}</span><span class="hv-name">Manure (start 15)</span><span class="hv-desc">Cattle produce 0.5/head/turn automatically. Biogas factories convert it into biogas (4 manure → 5 biogas). Also needed to build crop fields and planters.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('vegetales','xs')}</span><span class="hv-name">Vegetables (start 5)</span><span class="hv-desc">Emergency food for cattle when pasture runs short. Maasai do not eat vegetables. Vertical planters produce +6/turn.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('pieles','xs')}</span><span class="hv-name">Hides (start 0)</span><span class="hv-desc">Obtained from cattle sacrificed to feed the village and from hunts. Primary input for crafting vehicles in the Workshop. Also used in rituals and construction.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('piezas','xs')}</span><span class="hv-name">Parts (start 3)</span><span class="hv-desc">Technological materials salvaged while exploring. Used to build almost all infrastructure in the game.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('motores','xs')}</span><span class="hv-name">Engines (start 2)</span><span class="hv-desc">Solar and wind components. Required for advanced infrastructure (panels, turbines, purifiers) and for crafting vehicles.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('biogas','xs')}</span><span class="hv-name">Biogas (start 30)</span><span class="hv-desc">Fuel for expeditions. Most exploration actions consume it. Biogas factories produce it using manure as input.</span></div>
  </div>
</div>

<div class="howto-section">
  <div class="howto-sec-title">${svgIcon('campoCultivo','sm')} Infrastructure — Passive Production Each Turn</div>
  <p>Once built, these installations work automatically at the end of each turn. The HUD shows how many you have in the "PRODUCTION/TURN" section.</p>
  <div class="howto-vars">
    <div class="howto-var"><span class="hv-icon">${svgIcon('campoCultivo','xs')}</span><span class="hv-name">Crop Field</span><span class="hv-desc">Produces <strong>+8 pasture/turn</strong>. Consumes 0.5 energy/turn. Built with manure and energy. Ancestral branch.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('jardinera','xs')}</span><span class="hv-name">Vertical Planter</span><span class="hv-desc">Produces <strong>+6 vegetables/turn</strong>. Consumes 0.5 energy/turn. Built with manure, parts and engines. Technology branch.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('depuradora','xs')}</span><span class="hv-name">Solar Purifier</span><span class="hv-desc">Converts <strong>8 raw water → 6 pure water</strong> per unit/turn. Consumes 1 energy/turn. Built with parts and engines. Technology branch.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('fabricaBiogas','xs')}</span><span class="hv-name">Biogas Factory</span><span class="hv-desc">Converts <strong>4 manure → 5 biogas</strong> per unit/turn. Consumes 1 energy/turn. Built with parts and engines. Technology branch.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('panelSolar','xs')}</span><span class="hv-name">Solar Panel</span><span class="hv-desc">Generates <strong>+6 energy/turn</strong>. Build cost: 5 parts and 1 engine. Requires Workshop. Technology branch.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('aerogenerador','xs')}</span><span class="hv-name">Wind Turbine</span><span class="hv-desc">Generates <strong>+4 energy/turn</strong> but consumes 1 to operate (net +3). Cost: 3 parts, 2 engines. Requires Workshop. Technology branch.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('taller','xs')}</span><span class="hv-name">Mechanical Workshop</span><span class="hv-desc">Key installation. Allows crafting vehicles with hides, parts and engines, and building panels and turbines. Consumes <strong>1 energy/turn</strong>. Cost: 8 parts, 2 engines, 6 energy.</span></div>
  </div>
</div>

<div class="howto-section">
  <div class="howto-sec-title">${svgIcon('moto','sm')} Vehicles — Crafting in the Mechanical Workshop</div>
  <p>Vehicles unlock exclusive actions in the Exploration phase. You need at least one Mechanical Workshop built to craft them.</p>
  <div class="howto-vars">
    <div class="howto-var"><span class="hv-icon">${svgIcon('moto','xs')}</span><span class="hv-name">Herding Bike</span><span class="hv-desc">Craft cost: 15 hides · 10 parts · 1 engine. Unlocks savanna patrols, herd tracking and night-time cattle protection.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('buggy','xs')}</span><span class="hv-name">Exploration Buggy</span><span class="hv-desc">Craft cost: 25 hides · 15 parts · 1 engine. Access to ruins, Ngorongoro Crater, rescues and scientific expeditions.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('camion','xs')}</span><span class="hv-name">Water Truck</span><span class="hv-desc">Craft cost: 35 hides · 20 parts · 2 engines. Long-distance routes to Lake Natron and humanitarian missions with large water loads.</span></div>
  </div>
  <p style="margin-top:8px">You can also obtain vehicles directly through construction actions (with parts and engines), though on a smaller scale.</p>
</div>

<div class="howto-section">
  <div class="howto-sec-title">${svgIcon('ancestral','sm')} Enkai's Path</div>
  <p>Enkai is the dual god of the Maasai: benevolent as Enkai-Naibor (the white) and destructive as Enkai-Narok (the black). Every action adds <strong>+1 point</strong> to one of his two branches, which each start at <strong>10 points</strong>.</p>
  <div class="howto-grid">
    <div class="howto-card wisdom-card">
      <strong>${svgIcon('ancestral','xs')} Wisdom — Ancestral Path</strong>
      <p>Rites, herding, festivals and Maasai tradition. Promotes harmony, cattle and tribal cohesion.</p>
    </div>
    <div class="howto-card tech-card">
      <strong>${svgIcon('tecnologia','xs')} Technology — Solar Path</strong>
      <p>Infrastructure, vehicles and solarpunk science. Generates material resources and production efficiency.</p>
    </div>
  </div>
  <div class="howto-vars" style="margin-top:12px">
    <div class="howto-var"><span class="hv-icon">${svgIcon('trofeo','xs')}</span><span class="hv-name">Victory via Enkai</span><span class="hv-desc">Reach <strong>250 points in BOTH branches</strong> simultaneously. The most demanding — and the most epic — victory condition.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('advertencia','xs')}</span><span class="hv-name">Imbalance (more than 15 points apart)</span><span class="hv-desc">If the gap between branches exceeds 15 points, actions on the <strong>dominant branch are blocked</strong>. Enkai also sends climate disasters at the end of each unbalanced turn: storms, droughts, plagues or earthquakes.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('armonia','xs')}</span><span class="hv-name">Restoring Balance</span><span class="hv-desc">Choose actions from the weaker branch until the gap falls to 15 points or less. Enkai's events always offer both options — use them strategically.</span></div>
  </div>
</div>

<div class="howto-section">
  <div class="howto-sec-title">${svgIcon('anexion','sm')} Territories and Annexation</div>
  <div class="howto-vars">
    <div class="howto-var"><span class="hv-icon">${svgIcon('anexion','xs')}</span><span class="hv-name">Starting territory: 1</span><span class="hv-desc">You begin with your home village. Annexed territories expand your influence across the Serengeti.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('acuerdo','xs')}</span><span class="hv-name">Earning Annexation Points</span><span class="hv-desc">Diplomatic explorations (aiding villages in crisis, supplying water, inter-tribal festivals) give you annexation points. With a point available, the "Annex Territory" button appears in the side panel.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('armonia','xs')}</span><span class="hv-name">Annexation Cost: 50 Harmony</span><span class="hv-desc">Each annexation costs 50 harmony points. If you don't have enough the button turns red and nothing is deducted. You can only annex <strong>1 territory per turn</strong>.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('trofeo','xs')}</span><span class="hv-name">Victory by Territory</span><span class="hv-desc">Reach <strong>21 territories</strong> (your village + 20 annexed). The most diplomatic victory route.</span></div>
  </div>
</div>

<div class="howto-section">
  <div class="howto-sec-title">${svgIcon('acuerdo','sm')} Trade with Neighbouring Villages</div>
  <p>The <strong>Trade</strong> button in the top bar opens the exchange market. Neighbouring villages offer buy and sell deals for resources, <strong>always in exchange for cattle</strong>.</p>
  <div class="howto-vars">
    <div class="howto-var"><span class="hv-icon">${svgIcon('ganado','xs')}</span><span class="hv-name">Buy</span><span class="hv-desc">Spend cattle and receive the offered resource (water, pasture, parts, biogas, etc.).</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('pieles','xs')}</span><span class="hv-name">Sell</span><span class="hv-desc">Hand over the indicated resource and receive cattle in return.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('diario','xs')}</span><span class="hv-name">Number of Offers</span><span class="hv-desc">Equal to your annexed territories minus 1 (maximum 6). With only 1 territory there is no trade. Offers are fixed at the start of the turn and do not change until the next one.</span></div>
  </div>
</div>

<div class="howto-section">
  <div class="howto-sec-title">${svgIcon('trofeo','sm')} Critical Survival Mechanics</div>
  <div class="howto-vars">
    <div class="howto-var"><span class="hv-icon">${svgIcon('sequia','xs')}</span><span class="hv-name">Cattle Famine (25%)</span><span class="hv-desc">If at the end of the turn there is neither pasture nor vegetables for the cattle, 25% of the herd dies and their hides go to inventory. Harmony falls -8.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('aguaBruta','xs')}</span><span class="hv-name">Dehydration (10%)</span><span class="hv-desc">If there is not enough pure water for the population, 10% of the people die. If there is not enough for the cattle either, 10% of the herd dies. Both are evaluated independently.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('bloqueado','xs')}</span><span class="hv-name">Blocked Event Options</span><span class="hv-desc">In the Event phase, any option that would leave a resource negative appears blocked and cannot be chosen. The game guarantees at least one viable option is always available.</span></div>
    <div class="howto-var"><span class="hv-icon">${svgIcon('advertencia','xs')}</span><span class="hv-name">Enkai's Wrath</span><span class="hv-desc">When Enkai's branches are unbalanced (more than 15 points apart), a random disaster strikes at the end of the turn: storm (-energy, -cattle), drought (-water, -pasture), earthquake (-parts, -engines) or plague (-cattle, -harmony).</span></div>
  </div>
</div>

<div class="howto-section">
  <div class="howto-sec-title">${svgIcon('trofeo','sm')} Victory and Defeat Conditions</div>
  <div class="howto-grid">
    <div class="howto-card">
      <strong style="color:var(--sun-gold)">${svgIcon('trofeo','xs')} Victory (any one of 3)</strong>
      <p>• 250 pts Wisdom AND 250 pts Technology<br>• Population ≥ 150 souls<br>• 21 territories (1 own + 20 annexed)</p>
    </div>
    <div class="howto-card">
      <strong style="color:var(--blood-red)">${svgIcon('calavera','xs')} Defeat (any one of 4)</strong>
      <p>• Harmony reaches 0<br>• Energy reaches 0<br>• Cattle reaches 0<br>• Population reaches 0</p>
    </div>
  </div>
  <p style="margin-top:10px; font-size:12px; color:var(--ash)">Tip: the most accessible route for a first game is population or territories. Enkai's Path requires dozens of balanced turns and is the greatest challenge the game offers.</p>
</div>

  `;
}


// ─── AUDIO ────────────────────────────────────────────────────────────────────
let audioStarted = false;

function startAudio() {
  if (audioStarted) return;
  const audio = document.getElementById('bg-audio');
  if (!audio) return;
  audio.volume = parseFloat(document.getElementById('volume-slider')?.value || 0.5);
  audio.play().then(() => {
    audioStarted = true;
  }).catch(() => {
    // Autoplay blocked — will retry on next interaction
  });
}

function handleVolume(val) {
  const audio = document.getElementById('bg-audio');
  const icon  = document.getElementById('volume-icon');
  const v = parseFloat(val);
  if (audio) audio.volume = v;
  if (icon)  icon.textContent = v === 0 ? '🔇' : v < 0.4 ? '🔉' : '🔊';
  if (v > 0 && !audioStarted) startAudio();
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  showScreen('screen-menu');
  checkContinueBtn();

  // Start audio on first click anywhere (browser autoplay policy requires user gesture)
  document.addEventListener('click', () => startAudio(), { once: true });

  // Close trade panel when clicking outside the trade-wrap area
  document.addEventListener('click', (e) => {
    if (!tradeOpen) return;
    const wrap = document.getElementById('btn-trade')?.closest('.trade-wrap');
    if (wrap && !wrap.contains(e.target)) closeTrade();
  });
});
