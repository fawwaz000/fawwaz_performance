/* =====================================================================
   Fawwaz Performance Shop — Catalog, Fitment, Bundles & Reference Data
   All prices are stored in MYR (Malaysian Ringgit) as the base currency.
   ===================================================================== */

const CURRENCY_CONFIG = {
  MYR: { symbol: 'RM', rate: 1, decimals: 0 },
  USD: { symbol: '$', rate: 0.225, decimals: 0 },
  SGD: { symbol: 'S$', rate: 0.30, decimals: 0 }
};

const VEHICLES = [
  { id: 'fl5', name: 'Honda Civic Type R (FL5 / FK8)', year: '2017–2026', chassis: 'K20C1 2.0T' },
  { id: 'a90', name: 'Toyota GR Supra (A90 / MK5)', year: '2019–2026', chassis: 'B58 3.0T' },
  { id: 'gr-yaris', name: 'Toyota GR Yaris / GR Corolla', year: '2020–2026', chassis: 'G16E-GTS 1.6T' },
  { id: 'r35', name: 'Nissan GT-R (R35)', year: '2009–2025', chassis: 'VR38DETT 3.8TT' },
  { id: 'g80', name: 'BMW M3 / M4 (G80 / G82)', year: '2021–2026', chassis: 'S58 3.0TT' },
  { id: 'wrx', name: 'Subaru WRX STI (VA / VAB)', year: '2015–2021', chassis: 'EJ257 2.5T' },
  { id: 'evox', name: 'Mitsubishi Lancer Evo X (CZ4A)', year: '2008–2016', chassis: '4B11T 2.0T' },
  { id: 'golf-r', name: 'Volkswagen Golf R (MK7.5 / MK8)', year: '2018–2026', chassis: 'EA888 2.0T' },
  { id: 'mx5', name: 'Mazda MX-5 Miata (ND)', year: '2016–2026', chassis: 'Skyactiv-G 2.0' }
];

const CATEGORIES = [
  { id: 'turbo', name: 'Turbo & Boost', img: 'assets/images/turbo.jpg' },
  { id: 'exhaust', name: 'Exhaust Systems', img: 'assets/images/exhaust.jpg' },
  { id: 'suspension', name: 'Suspension', img: 'assets/images/coilover.jpg' },
  { id: 'wheels', name: 'Forged Wheels', img: 'assets/images/wheel.svg' },
  { id: 'brakes', name: 'Big Brake Kits', img: 'assets/images/brakes.svg' },
  { id: 'intake', name: 'Cold Air Intake', img: 'assets/images/intake.svg' },
  { id: 'cooling', name: 'Intercoolers', img: 'assets/images/intercooler.jpg' },
  { id: 'aero', name: 'Carbon Aero', img: 'assets/images/wing.jpg' },
  { id: 'drivetrain', name: 'Clutch & Drive', img: 'assets/images/clutch.svg' },
  { id: 'all', name: 'All Parts', img: 'assets/images/hero.jpg' }
];

