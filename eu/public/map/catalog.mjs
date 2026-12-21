// Numeric map styles. All heights in the interior group refer to the same
// unperturbed spherical surface. The last three groups have independent inputs.
const ice = ['#132354', '#2057a3', '#2387b4', '#27bacc', '#8ae2d7', '#f3ffea'];
const ocean = ['#512274', '#25429c', '#1268a5', '#00aba7', '#75e0ac', '#ffed98'];
const rock = ['#2a1b45', '#74324a', '#be5846', '#ec8b51', '#f8c377', '#fff3b5'];
const velocity = ['#081334', '#163675', '#00778a', '#17bc9f', '#aee57e', '#ffe380', '#ff8d52'];
const heat = ['#150f3f', '#3b338b', '#3876b8', '#44bdc7', '#f8e581', '#ff9052', '#a82a42'];
const fire = ['#161331', '#4d2466', '#93376f', '#d55055', '#ff9750', '#ffec92'];
const diverge = ['#47e4e7', '#2177ae', '#162f63', '#151a31', '#863757', '#ed724b', '#ffdb85'];
const deposit = ['#ffbd6a', '#e2634d', '#883242', '#171c31', '#105469', '#2fbdb0', '#c3ffbc'];
const globe = ['#201738', '#233563', '#385e94', '#182532', '#b06750', '#f6b16e', '#ffedb9'];
const mask = ['#13273a', '#83f3d7'];
const km = 'km',
  rate = 'µm/yr';
