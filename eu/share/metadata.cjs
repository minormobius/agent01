// One canonical card per tool. Map and simulator links can carry arbitrary camera
// and model parameters, so the preview describes the tool, not a particular run.
const { readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const assert = require('node:assert/strict');
const root = resolve(__dirname, '../public');
const origin = 'https://eu.mino.mobi';
const cards = {
  home: {
    heading: 'Explore<br>Europa',
    caption: 'Jupiter’s ocean moon',
    title: 'Europa Atlas — Explore Jupiter’s icy moon',
    description:
      'Explore Voyager and Galileo images, walk across simulated ice and follow the heat that could keep an ocean liquid beneath Europa’s surface.',
    alt: 'The sunlit arc of Europa, crossed by reddish fractures, in a Galileo color mosaic.',
  },
  map: {
    heading: 'Map of<br>Europa',
    caption: 'Voyager + Galileo',
    title: 'Interactive map of Europa',
    description:
      'Explore Galileo imagery and stereo heights alongside simulated ice thickness, seafloor depth, currents and frost. Find where Jupiter is overhead.',
    alt: 'A pin marks Cilix Crater on a globe made from Voyager and Galileo imagery. A coordinate grid crosses the fractures of Rhadamanthys Linea and Yelland Linea.',
  },
  surface: {
    heading: 'Walk on<br>Europa',
    caption: 'Simulated terrain',
    title: 'Walk across Europa’s ice',
    description:
      'Look out toward Jupiter from Conamara Chaos. Explore simulated terrain anchored to Galileo stereo elevations where available.',
    alt: 'Jupiter above the ridges and broken ice of a simulated landscape at Conamara Chaos.',
  },
  interior: {
    heading: 'Inside<br>Europa',
    caption: 'Interior model',
    title: 'Inside Europa, from ice to core',
    description:
      'Explore a cutaway of Europa. Change the thickness of the ice and ocean and trace pressure, temperature and gravity down to the center.',
    alt: 'A model of Europa with one eighth cut away to show an ice shell, ocean, rocky mantle and possible metal core.',
  },
  evolution: {
    heading: 'Europa<br>through time',
    caption: '4.5 billion years · Simulation',
    title: 'Europa through 4.5 billion years',
    description:
      'Change the starting temperature, water content and tidal heating of a model Europa. Watch an ocean form and explore a possible seafloor.',
    alt: 'A simulated seafloor map shows deep blue basins and rust-colored ridges in a model of Europa’s evolution.',
  },
  ocean: {
    heading: 'Ocean<br>currents',
    caption: 'Circulation model',
    title: 'Ocean currents beneath Europa’s ice',
    description:
      'Follow simulated currents through a hidden ocean. Change the tides and grain size to see where sediment moves and how the ice responds.',
    alt: 'Turquoise and gold current bands traced by particles in a simulation of Europa’s ocean.',
  },
  ice: {
    heading: 'Ice in<br>motion',
    caption: 'Conamara · simulation',
    title: 'Ice in motion at Conamara Chaos — Europa Atlas',
    description:
      'Watch 139 simulated ice blocks shift and turn. Test how ocean heat and tides shape the ice against a reconstruction from Galileo images.',
    alt: 'Orange arrows trace the simulated motion of fractured blue ice blocks at Conamara Chaos.',
  },
  frost: {
    heading: 'Frost &amp;<br>shadow',
    caption: 'Water cycle · Conamara',
    title: 'Frost and shadow on Europa',
    description:
      'Watch sunlight cross the ice of Conamara Chaos. Map temperature, sublimation and frost across a simulated Europa grounded in Galileo measurements.',
    alt: 'A simulation of sunlight reaching the ridges of Conamara Chaos, with deep blue shadows and golden sunlit slopes.',
  },
  layers: {
    path: 'paper/layers',
    heading: 'From tides<br>to frost',
    caption: 'Research note · Conamara',
    title: 'From tides to frost — Europa Atlas',
    description:
      'Follow five physical models from Europa’s interior to a single patch of ice. Compare how ridges can shelter frost or accelerate its loss.',
    alt: 'Maps of computed sublimation over a smooth slope and over generated ridges at Conamara Chaos.',
  },
  living: {
    path: 'vent',
    heading: 'The living<br>tube',
    caption: 'Speculative biology',
    title: 'The living tube — Europa Atlas',
    description: 'Suppose a colony could build its own vent. Watch one tube grow, fork and lose its tips, then find it in a hypothetical Europan vent field.',
    alt: 'The simulated B04 colony, with a green living wall and a fork of exposed mineral at the top.',
  },
  archive: {
    path: 'vent/archive',
    heading: 'Vent<br>archive',
    caption: 'How the model changed',
    title: 'Vent archive — Europa Atlas',
    description: 'Follow the early experiments from colonizing a finished chimney to growing and joining mineral tubes. Revisit the original models and see why they changed.',
    alt: 'Three successive growth stages of a simulated tube, from a short collar to a forked mineral wall.',
  },
  field: {
    path: 'vent/field',
    heading: 'The vent<br>field',
    caption: 'Archive · 300 years on Europa 976',
    title: 'Archive · The vent field — Europa Atlas',
    description:
      'Follow six founders on an invented Europan seafloor. Block a vent, change the heat supply and watch 300 years of settlement across 96 patches.',
    alt: 'Green colonies cover jagged mineral chimneys as warm water rises from the fault terrace.',
  },
  lattice: {
    path: 'vent/descent/builders/crowns',
    heading: 'Living<br>lattice',
    caption: 'Archive · Speculative evolution',
    title: 'Archive · Living lattice — Europa Atlas',
    description:
      'Can a vent colony sense a neighbor through warm water? Evolve turning tips, fuse channels and test a century of growth under stress.',
    alt: 'A branching mineral chimney bends toward cooler water, with gold passages between blue-green tubes.',
  },
  wall: {
    path: 'vent/descent/builders',
    heading: 'The living<br>wall',
    caption: 'Archive · Speculative evolution',
    title: 'Archive · The living wall — Europa Atlas',
    description:
      'Grow a mineral chimney from a single collar. Follow heat through its branches and evolve a colony that builds its own vent.',
    alt: 'A mineral chimney covered with turquoise tissue divides into eight warm outlets above a dark seafloor.',
  },
  descent: {
    path: 'vent/descent',
    heading: 'The vent<br>tree',
    caption: 'Archive · Speculative evolution',
    title: 'Archive · The vent tree — Europa Atlas',
    description:
      'Grow a hypothetical organism on six Europan vents. Follow a single founder through 84 generations, from bare rock to a branching family tree.',
    alt: 'A radial genealogy on a deep blue background. Descendants branch out from a central founder, colored by thermal tolerance.',
  },
  sea: {
    path: 'vent/sea',
    heading: 'The vent<br>field',
    caption: 'The living tube · Field',
    title: 'The vent field — The living tube',
    description: 'Visit the 1,480-tonne scenario. Pick an outlet, inspect a tube grown under its local conditions and trace its surroundings on a fault terrace.',
    alt: 'A simulated forest of chimneys and krill beneath the ice of Europa.',
  },
  swarm: {
    path: 'vent/sea/neighborhoods/mouth/forest/swarm',
    heading: 'A living<br>swarm',
    caption: 'Europa · The food web',
    title: 'A living swarm · Europa Atlas',
    description: 'Watch krill gather over a vent forest and scatter as a filter feeder arrives. Can a second food source keep the swarm alive?',
    alt: 'Golden krill gather above blue-green vent towers as an imagined filter feeder swims in.',
  },
  migration: {
    path: 'vent/sea/neighborhoods/mouth/forest/migration',
    heading: 'The long<br>swim',
    caption: 'Europa · The migrating giants',
    title: 'The long swim · Europa Atlas',
    description: 'Follow a giant filter feeder across the vent forests of an imagined Europa. Is there enough krill to pay for the journey?',
    alt: 'An imagined filter feeder swimming through golden krill above the mapped vent district.',
  },
  forest: {
    path: 'vent/sea/neighborhoods/mouth/forest',
    heading: 'The feeding<br>grounds',
    caption: 'Europa · Speculative ecology',
    title: 'The feeding grounds · Europa Atlas',
    description: 'Grow a forest on 96 Europan springs. Can its krill feed a giant for ten thousand years?',
    alt: 'An imagined filter feeder swims above golden krill and the green crowns of a simulated vent forest.',
  },
  giants: {
    path: 'vent/sea/neighborhoods/mouth/giants',
    heading: 'Growing<br>giants',
    caption: 'Rook Rift · The 60 m test',
    title: 'Growing giants · Europa Atlas',
    description: 'Can a Europan vent keep a living crown sixty metres above the seabed? Grow a mineral tower with the heat and water of Rook Rift.',
    alt: 'A cutaway of a pale mineral tower with one hot channel feeding a living crown.',
  },
  couriers: {
    path: 'vent/sea/neighborhoods/mouth/couriers',
    heading: 'Krill<br>couriers',
    caption: 'Rook Rift · Mineral exchange',
    title: 'Krill couriers · Europa Atlas',
    description: 'A vent colony has food to spare. Could a shoal earn its meals by carrying stone? Test carbon and mineral exchange on a simulated Europa.',
    alt: 'A translucent grazer carrying amber grains among its legs.',
  },
  insulation: {
    path: 'vent/sea/neighborhoods/mouth/insulation',
    heading: 'Heat in the<br>living trunk',
    caption: 'Rook Rift · Insulation trials',
    title: 'Heat in the living trunk · Europa Atlas',
    description: 'Can an old mineral trunk keep feeding a vent colony? Trace heat from fluid to skin and compare twelve simulated lineages on Europa.',
    alt: 'A hot duct with a thin growing crown, an insulated stem and blue lateral roots.',
  },
  mouth: {
    path: 'vent/sea/neighborhoods/mouth',
    heading: 'A living<br>vent',
    caption: 'Rook Rift · Roots and crown',
    title: 'A living vent · Europa Atlas',
    description: 'Grow cold-water roots, split the hot ducts and bridge the gaps. Test how a colony on an imagined Europa pays for its crown.',
    alt: 'Blue roots and a branching green crown with golden filter bridges in the simulated waters of Rook Rift.',
  },
  swim: {
    path: 'vent/sea/neighborhoods/swim',
    heading: 'Swim the<br>vent forest',
    caption: 'Rook Rift · Sill Ring',
    title: 'Swim the vent forest · Europa Atlas',
    description: 'Pilot a dive between 96 springs on an imagined Europa. Look inside a colony and follow a pulse of food from the rift to the ring.',
    alt: 'A school of pink krill in the plume over mineral stacks and luminous green living tubes at Rook Rift.',
  },
  neighborhoods: {
    path: 'vent/sea/neighborhoods',
    heading: 'Two<br>neighborhoods',
    caption: '96 springs · 300 years',
    title: 'Two neighborhoods · Europa Atlas',
    description: 'Move a rift and a ring of springs closer together. Watch 300 years of settlement on Europa’s imagined seafloor and follow the plumes above it.',
    alt: 'Two rings of glowing amber vents at Sill Ring with fine currents flowing over the seafloor.',
  },
  currents: {
    path: 'vent/sea/flow',
    heading: 'Vent<br>currents',
    caption: 'A day on the seafloor',
    title: 'Currents in the vent forest — Europa Atlas',
    description: 'Release dye over 96 simulated outlets. Change the current, switch on rising plumes and follow the pulse for 24 hours.',
    alt: 'Turquoise currents stream over a simulated terrace where amber dye spreads from clusters of hydrothermal vents.',
  },
  branching: {
    path: 'vent/sea/tubes',
    heading: 'Hotter water,<br>colder tips',
    caption: 'Branching at the vents',
    title: 'Hotter water, colder tips — Europa Atlas',
    description: 'Grow the same colony four ways to discover why tubes in a more productive Europan sea can have fewer branches.',
    alt: 'A simulated colony of branching turquoise mineral tubes with exposed gray tips.',
  },
  feeding: {
    path: 'vent/sea/range',
    heading: 'How far<br>to feed?',
    caption: 'The krill budget',
    title: 'How far to feed? — Europa Atlas',
    description: 'Test how much krill a hypothetical Europan ocean could sustain and how far a filter feeder would have to swim.',
    alt: 'A circular map of 250 hypothetical vent districts and the feeding radius of a large swimmer.',
  },
  paper: {
    heading: 'Inventing<br>Europa',
    caption: 'Working paper · 0.4',
    title: 'Inventing Europa — From tidal heating to frost at Conamara Chaos',
    description:
      'Can broken ice tell us when Europa’s ocean formed? Follow 4,096 paired simulations from tidal heating to frost, explore the models and download the code.',
    alt: 'Pages of Inventing Europa, working draft 0.4, open to simulated maps of water loss on smooth and ridged ice.',
  },
};

function head(key) {
  const { title, description, alt } = cards[key];
  const url = origin + (key === 'home' ? '/' : '/' + (cards[key].path ?? key) + '/');
  const image = origin + '/share/' + key + '.jpg';
  const tags = {
    description,
    'og:site_name': 'Europa Atlas',
    'og:type': ['paper', 'layers'].includes(key) ? 'article' : 'website',
    'og:url': url,
    'og:title': title,
    'og:description': description,
    'og:image': image,
    'og:image:type': 'image/jpeg',
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': alt,
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image,
    'twitter:image:alt': alt,
  };
  const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  return [
    '    <!-- Share card -->',
    '    <link rel="canonical" href="' + url + '" />',
    ...Object.entries(tags).map(
      ([id, value]) =>
        '    <meta ' +
        (id.startsWith('og:') ? 'property' : 'name') +
        '="' +
        id +
        '" content="' +
        escape(value) +
        '" />',
    ),
    '    <!-- /Share card -->',
  ].join('\n');
}

function sync(key, write = false) {
  const file = resolve(root, key === 'home' ? '' : (cards[key].path ?? key), 'index.html');
  const html = readFileSync(file, 'utf8');
  const old = html.match(/<head>[\s\S]*?<\/head>/)[0];
  const clean = old
    .replace(/    <!-- Share card -->[\s\S]*?<!-- \/Share card -->\n/g, '')
    .replace(/^    <meta\s+(?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>\n/gm, '')
    .replace(/^    <link rel="canonical"[^>]*>\n/gm, '');
  const next = clean.replace('</title>', '</title>\n' + head(key));
  assert(next.includes('og:image'), file);
  if (write && next !== old) writeFileSync(file, html.replace(old, next));
  else assert(next === old, 'Refresh ' + key + ' with node share/metadata.cjs --write');
}

function check() {
  const images = new Set();
  for (const key of Object.keys(cards)) {
    sync(key);
    const jpeg = readFileSync(resolve(root, 'share', key + '.jpg'));
    // Chromium produces a baseline JPEG. The SOF0 header gives the true dimensions.
    assert.equal(jpeg.readUInt16BE(0), 0xffd8);
    const marker = jpeg.indexOf(Buffer.from([0xff, 0xc0]));
    assert(marker > 0 && jpeg.length < 1000000, key);
    assert.equal(jpeg.readUInt16BE(marker + 5), 630, key);
    assert.equal(jpeg.readUInt16BE(marker + 7), 1200, key);
    images.add(jpeg.toString('base64'));
  }
  assert.equal(images.size, Object.keys(cards).length);
  console.log(
    'Verified unique 1200 × 630 social images, Open Graph and large Twitter cards for all Atlas pages.',
  );
}
if (require.main === module) {
  if (process.argv.includes('--write')) for (const key of Object.keys(cards)) sync(key, true);
  check();
}
module.exports = { cards, check, sync };