const PRODUCTS = [
  {
    id: 'fps-turbo-gtx35',
    sku: 'FPS-TB-3582R',
    name: 'Apex Billet Ball-Bearing Turbocharger',
    brand: 'Fawwaz Racing',
    category: 'turbo',
    price: 7490,
    comparePrice: 8290,
    rating: 4.9,
    reviewCount: 48,
    stock: 6,
    badge: 'BEST SELLER',
    hpGain: 118,
    torqueGain: 110,
    weightDelta: -1.4,
    fitment: ['fl5', 'a90', 'wrx', 'evox', 'golf-r'],
    universal: false,
    img: 'assets/images/turbo.jpg',
    subtitle: 'Gen-II CNC billet compressor wheel with ceramic dual ball-bearing CHRA rated up to 680 WHP.',
    description: 'Precision-balanced in-house for razor-sharp transient spool and relentless top-end flow. Features an aerospace-grade 2618 billet compressor wheel, ported anti-surge shroud, heat-tinted stainless turbine housing, and adjustable bronze anodized wastegate actuator.',
    variants: [
      { label: '0.64 A/R (Fast Street Spool)', skuSuffix: 'A64', priceDelta: 0 },
      { label: '0.82 A/R (Balanced Track)', skuSuffix: 'A82', priceDelta: 250 },
      { label: '1.01 A/R (Max Top-End Power)', skuSuffix: 'A101', priceDelta: 450 }
    ],
    specs: {
      'Compressor Wheel': '66mm / 82mm Billet 2618',
      'Bearing System': 'Dual Ceramic Ball Bearing',
      'Rated Output': '450 – 680 WHP',
      'Turbine Flange': 'V-Band Stainless 304L',
      'Oil / Coolant': 'Water & Oil Cooled',
      'Warranty': '24 Months Motorsport'
    },
    reviews: [
      { author: 'Aiman R. — Civic Type R FL5', rating: 5, date: 'Nov 2026', text: 'Spools nearly 450 RPM sooner than my old journal turbo. Clean 520 WHP on RON97 + flex tune.' },
      { author: 'Daniel L. — Evo X', rating: 5, date: 'Oct 2026', text: 'Machining quality is spotless and arrived properly balanced with spec sheet inside the crate.' }
    ]
  },
  {
    id: 'fps-exhaust-ti',
    sku: 'FPS-EX-TI300',
    name: 'Grade-5 Titanium Valved Cat-Back Exhaust',
    brand: 'KuroTech Japan',
    category: 'exhaust',
    price: 9200,
    comparePrice: 10400,
    rating: 4.9,
    reviewCount: 37,
    stock: 4,
    badge: 'TITANIUM',
    hpGain: 24,
    torqueGain: 22,
    weightDelta: -11.2,
    fitment: ['fl5', 'a90', 'r35', 'g80', 'gr-yaris'],
    universal: false,
    img: 'assets/images/exhaust.jpg',
    subtitle: 'Hand-TIG pie-cut titanium 3-inch system with dual burnt-blue tips and electronic exhaust valve.',
    description: 'Cut over 11 kg off the rear overhang while unleashing a razor-crisp motorsport exhaust note. Switch between stealth neighborhood cruise and open straight-through track volume using the OEM drive mode button or included remote.',
    variants: [
      { label: 'Burnt-Blue Titanium Tips (Dual 110mm)', skuSuffix: 'BB', priceDelta: 0 },
      { label: 'Raw Brushed Titanium Tips', skuSuffix: 'RAW', priceDelta: -200 },
      { label: 'Dry Carbon Sleeved Tips', skuSuffix: 'CF', priceDelta: 600 }
    ],
    specs: {
      'Material': 'Grade-5 Aerospace Titanium',
      'Tubing Diameter': '76mm (3.0") Mandrel + Pie-Cut',
      'Weight Savings': '11.2 kg vs OEM Steel',
      'Valve Control': 'OEM Drive Mode / Wireless Fob',
      'Resonator': 'Straight-Through Acoustic Core',
      'Warranty': 'Lifetime Weld Warranty'
    },
    reviews: [
      { author: 'Hafiz K. — GR Supra A90', rating: 5, date: 'Dec 2026', text: 'The welds are literal jewelry. Zero drone at 110 km/h with valve closed, absolute screamer when open.' },
      { author: 'Kenji T. — BMW M3 G80', rating: 5, date: 'Sep 2026', text: 'Bolted straight onto factory hangers in 45 minutes. Worth every ringgit.' }
    ]
  },
  {
    id: 'fps-coilover-cs3',
    sku: 'FPS-SU-CS300',
    name: 'ProTrack 2-Way Coilover Suspension Kit',
    brand: 'Vortex Motorsport',
    category: 'suspension',
    price: 6850,
    comparePrice: 7400,
    rating: 4.8,
    reviewCount: 29,
    stock: 7,
    badge: 'TRACK SPEC',
    hpGain: 0,
    torqueGain: 0,
    weightDelta: -4.8,
    fitment: ['fl5', 'a90', 'gr-yaris', 'wrx', 'evox', 'golf-r', 'mx5'],
    universal: false,
    img: 'assets/images/coilover.jpg',
    subtitle: 'Monotube 2-way adjustable dampers with external reservoirs and camber pillowball top mounts.',
    description: 'Dialed at Sepang International Circuit for both weekend time-attack composure and daily back-road compliance. Independent 24-click compression and rebound adjustment lets you fine-tune turn-in bite and mid-corner balance effortlessly.',
    variants: [
      { label: 'Street / Fast Road (7kg / 5kg)', skuSuffix: 'STR', priceDelta: 0 },
      { label: 'Track Day Hybrid (10kg / 8kg)', skuSuffix: 'TRK', priceDelta: 300 },
      { label: 'Time Attack Race (14kg / 12kg)', skuSuffix: 'RCE', priceDelta: 550 }
    ],
    specs: {
      'Damper Design': 'Inverted Monotube + Reservoir',
      'Adjustability': '24-Way Comp / 24-Way Rebound',
      'Top Mounts': 'CNC 6061-T6 Camber Plates',
      'Height Range': '-10mm to -65mm Drop',
      'Corrosion Coat': 'Hard Anodized + PTFE Thread',
      'Warranty': '24 Months / Rebuildable'
    },
    reviews: [
      { author: 'Syafiq M. — GR Yaris', rating: 5, date: 'Nov 2026', text: 'Dropped 2.4 seconds at Sepang on the very first morning session. Super composed over curbs.' }
    ]
  },
  {
    id: 'fps-wheel-forged6',
    sku: 'FPS-WH-FG06',
    name: 'Monoblock Forged 6-Spoke Racing Wheels (Set of 4)',
    brand: 'Aerospeed Forged',
    category: 'wheels',
    price: 8400,
    comparePrice: 9200,
    rating: 5.0,
    reviewCount: 41,
    stock: 5,
    badge: 'FORGED 6061',
    hpGain: 0,
    torqueGain: 0,
    weightDelta: -12.6,
    fitment: ['fl5', 'a90', 'gr-yaris', 'r35', 'g80', 'wrx', 'evox', 'golf-r', 'mx5'],
    universal: true,
    img: 'assets/images/wheel.svg',
    subtitle: '10,000-ton forged 6061-T6 deep concave monoblock wheel set clearing massive 6-piston brake kits.',
    description: 'Cutting rotating unsprung mass transforms acceleration, steering feel, and braking distances simultaneously. Each wheel is FEA-optimized, JWL/VIA certified, and machined with knurled bead seats to prevent tire slip under hard launches.',
    variants: [
      { label: '18x9.5 +38 — Satin Bronze', skuSuffix: '18BZ', priceDelta: 0 },
      { label: '18x9.5 +38 — Matte Graphite', skuSuffix: '18MG', priceDelta: 0 },
      { label: '19x10.0 +32 — Satin Bronze', skuSuffix: '19BZ', priceDelta: 900 }
    ],
    specs: {
      'Construction': '10,000T Forged 6061-T6',
      'Weight (18x9.5)': '7.8 kg per wheel',
      'Load Rating': '720 kg (JWL / VIA Certified)',
      'Bead Seat': 'Anti-Slip Knurled Barrel',
      'Center Cap': 'Machined Billet Included',
      'Set Contents': '4 Wheels + Aluminum Valves'
    },
    reviews: [
      { author: 'Faris N. — Civic Type R FK8', rating: 5, date: 'Dec 2026', text: 'Dropped 3.1 kg per corner compared to stock 20s. Turn-in feels telepathic now.' }
    ]
  },
  {
    id: 'fps-brake-bbk6',
    sku: 'FPS-BR-6P380',
    name: 'Monoblock 6-Piston Big Brake Kit (Front Pair)',
    brand: 'Fawwaz Racing',
    category: 'brakes',
    price: 7800,
    comparePrice: 8600,
    rating: 4.9,
    reviewCount: 24,
    stock: 3,
    badge: 'LOW STOCK',
    hpGain: 0,
    torqueGain: 0,
    weightDelta: -3.2,
    fitment: ['fl5', 'a90', 'gr-yaris', 'g80', 'wrx', 'evox', 'golf-r'],
    universal: false,
    img: 'assets/images/brakes.svg',
    subtitle: '380mm two-piece floating slotted rotors with forged red 6-piston calipers and braided stainless lines.',
    description: 'Eliminate pedal fade after repeated 220 km/h braking zones. Differential-bore forged aluminum calipers distribute pad pressure evenly while curved-vane high-carbon rotors shed heat rapidly without cracking.',
    variants: [
      { label: '355mm Rotor — Crimson Red Caliper', skuSuffix: '355R', priceDelta: -450 },
      { label: '380mm Rotor — Crimson Red Caliper', skuSuffix: '380R', priceDelta: 0 },
      { label: '380mm Rotor — Anodized Stealth Black', skuSuffix: '380B', priceDelta: 200 }
    ],
    specs: {
      'Caliper Body': 'Forged 1-Piece 6-Piston',
      'Rotor Spec': '380x34mm High-Carbon Floating',
      'Brake Hat': '7075-T6 Hard Anodized',
      'Included Pads': 'Street/Track Compound (0–750°C)',
      'Lines': 'DOT Braided Stainless Steel',
      'Minimum Wheel': '18-inch High Clearance'
    },
    reviews: [
      { author: 'Wei Jun C. — Golf R MK8', rating: 5, date: 'Nov 2026', text: 'Zero fade across a full 45-minute open track day. Modulation is night and day over stock sliders.' }
    ]
  },
  {
    id: 'fps-intake-cf',
    sku: 'FPS-IN-CF22',
    name: '2x2 Twill Carbon Fiber Cold Air Intake',
    brand: 'KuroTech Japan',
    category: 'intake',
    price: 2150,
    comparePrice: 2490,
    rating: 4.8,
    reviewCount: 63,
    stock: 14,
    badge: 'POPULAR',
    hpGain: 18,
    torqueGain: 20,
    weightDelta: -1.8,
    fitment: ['fl5', 'a90', 'gr-yaris', 'g80', 'wrx', 'evox', 'golf-r'],
    universal: false,
    img: 'assets/images/intake.svg',
    subtitle: 'Sealed autoclave carbon airbox feeding an oversized conical filter and TIG-welded titanium crossover.',
    description: 'Seals tightly against radiator wash to deliver dense ambient air straight to the turbo inlet. Expect crisp throttle response, lower intake air temps, and an addictive induction whistle under boost.',
    variants: [
      { label: 'Gloss Twill Carbon + Red Coupler', skuSuffix: 'GLR', priceDelta: 0 },
      { label: 'Matte Dry Carbon + Black Coupler', skuSuffix: 'MTB', priceDelta: 220 }
    ],
    specs: {
      'Airbox Material': 'Pre-Preg 2x2 Twill Carbon',
      'Filter Element': 'Washable Dual-Cone High Flow',
      'Inlet Pipe': '89mm (3.5") Satin Titanium',
      'Airflow Gain': '+34% CFM vs Factory Box',
      'Tune Required': 'No (Direct Bolt-On)',
      'Warranty': '24 Months'
    },
    reviews: [
      { author: 'Irfan Z. — Civic Type R FL5', rating: 5, date: 'Dec 2026', text: 'Installed in 20 minutes and the turbo flutter sounds unreal without being obnoxious.' }
    ]
  },
  {
    id: 'fps-intercooler-fmic',
    sku: 'FPS-CL-FMIC7',
    name: 'Bar-and-Plate Front-Mount Intercooler',
    brand: 'Fawwaz Racing',
    category: 'cooling',
    price: 2680,
    comparePrice: 3050,
    rating: 4.9,
    reviewCount: 33,
    stock: 9,
    badge: 'STAGE 2',
    hpGain: 26,
    torqueGain: 32,
    weightDelta: 1.9,
    fitment: ['fl5', 'a90', 'gr-yaris', 'wrx', 'evox', 'golf-r'],
    universal: false,
    img: 'assets/images/intercooler.jpg',
    subtitle: 'High-density aluminum bar-and-plate core reducing charge air temperatures by up to 24°C under load.',
    description: 'Engineered for brutal Southeast Asian humidity and repeated back-to-back pulls. CFD-shaped cast and TIG-welded end tanks keep boost drop below 0.8 PSI while preventing heat-soak timing pull.',
    variants: [
      { label: 'Brushed Raw Aluminum Core', skuSuffix: 'RAW', priceDelta: 0 },
      { label: 'Thermal Black Coating (Stealth)', skuSuffix: 'BLK', priceDelta: 180 }
    ],
    specs: {
      'Core Type': 'High-Density Bar-and-Plate',
      'Core Size': '620 x 260 x 115mm',
      'IAT Drop': 'Up to -24°C Peak Load',
      'Pressure Drop': '< 0.8 PSI @ 28 PSI Boost',
      'Hardware': '4-Ply Silicone + T-Bolt Clamps',
      'Rating': 'Supports up to 750 WHP'
    },
    reviews: [
      { author: 'Azlan H. — GR Corolla', rating: 5, date: 'Oct 2026', text: 'Midday highway pulls used to knock 18 WHP off. Now IAT barely creeps past 42°C.' }
    ]
  },
  {
    id: 'fps-wing-gtcf',
    sku: 'FPS-AE-GT160',
    name: 'Swan-Neck Dry Carbon GT Rear Wing',
    brand: 'Aerospeed Forged',
    category: 'aero',
    price: 4650,
    comparePrice: 5200,
    rating: 4.9,
    reviewCount: 19,
    stock: 4,
    badge: 'CARBON AERO',
    hpGain: 0,
    torqueGain: 0,
    weightDelta: -2.1,
    fitment: ['fl5', 'a90', 'gr-yaris', 'r35', 'g80', 'wrx', 'evox', 'mx5'],
    universal: true,
    img: 'assets/images/wing.jpg',
    subtitle: '1600mm autoclave dry carbon swan-neck airfoil generating 145 kg of balanced rear downforce at 200 km/h.',
    description: 'Clean airflow beneath the main plane yields dramatically higher downforce-to-drag efficiency than bottom-mounted wings. Features CNC-machined anodized swan-neck uprights with 6-angle pitch adjustment.',
    variants: [
      { label: '1480mm Street Width (Gloss Weave)', skuSuffix: '148G', priceDelta: -300 },
      { label: '1600mm Track Width (Gloss Weave)', skuSuffix: '160G', priceDelta: 0 },
      { label: '1600mm Track Width (Matte Dry)', skuSuffix: '160M', priceDelta: 250 }
    ],
    specs: {
      'Airfoil Span': '1600mm / 260mm Chord',
      'Downforce': '145 kg @ 200 km/h',
      'Mount Style': 'Top-Mount CNC Swan-Neck',
      'Pitch Adjust': '0° to 15° (6 Positions)',
      'UV Protection': 'Clear Automotive Grade Coat',
      'Total Weight': '4.6 kg Complete Kit'
    },
    reviews: [
      { author: 'Nizam B. — Mazda MX-5 ND', rating: 5, date: 'Sep 2026', text: 'Rear end plants solidly through high-speed sweepers now. Looks straight off a GT3 car.' }
    ]
  },
  {
    id: 'fps-clutch-twin',
    sku: 'FPS-DT-TP800',
    name: 'Twin-Plate Ceramic Racing Clutch & Flywheel',
    brand: 'Vortex Motorsport',
    category: 'drivetrain',
    price: 5390,
    comparePrice: 5950,
    rating: 4.8,
    reviewCount: 21,
    stock: 5,
    badge: '800 Nm',
    hpGain: 0,
    torqueGain: 0,
    weightDelta: -5.4,
    fitment: ['fl5', 'gr-yaris', 'wrx', 'evox', 'mx5'],
    universal: false,
    img: 'assets/images/clutch.svg',
    subtitle: 'Billet anodized twin-plate clutch assembly rated to 800 Nm with ultra-light chromoly flywheel.',
    description: 'Built for big-turbo launches without snapping axles or slipping in fourth gear. Twin sintered ceramic discs slash rotational inertia for lightning-fast rev matching and crisp shifts under full power.',
    variants: [
      { label: 'Sprung Organic Twin (Streetable 650 Nm)', skuSuffix: 'ORG', priceDelta: -250 },
      { label: 'Sintered Ceramic Twin (Track 800 Nm)', skuSuffix: 'CER', priceDelta: 0 }
    ],
    specs: {
      'Torque Capacity': '800 Nm (590 lb-ft)',
      'Flywheel': '4140 Chromoly (4.9 kg)',
      'Pressure Plate': 'CNC Billet Anodized Bronze',
      'Disc Count': 'Twin 215mm Ceramic',
      'Release Bearing': 'Included High-Speed Unit',
      'Warranty': '12 Months / Motorsport'
    },
    reviews: [
      { author: 'Rizal P. — WRX STI', rating: 5, date: 'Oct 2026', text: 'Engages smoothly after 500 km break-in and holds 540 WHP launches without a hint of slip.' }
    ]
  },
  {
    id: 'fps-exhaust-downpipe',
    sku: 'FPS-EX-DP450',
    name: 'High-Flow Catted Titanium Downpipe',
    brand: 'Fawwaz Racing',
    category: 'exhaust',
    price: 2950,
    comparePrice: 3350,
    rating: 4.9,
    reviewCount: 52,
    stock: 11,
    badge: 'STAGE 2',
    hpGain: 34,
    torqueGain: 45,
    weightDelta: -3.6,
    fitment: ['fl5', 'a90', 'g80', 'gr-yaris', 'golf-r'],
    universal: false,
    img: 'assets/images/exhaust.jpg',
    subtitle: '300-cell GESI high-flow metallic catalyst with heat-shielded bellmouth for rapid turbo response.',
    description: 'The single highest horsepower-per-ringgit bolt-on for modern turbo engines. Eliminates factory backpressure choking the turbine outlet while keeping smell and check-engine lights at bay.',
    variants: [
      { label: '300-Cell High-Flow Catted', skuSuffix: 'CAT', priceDelta: 0 },
      { label: 'Track Catless (Off-Road Only)', skuSuffix: 'OFF', priceDelta: -550 }
    ],
    specs: {
      'Catalyst Spec': '300-Cell Metallic Sport Core',
      'Tubing Size': '4.5" Bellmouth → 3.0" Exit',
      'Heat Shield': 'Brushed Inconel Blanket',
      'O2 Bungs': 'Factory Dual + Wideband Port',
      'Gaskets & Bolts': 'MLS Stainless Kit Included',
      'Fitment': 'Direct OEM Bolt-On'
    },
    reviews: [
      { author: 'Jason O. — GR Supra A90', rating: 5, date: 'Dec 2026', text: 'Gained +38 WHP after stage 2 flash and spool feels noticeably punchier in 2nd and 3rd.' }
    ]
  },
  {
    id: 'fps-intercooler-pipe',
    sku: 'FPS-CL-CHPIPE',
    name: 'Twin-Core Charge Cooler & Boost Pipe Kit',
    brand: 'KuroTech Japan',
    category: 'cooling',
    price: 1890,
    comparePrice: 2150,
    rating: 4.7,
    reviewCount: 18,
    stock: 0,
    badge: 'RESTOCKING',
    hpGain: 14,
    torqueGain: 18,
    weightDelta: -0.9,
    fitment: ['a90', 'g80', 'golf-r', 'r35'],
    universal: false,
    img: 'assets/images/intercooler.jpg',
    subtitle: 'Upgraded hard aluminum charge pipes replacing brittle OEM plastic hoses prone to boost leaks.',
    description: 'Prevents catastrophic mid-pull blowouts once boost pressure climbs above 20 PSI. Bead-rolled ends, 4-ply fluorosilicone couplers, and integrated methanol injection bungs come standard.',
    variants: [
      { label: 'Satin Silver Hard Pipe', skuSuffix: 'SLV', priceDelta: 0 },
      { label: 'Wrinkle Black Coated', skuSuffix: 'BLK', priceDelta: 120 }
    ],
    specs: {
      'Material': '6061 Aluminum Mandrel Bend',
      'Wall Thickness': '2.5mm Burst-Proof',
      'Aux Ports': '2x 1/8" NPT Meth / Boost Bungs',
      'Clamps': 'Constant-Tension T-Bolt',
      'Pressure Test': 'Verified to 50 PSI',
      'Restock ETA': '10 Jan 2027'
    },
    reviews: [
      { author: 'Marcus W. — BMW M4 G82', rating: 5, date: 'Aug 2026', text: 'Peace of mind piece after cracking my stock plastic charge pipe at 24 PSI.' }
    ]
  },
  {
    id: 'fps-turbo-kit-pro',
    sku: 'FPS-TB-STK600',
    name: 'Complete Stage 3 Hybrid Turbo Drop-In Kit',
    brand: 'Fawwaz Racing',
    category: 'turbo',
    price: 11800,
    comparePrice: 13200,
    rating: 5.0,
    reviewCount: 14,
    stock: 2,
    badge: 'FLAGSHIP',
    hpGain: 165,
    torqueGain: 155,
    weightDelta: -2.0,
    fitment: ['fl5', 'a90', 'gr-yaris', 'golf-r'],
    universal: false,
    img: 'assets/images/turbo.jpg',
    subtitle: 'Plug-and-play hybrid turbocharger package with braided oil/coolant lines, gaskets, and base map.',
    description: 'Our signature all-in-one horsepower upgrade engineered to bolt directly onto factory manifolds. Includes billet turbocharger, high-pressure wastegate, full hardware install kit, and calibration guidance from Fawwaz Tuning.',
    variants: [
      { label: '550 WHP Street Hybrid', skuSuffix: '550', priceDelta: 0 },
      { label: '680 WHP Track Hybrid (E85 Ready)', skuSuffix: '680', priceDelta: 1400 }
    ],
    specs: {
      'Target Power': '550 – 680 WHP',
      'Install Format': 'Direct OEM Frame Drop-In',
      'Included Lines': 'Braided PTFE Oil & Coolant',
      'Actuator': 'Billet Adjustable 14–28 PSI',
      'Tuning Support': 'Base Map File Included',
      'Warranty': '24 Months Unlimited Track'
    },
    reviews: [
      { author: 'Amirul S. — Civic Type R FL5', rating: 5, date: 'Dec 2026', text: 'Cleanest big power setup available. Everything in the box fit first try, made 604 WHP on dyno.' }
    ]
  }
];