export const groups = [
  [
    'Structure',
    [
      [
        'ice',
        'Ice thickness',
        km,
        ice,
        'Thickness from the reference surface to the generated ice underside.',
      ],
      ['rock', 'Depth to rock', km, rock, 'Surface to the synthetic seafloor, including ice and liquid.'],
      ['ocean', 'Liquid depth', km, ocean, 'Water column between the underside of the ice and the seafloor.'],
      [
        'floor',
        'Seafloor relief',
        km,
        diverge,
        'Height relative to the mean seafloor. Positive values point outward.',
      ],
      [
        'roof',
        'Ice underside',
        km,
        diverge,
        'Height relative to the mean ice base. Positive means thinner ice.',
      ],
      ['pressure', 'Ice load', 'MPa', ice, 'Ice overburden at the base with constant density and gravity.'],
    ],
  ],
  [
    'Flotation & tides',
    [
      [
        'freeboard',
        'Freeboard anomaly',
        'm',
        diverge,
        'Extra height of a freely floating column relative to mean ice. A flotation estimate, separate from stereo elevations.',
      ],
      [
        'draft',
        'Submerged ice',
        km,
        ice,
        'Floating draft below a hypothetical waterline. Ice and water densities are 917 and 1,000 kg/m³.',
      ],
      [
        'lid',
        'Adjusted ice',
        km,
        ice,
        'After one Myr of regional heat and current redistribution. Thickness changes are limited to 10%.',
      ],
      [
        'spread',
        'Spreading stress',
        'kPa',
        velocity,
        'Downslope traction after thermal adjustment, assuming local flotation. Ocean traces show flow. The pin reports the stress bearing.',
      ],
      [
        'tide',
        'Peak tidal shear',
        'kPa',
        fire,
        'Largest in-plane shear stress over a model orbit and all fault orientations, before friction. No block velocity is implied.',
      ],
      [
        'drag',
        'Current drag',
        'µPa',
        ocean,
        'Direct traction on the ice from the upper ocean. Units are micropascals.',
      ],
    ],
  ],
  [
    'Flexural isostasy',
    [
      [
        'flex',
        'Flexural relief',
        'm',
        diverge,
        'Surface height relative to the mean for a uniform elastic plate over water. The ice thickens from below.',
      ],
      [
        'change',
        'Bending effect',
        'm',
        diverge,
        'Surface height with bending minus local freeboard. Negative values show where support lowers the surface.',
      ],
      [
        'flexBase',
        'Flexed ice base',
        'm',
        diverge,
        'Ice underside relative to its mean. Both boundaries shift together, preserving the prescribed ice thickness.',
      ],
      [
        'flexOcean',
        'Flexed ocean depth',
        km,
        ocean,
        'Water column after the ice moves vertically over a fixed seafloor. Currents still use the original basin.',
      ],
    ],
  ],
  [
    'Ocean & sediment',
    [
      [
        'current',
        'Under-ice current',
        'mm/s',
        velocity,
        'Speed and direction of the upper return flow. Bearing is clockwise from north.',
      ],
      [
        'bottom',
        'Near-bed current',
        'mm/s',
        velocity,
        'Lower-layer current. The two-layer model gives equal speeds in opposite directions.',
      ],
      [
        'tidalHeat',
        'Tidal heating',
        'mW/m²',
        fire,
        'Prescribed tidal heat flux into the water reservoir, including its global mean.',
      ],
      [
        'heat',
        'Heat anomaly',
        'mW/m²',
        diverge,
        'Local heat surplus or deficit relative to the global ocean budget.',
      ],
      [
        'melt',
        'Basal melt anomaly',
        'mm/yr',
        diverge,
        'Current-driven redistribution only. Positive values favor melting.',
      ],
      [
        'shift',
        'Ice base shift',
        'm',
        diverge,
        'Additional displacement from current heat exchange. Positive values mean melting.',
      ],
      [
        'bed',
        'Bed change',
        'm',
        deposit,
        'Net sediment change on a signed log scale. Negative means scour, positive means deposition.',
      ],
      [
        'gross',
        'Sediment export',
        'm',
        rock,
        'Accumulated thickness leaving a cell. A grain can move more than once.',
      ],
    ],
  ],
  [
    'Surface & frost',
    [
      [
        'high',
        'Peak temperature',
        'K',
        heat,
        'Warmest surface temperature on a repeating equinox day with an eclipse.',
      ],
      ['low', 'Night minimum', 'K', ice, 'Minimum temperature over the same modeled day, including eclipse.'],
      [
        'mean',
        'Mean temperature',
        'K',
        heat,
        'Daily mean surface temperature. Global cells assume level ground.',
      ],
      [
        'net',
        'Frost balance',
        rate,
        deposit,
        'Water returned minus total removal. Orange loses ice, green gains it. Signed log scale.',
      ],
      ['loss', 'Sublimation', rate, fire, 'Gross thermal release of pure water ice. Log scale.'],
      [
        'arrival',
        'Water return',
        rate,
        ice,
        'Incoming water from assumed ballistic redistribution and intact return. Log scale.',
      ],
      ['fresh', 'Fresh frost', '%', ice, 'Returned water fraction in a 10 µm surface layer after 100 years.'],
      [
        'crystal',
        'Crystal order',
        '%',
        ocean,
        'Illustrative balance of thermal annealing and radiation damage.',
      ],
      [
        'sinter',
        'Time above 115 K',
        '%',
        fire,
        'Fraction of each day at or above 115 K. A proxy for conditions favoring grain bonding.',
      ],
      [
        'dose',
        'Radiation index',
        '×',
        fire,
        'Assumed exposure relative to the global mean, used in surface processing.',
      ],
    ],
  ],
  [
    'Galileo inputs',
    [
      [
        'mapped',
        'Thermal coverage',
        '',
        mask,
        'Where both surface properties were recovered from published figures. Dark cells use regional estimates.',
      ],
      [
        'albedo',
        'Bond albedo',
        '',
        ice,
        'Reflected fraction of solar energy. Digitized retrievals with gaps filled by hemispheric trends.',
      ],
      [
        'gamma',
        'Thermal inertia',
        'SI',
        rock,
        'In J m⁻² K⁻¹ s⁻½. Digitized retrievals with regional estimates in the gaps.',
      ],
    ],
  ],
  [
    'Conamara · 100 km',
    [
      [
        'motion',
        'Block travel',
        km,
        velocity,
        'Hypothetical displacement of 139 blocks over 100 kyr. Each domain uses the nearest tracer.',
      ],
      [
        'turn',
        'Block rotation',
        '°',
        diverge,
        'Positive turns are counterclockwise. Raw model angles can exceed the small-angle approximation.',
      ],
      [
        'strain',
        'Shear strain',
        '%',
        fire,
        'Difference of principal strains from neighboring displacements. Large strains violate the linear approximation.',
      ],
    ],
  ],
  [
    'Sky',
    [
      [
        'jupiter',
        'Jupiter altitude',
        '°',
        globe,
        'Center of Jupiter above or below the level horizon. Mean synchronous geometry, with libration and local relief omitted.',
      ],
    ],
  ],
];
export const layers = Object.fromEntries(
  groups.flatMap(([group, items]) =>
    items.map(([key, name, unit, colors, description]) => [
      key,
      {
        key,
        name,
        unit,
        colors,
        description,
        group,
        flow: group === 'Ocean & sediment' || ['spread', 'tide', 'lid', 'drag'].includes(key),
        climate: ['Surface & frost', 'Galileo inputs'].includes(group),
        regional: group === 'Conamara · 100 km',
        sky: group === 'Sky',
        plate: group === 'Flexural isostasy',
        history: ['shift', 'bed', 'gross'].includes(key),
        structure: ['Structure', 'Flexural isostasy'].includes(group) || ['freeboard', 'draft'].includes(key),
      },
    ]),
  ),
);
export const shortcuts = [
  ['surface', 'Imagery'],
  ['ice', 'Ice thickness'],
  ['flex', 'Isostasy'],
  ['rock', 'Rock depth'],
  ['current', 'Currents'],
  ['heat', 'Heat flux'],
  ['tide', 'Tides'],
  ['spread', 'Spreading'],
  ['high', 'Temperature'],
  ['net', 'Frost'],
];
export const layerTitle = (key) => (key === 'surface' ? 'Spacecraft imagery' : layers[key].name);
const fixed = {
  jupiter: [-90, 90],
  mapped: [0, 1],
  loss: [0.0001, 10],
  arrival: [0.005, 3],
  net: [-1, 1],
  high: [40, 145],
  low: [40, 95],
  mean: [40, 115],
  crystal: [0, 100],
  fresh: [0, 100],
};
export function scale(key, values) {
  let low = Infinity,
    high = -Infinity;
  for (const v of values)
    if (Number.isFinite(v)) {
      low = Math.min(low, v);
      high = Math.max(high, v);
    }
  if (fixed[key]) [low, high] = fixed[key];
  else if ([diverge, deposit].includes(layers[key].colors)) {
    high = Math.max(Math.abs(low), Math.abs(high));
    low = -high;
  } else if (['current', 'bottom', 'spread', 'motion', 'strain', 'gross', 'drag'].includes(key)) low = 0;
  const log = key === 'loss' || key === 'arrival';
  const signed = key === 'net' || key === 'bed';
  const transform = (v) =>
    log
      ? Math.log(Math.max(low, v))
      : signed
        ? Math.sign(v) * Math.log1p(Math.abs(v) / (key === 'net' ? 0.01 : 1))
        : v;
  const start = transform(low),
    end = transform(high);
  return {
    low,
    high,
    mid: log ? Math.sqrt(low * high) : (low + high) / 2,
    unit: (v) => (start === end ? 0.5 : Math.min(1, Math.max(0, (transform(v) - start) / (end - start)))),
  };
}
export function format(key, v, unit = true) {
  if (!Number.isFinite(v)) return 'No value';
  if (key === 'mapped') return v ? 'Figure estimate' : 'Regional prior';
  const suffix = layers[key].unit;
  const n = Math.abs(v);
  const num =
    key === 'flexOcean'
      ? v.toFixed(3)
      : n === 0
        ? '0'
        : n < 0.001
          ? v.toExponential(1)
          : n < 0.1
            ? +v.toPrecision(3)
            : n < 10
              ? +v.toFixed(2)
              : n < 200
                ? +v.toFixed(1)
                : Math.round(v);
  return (
    String(num).replace(/^-/, '−') +
    (unit && suffix ? (['%', '°', '×'].includes(suffix) ? '' : ' ') + suffix : '')
  );
}
export function palette(colors) {
  const stops = colors.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  return Array.from({ length: 256 }, (_, j) => {
    const x = (j * (stops.length - 1)) / 255,
      i = Math.floor(x);
    return stops[i].map((v, k) => Math.round(v + (x - i) * ((stops[i + 1]?.[k] ?? v) - v)));
  });
}