const BUNDLES = [
  {
    id: 'bundle-stage1',
    stage: 'STAGE 1 • STREET PACE',
    title: 'Breath & Response Pack',
    desc: 'Crisp throttle, sharper induction sound, and cooler charge temps with zero tuning headaches.',
    productIds: ['fps-intake-cf', 'fps-intercooler-fmic'],
    discountPct: 8,
    featured: false
  },
  {
    id: 'bundle-stage2',
    stage: 'STAGE 2 • MOST POPULAR',
    title: 'Track Power & Sound Pack',
    desc: 'Our #1 bolt-on combo for big midrange torque, rapid spool, and an intoxicating titanium howl.',
    productIds: ['fps-intake-cf', 'fps-exhaust-downpipe', 'fps-exhaust-ti'],
    discountPct: 10,
    featured: true
  },
  {
    id: 'bundle-chassis',
    stage: 'CIRCUIT CHASSIS • GRIP',
    title: 'Sepang Lap-Time Pack',
    desc: 'Cut unsprung mass, unlock deep braking confidence, and dominate corner exit speed.',
    productIds: ['fps-coilover-cs3', 'fps-wheel-forged6', 'fps-brake-bbk6'],
    discountPct: 12,
    featured: false
  }
];

const SHIPPING_METHODS = [
  { id: 'standard', name: 'Standard Insured Courier', eta: '3 – 5 Business Days', price: 35, freeOver: 5000 },
  { id: 'express', name: 'Express Motorsport Air Freight', eta: '1 – 2 Business Days', price: 120, freeOver: null },
  { id: 'pickup', name: 'Workshop Self-Pickup (Shah Alam HQ)', eta: 'Ready in 4 Hours', price: 0, freeOver: 0 }
];

const PROMO_CODES = {
  FAWWAZ10: { type: 'pct', value: 10, minSpend: 0, label: '10% Off All Parts' },
  TRACK15: { type: 'pct', value: 15, minSpend: 3000, label: '15% Off Orders RM 3,000+' },
  FREESHIP: { type: 'freeship', value: 0, minSpend: 0, label: 'Free Express Shipping' }
};

const FPX_BANKS = [
  { id: 'maybank', name: 'Maybank2u', code: 'MBB', color: '#ca8a04' },
  { id: 'cimb', name: 'CIMB Clicks', code: 'CIMB', color: '#b91c1c' },
  { id: 'pbb', name: 'Public Bank', code: 'PBB', color: '#991b1b' },
  { id: 'rhb', name: 'RHB Now', code: 'RHB', color: '#0369a1' },
  { id: 'hlb', name: 'Hong Leong Connect', code: 'HLB', color: '#1d4ed8' },
  { id: 'bimb', name: 'Bank Islam', code: 'BIMB', color: '#be123c' }
];

const EWALLETS = [
  { id: 'duitnow', name: 'DuitNow QR', desc: 'Scan with any banking app or eWallet' },
  { id: 'tng', name: "Touch 'n Go eWallet", desc: 'Instant demo approval' },
  { id: 'grabpay', name: 'GrabPay', desc: 'Earn mock GrabRewards points' },
  { id: 'shopeepay', name: 'ShopeePay', desc: 'Fast QR verification' }
];
